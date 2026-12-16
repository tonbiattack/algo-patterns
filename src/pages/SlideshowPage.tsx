import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLocale } from '../i18n/useLocale';
import type { TranslationKey } from '../i18n';
import { lessonTranslation } from '../i18n/lessons.en';
import { type CategoryId, type Difficulty, type Lesson } from '../engine/lesson';
import type { Trace } from '../engine/types';
import { LESSONS, getLesson } from '../lessons';
import { useProgress } from '../hooks/useProgress';
import { useReview } from '../hooks/useReview';
import { usePlayer, type Speed } from '../hooks/usePlayer';
import { Stage } from '../components/viz/Stage';
import { Player } from '../components/Player';
import { CodePane } from '../components/CodePane';
import { RichText } from '../components/RichText';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { ChevronLeft, ChevronRight, Pause, Play } from '../components/icons';
import { safeRun, type RunResult } from '../lib/safe-run';
import {
  DEFAULT_SLIDESHOW_CONFIG,
  READ_SECONDS_OPTIONS,
  SLIDESHOW_SPEEDS,
  buildPlaylist,
  buildSlides,
  inputsForLesson,
  loadSlideshowSaved,
  nextLoop,
  saveSlideshowSaved,
  shuffleIds,
  type SlideshowConfig,
  type SlideshowLoop,
  type SlideshowSaved,
  type SlideshowSource,
  type SlideshowSpeed,
} from '../data/slideshow';
import type { ReviewCard, ReviewStore } from '../data/review';
import '../styles/slideshow.css';

interface InitialState {
  settings: SlideshowConfig;
  playlist: string[];
  index: number;
  loop: number;
  inputIndex: number;
  slideIndex: number;
}

function isSource(value: string | null): value is SlideshowSource {
  return (
    value === 'all' ||
    value === 'category' ||
    value === 'difficulty' ||
    value === 'filtered' ||
    value === 'review' ||
    value === 'weak' ||
    value === 'unseen' ||
    value === 'custom'
  );
}

function initialFromQuery(
  searchParams: URLSearchParams,
  saved: SlideshowSaved | null,
  seen: string[],
  cards: Record<string, ReviewCard>,
  store: ReviewStore,
): InitialState {
  const base = saved?.config ?? { ...DEFAULT_SLIDESHOW_CONFIG };
  const scope = searchParams.get('scope');
  if (scope && isSource(scope)) {
    const config: SlideshowConfig = {
      ...base,
      source: scope,
      category: (searchParams.get('category') as CategoryId | null) ?? undefined,
      difficulty: (searchParams.get('difficulty') as Difficulty | null) ?? undefined,
      query: searchParams.get('q') ?? undefined,
      ids: searchParams.get('ids')?.split(',').filter(Boolean),
      order: searchParams.get('shuffle') === '1' ? 'shuffle' : base.order,
    };
    const playlist = buildPlaylist(LESSONS, config, {
      seen: new Set(seen),
      cards,
      reviewStore: store,
    });
    return { settings: config, playlist, index: 0, loop: 0, inputIndex: 0, slideIndex: 0 };
  }
  if (saved) {
    const playlist = buildPlaylist(LESSONS, saved.config, {
      seen: new Set(seen),
      cards,
      reviewStore: store,
    });
    const index = saved.lessonId && playlist.includes(saved.lessonId) ? playlist.indexOf(saved.lessonId) : 0;
    return {
      settings: saved.config,
      playlist,
      index,
      loop: Math.max(0, saved.round - 1),
      inputIndex: 0,
      slideIndex: 0,
    };
  }
  const playlist = buildPlaylist(LESSONS, base, {
    seen: new Set(seen),
    cards,
    reviewStore: store,
  });
  return { settings: base, playlist, index: 0, loop: 0, inputIndex: 0, slideIndex: 0 };
}

export function SlideshowPage() {
  const { locale, setLocale, t } = useLocale();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { seen } = useProgress();
  const { store } = useReview();

  const [initial] = useState<InitialState>(() => {
    const saved = loadSlideshowSaved(window.localStorage);
    return initialFromQuery(searchParams, saved, seen, store.cards, store);
  });

  const [settings, setSettings] = useState<SlideshowConfig>(initial.settings);
  const [playlist, setPlaylist] = useState<string[]>(initial.playlist);
  const [index, setIndex] = useState(initial.index);
  const [loop, setLoop] = useState(initial.loop);
  const [inputIndex, setInputIndex] = useState(initial.inputIndex);
  const [slideIndex, setSlideIndex] = useState(initial.slideIndex);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveSlideshowSaved(window.localStorage, {
      version: 1,
      config: settings,
      lessonId: playlist[index],
      round: loop + 1,
    });
  }, [settings, playlist, index, loop]);

  const playlistKey = JSON.stringify({
    source: settings.source,
    category: settings.category,
    difficulty: settings.difficulty,
    query: settings.query,
    ids: settings.ids,
    order: settings.order,
    seed: settings.seed,
  });
  const lastPlaylistKey = useRef(playlistKey);
  useEffect(() => {
    if (lastPlaylistKey.current === playlistKey) return;
    lastPlaylistKey.current = playlistKey;
    const next = buildPlaylist(LESSONS, settings, {
      seen: new Set(seen),
      cards: store.cards,
      reviewStore: store,
    });
    setPlaylist(next);
    setIndex(0);
    setLoop(0);
    setInputIndex(0);
    setSlideIndex(0);
    setFinished(false);
  }, [playlistKey, settings, seen, store]);

  const lesson = getLesson(playlist[index]);
  const inputs = useMemo(
    () => (lesson ? inputsForLesson(lesson, safeRun, settings.variants) : []),
    [lesson, settings.variants],
  );
  const input = inputs[Math.min(inputIndex, Math.max(0, inputs.length - 1))] ?? lesson?.defaultInput ?? '';
  const run: RunResult = useMemo(() => (lesson ? safeRun(lesson, input) : {}), [lesson, input]);
  const trace = run.trace ?? null;
  const slides = useMemo(
    () => (lesson ? buildSlides(lesson, lessonTranslation(lesson.id), locale, input, trace, run.error) : []),
    [lesson, locale, input, trace, run.error],
  );
  const slide = slides[Math.min(slideIndex, Math.max(0, slides.length - 1))];

  const goNextLesson = useCallback(() => {
    setFinished(false);
    if (settings.repeatCurrent) {
      setInputIndex(0);
      setSlideIndex(0);
      return;
    }
    if (index + 1 < playlist.length) {
      setIndex(index + 1);
      setInputIndex(0);
      setSlideIndex(0);
      return;
    }
    const next = nextLoop(loop, settings.loop, settings.count);
    if (next.finished) {
      setFinished(true);
      setPlaying(false);
      return;
    }
    setLoop(next.loop);
    setIndex(0);
    setInputIndex(0);
    setSlideIndex(0);
  }, [settings.repeatCurrent, settings.loop, settings.count, index, playlist.length, loop]);

  const goNextSlide = useCallback(() => {
    if (!lesson) return;
    if (slideIndex + 1 < slides.length) {
      setSlideIndex(slideIndex + 1);
      return;
    }
    if (settings.variants && inputIndex + 1 < inputs.length) {
      setInputIndex(inputIndex + 1);
      setSlideIndex(0);
      return;
    }
    goNextLesson();
  }, [lesson, slideIndex, slides.length, settings.variants, inputIndex, inputs.length, goNextLesson]);

  const goPrevLesson = useCallback(() => {
    setFinished(false);
    if (index > 0) {
      setIndex(index - 1);
    } else if (loop > 0) {
      setLoop(loop - 1);
      setIndex(playlist.length - 1);
    } else {
      setIndex(playlist.length - 1);
    }
    setInputIndex(0);
    setSlideIndex(0);
  }, [index, loop, playlist.length]);

  const repeatLesson = useCallback(() => {
    setFinished(false);
    setInputIndex(0);
    setSlideIndex(0);
  }, []);

  const restart = useCallback(() => {
    setFinished(false);
    setIndex(0);
    setLoop(0);
    setInputIndex(0);
    setSlideIndex(0);
    setPlaying(true);
  }, []);

  const shufflePlaylist = useCallback(() => {
    setPlaylist(shuffleIds(playlist, Date.now()));
    setIndex(0);
    setLoop(0);
    setInputIndex(0);
    setSlideIndex(0);
    setFinished(false);
  }, [playlist]);

  const updateSettings = useCallback((patch: Partial<SlideshowConfig>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  useEffect(() => {
    if (!playing || finished || !slide || slide.kind === 'visual') return;
    const timer = window.setTimeout(goNextSlide, settings.readSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, finished, slide, settings.readSeconds, goNextSlide]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === ' ') {
        event.preventDefault();
        setPlaying((value) => !value);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevLesson();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNextLesson();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        if (document.fullscreenElement) {
          void document.exitFullscreen?.().catch(() => {});
        } else {
          navigate('/lessons');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goPrevLesson, goNextLesson, navigate]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (rootRef.current?.requestFullscreen) {
        await rootRef.current.requestFullscreen();
      }
    } catch {
      // 全画面にできない環境では何もしない
    }
  }, []);

  useEffect(() => {
    const onChange = () => {
      const active = Boolean(document.fullscreenElement);
      setFullscreen(active);
      if (active) document.documentElement.dataset.slideshow = 'fullscreen';
      else delete document.documentElement.dataset.slideshow;
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      delete document.documentElement.dataset.slideshow;
      if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  type WakeLockSentinelLike = {
    release: () => Promise<void>;
    addEventListener?: (type: string, listener: () => void) => void;
  };
  const wakeSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const wakeRef = useRef<WakeLockSentinelLike | null>(null);
  useEffect(() => {
    let cancelled = false;
    const release = async () => {
      const sentinel = wakeRef.current;
      wakeRef.current = null;
      if (sentinel) {
        try {
          await sentinel.release();
        } catch {
          // 解放できなくても続行する
        }
      }
    };
    const request = async () => {
      if (!settings.wakeLock || !wakeSupported || !playing || document.visibilityState !== 'visible') return;
      if (wakeRef.current) return;
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        const sentinel = await nav.wakeLock!.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeRef.current = sentinel;
        sentinel.addEventListener?.('release', () => {
          wakeRef.current = null;
        });
      } catch {
        // 拒否されたら何もしない
      }
    };
    if (settings.wakeLock && playing) void request();
    else void release();
    return () => {
      cancelled = true;
      void release();
    };
  }, [settings.wakeLock, playing, wakeSupported]);

  const playingRef = useRef(playing);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  const resumeRef = useRef(false);
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        resumeRef.current = playingRef.current;
        setPlaying(false);
      } else if (resumeRef.current) {
        resumeRef.current = false;
        setPlaying(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!lesson || playlist.length === 0 || !slide) {
    return (
      <div className="shell slideshow">
        <div className="slideshow__empty">
          <h1>{t('slideshow.title')}</h1>
          <p>{t('slideshow.empty')}</p>
          <p className="slideshow__note">{t('slideshow.emptyHint')}</p>
          <Link className="btn" to="/lessons">
            {t('slideshow.backToAtlas')}
          </Link>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="shell slideshow">
        <div className="slideshow__finished">
          <h1>{t('slideshow.finished')}</h1>
          <p className="slideshow__note">{t('slideshow.autoNote')}</p>
          <div className="slideshow__actions">
            <button type="button" className="btn" onClick={restart}>
              {t('slideshow.restart')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/lessons')}>
              {t('slideshow.exit')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const translated = lessonTranslation(lesson.id);
  const title = locale === 'en' ? translated?.title ?? lesson.title : lesson.title;

  return (
    <div ref={rootRef} className={`slideshow${fullscreen ? ' slideshow--fullscreen' : ''}`}>
      <header className="slideshow__bar">
        <div className="slideshow__position">
          <span className="slideshow__eyebrow">{t('slideshow.title')}</span>
          <span className="slideshow__count">
            {t('slideshow.lessonOf')} <b>{index + 1}</b> / {playlist.length}
          </span>
          <span className="slideshow__count">
            {t('slideshow.loopOf')} <b>{loop + 1}</b>
            {settings.loop === 'count' ? ` / ${settings.count}` : ''}
          </span>
          <span className="slideshow__count">
            {t('slideshow.slideOf')} <b>{slideIndex + 1}</b> / {slides.length}
          </span>
        </div>
        <div className="slideshow__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setLocale(locale === 'en' ? 'ja' : 'en')}
            aria-label={locale === 'en' ? '日本語に切り替える' : 'Switch to English'}
          >
            {locale === 'en' ? '日本語' : 'English'}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setShowSettings((value) => !value)}
            aria-expanded={showSettings}
          >
            {t('slideshow.settings')}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={toggleFullscreen}>
            {fullscreen ? t('slideshow.exitFullscreen') : t('slideshow.fullscreen')}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/lessons')}>
            {t('slideshow.exit')}
          </button>
        </div>
      </header>

      {showSettings ? (
        <SettingsPanel settings={settings} onChange={updateSettings} wakeSupported={wakeSupported} t={t} />
      ) : null}

      <main className="slideshow__stage">
        <div className="slideshow__lesson">
          <span className="mono">{String(lesson.plate).padStart(3, '0')}</span>
          <h1>{title}</h1>
          <DifficultyBadge level={lesson.difficulty} />
        </div>

        {slide.kind === 'text' ? (
          <article className="slideshow__slide slideshow__slide--text">
            <p className="slideshow__eyebrow">{slide.eyebrow}</p>
            <h2>{slide.title}</h2>
            <p className="slideshow__body">
              <RichText text={slide.body} />
            </p>
            {slide.meta ? <p className="slideshow__meta">{slide.meta}</p> : null}
            {slide.code ? (
              <pre className="slideshow__code">
                <code>{slide.code}</code>
              </pre>
            ) : null}
          </article>
        ) : slide.kind === 'visual' ? (
          <VisualSlide
            key={`${slide.key}-${slide.input}`}
            lesson={lesson}
            input={slide.input}
            trace={slide.trace}
            playing={playing}
            speed={settings.codeSpeed as Speed}
            readSeconds={settings.readSeconds}
            onComplete={goNextSlide}
          />
        ) : (
          <article className="slideshow__slide slideshow__slide--result">
            <p className="slideshow__eyebrow">{t('slideshow.result')}</p>
            <h2>{title}</h2>
            <p className="slideshow__output">
              {t('slideshow.output')} <b>{slide.output}</b>
            </p>
            <p className="slideshow__meta">
              {t('slideshow.input')}: <code>{slide.input}</code>
            </p>
          </article>
        )}
      </main>

      <footer className="slideshow__controls">
        <button type="button" className="btn btn--ghost btn--sm" onClick={goPrevLesson} aria-label={t('slideshow.prev')}>
          <ChevronLeft size={15} /> {t('slideshow.prev')}
        </button>
        <button
          type="button"
          className="btn btn--sm"
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? t('slideshow.pause') : t('slideshow.play')}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />} {playing ? t('slideshow.pause') : t('slideshow.play')}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={goNextLesson} aria-label={t('slideshow.next')}>
          {t('slideshow.next')} <ChevronRight size={15} />
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={repeatLesson}>
          {t('slideshow.repeat')}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={shufflePlaylist}>
          {t('slideshow.shuffleNow')}
        </button>
      </footer>
      <p className="slideshow__hint">{t('slideshow.keyHint')}</p>
      <p className="slideshow__note">{t('slideshow.autoNote')}</p>
    </div>
  );
}

function VisualSlide({
  lesson,
  input,
  trace,
  playing,
  speed,
  readSeconds,
  onComplete,
}: {
  lesson: Lesson;
  input: string;
  trace: Trace;
  playing: boolean;
  speed: Speed;
  readSeconds: number;
  onComplete: () => void;
}) {
  const { locale, t } = useLocale();
  const en = locale === 'en' ? lessonTranslation(lesson.id) : undefined;
  const player = usePlayer(trace.steps.length, {
    baseInterval: 1100,
    autoPlay: playing,
    respectReducedMotion: false,
    resetKey: `${lesson.id}|${input}`,
    initialSpeed: speed,
    persistSpeed: false,
  });
  const step = trace.steps[player.index];
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  const { setSpeed, play, pause, seek, lastIndex, atEnd } = player;

  useEffect(() => {
    setSpeed(speed);
  }, [speed, setSpeed]);

  useEffect(() => {
    if (reduced) {
      seek(lastIndex);
      return;
    }
    if (playing) {
      if (!atEnd) play();
    } else {
      pause();
    }
  }, [playing, reduced, atEnd, play, pause, seek, lastIndex]);

  useEffect(() => {
    if (!playing || doneRef.current) return;
    if (!reduced && !atEnd) return;
    const timer = window.setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      onCompleteRef.current();
    }, readSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, atEnd, readSeconds]);

  const stepNote = (ja: string) => en?.steps?.[ja] ?? ja;
  const stepDetail = (ja: string) => en?.details?.[ja] ?? ja;

  return (
    <div className="slideshow__visual">
      <div className="viz-stack">
        <Stage
          key={player.index}
          frame={step?.frame ?? { caption: t('slideshow.noTrace') }}
          title={t('slideshow.execution')}
          meta={`STEP ${String(player.index + 1).padStart(2, '0')} / ${String(trace.steps.length).padStart(2, '0')}`}
        />
        {step ? (
          <>
            <div className="vars">
              {(step.vars ?? []).map((item) => (
                <span className="var" key={item.name} data-tone={item.tone ?? 'muted'}>
                  <span className="var__name">{item.name}</span>
                  <span className="var__value">{item.value}</span>
                </span>
              ))}
            </div>
            <div className="note">
              <span className="note__label">{t('slideshow.execution')}</span>
              <p className="note__text">
                <RichText text={stepNote(step.note)} />
              </p>
              {step.detail ? (
                <p className="note__detail">
                  <RichText text={stepDetail(step.detail)} />
                </p>
              ) : null}
            </div>
          </>
        ) : null}
        <Player controls={player} label={locale === 'en' ? `${lesson.title} playback` : `${lesson.title}の再生`} />
      </div>
      <CodePane code={lesson.code} activeLine={step?.line} syncLessonId={lesson.id} defaultLang="python" />
    </div>
  );
}

function SettingsPanel({
  settings,
  onChange,
  wakeSupported,
  t,
}: {
  settings: SlideshowConfig;
  onChange: (patch: Partial<SlideshowConfig>) => void;
  wakeSupported: boolean;
  t: (key: TranslationKey) => string;
}) {
  return (
    <section className="slideshow__settings" aria-label={t('slideshow.settings')}>
      <label className="slideshow__field">
        <span>{t('slideshow.readTime')}</span>
        <select
          value={settings.readSeconds}
          onChange={(event) => onChange({ readSeconds: Number(event.target.value) })}
        >
          {READ_SECONDS_OPTIONS.map((seconds) => (
            <option key={seconds} value={seconds}>
              {seconds}
              {t('slideshow.seconds')}
            </option>
          ))}
        </select>
      </label>
      <label className="slideshow__field">
        <span>{t('slideshow.speed')}</span>
        <select
          value={settings.codeSpeed}
          onChange={(event) => onChange({ codeSpeed: Number(event.target.value) as SlideshowSpeed })}
        >
          {SLIDESHOW_SPEEDS.map((value) => (
            <option key={value} value={value}>
              {value}×
            </option>
          ))}
        </select>
      </label>
      <label className="slideshow__field">
        <span>{t('slideshow.loop')}</span>
        <select
          value={settings.loop}
          onChange={(event) => onChange({ loop: event.target.value as SlideshowLoop })}
        >
          <option value="once">{t('slideshow.loopOnce')}</option>
          <option value="count">{t('slideshow.loopCount')}</option>
          <option value="infinite">{t('slideshow.loopInfinite')}</option>
        </select>
      </label>
      {settings.loop === 'count' ? (
        <label className="slideshow__field">
          <span>{t('slideshow.loopCountLabel')}</span>
          <input
            type="number"
            min={1}
            max={99}
            value={settings.count}
            onChange={(event) => onChange({ count: Math.max(1, Math.min(99, Number(event.target.value) || 1)) })}
          />
        </label>
      ) : null}
      <label className="slideshow__check">
        <input
          type="checkbox"
          checked={settings.order === 'shuffle'}
          onChange={(event) => onChange({ order: event.target.checked ? 'shuffle' : 'ordered' })}
        />
        <span>{t('slideshow.shuffle')}</span>
      </label>
      <label className="slideshow__check">
        <input
          type="checkbox"
          checked={settings.variants}
          onChange={(event) => onChange({ variants: event.target.checked })}
        />
        <span>{t('slideshow.repeatInputs')}</span>
      </label>
      <label className="slideshow__check">
        <input
          type="checkbox"
          checked={settings.repeatCurrent}
          onChange={(event) => onChange({ repeatCurrent: event.target.checked })}
        />
        <span>{t('slideshow.repeat')}</span>
      </label>
      <label className="slideshow__check">
        <input
          type="checkbox"
          checked={settings.wakeLock}
          disabled={!wakeSupported}
          onChange={(event) => onChange({ wakeLock: event.target.checked })}
        />
        <span>{t('slideshow.wakeLock')}</span>
      </label>
      {!wakeSupported ? <p className="slideshow__note">{t('slideshow.wakeLockUnsupported')}</p> : null}
      <p className="slideshow__note">{t('slideshow.settingsSaved')}</p>
    </section>
  );
}
