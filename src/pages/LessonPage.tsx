import { useEffect, useMemo, useRef, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink'
import { useStudyTimer } from '../hooks/useStudyTimer';
import { estimateLessonMinutes } from '../data/study-plan';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { lessonTranslation } from '../i18n/lessons.en';
import { patternText } from '../i18n/patterns';
import { useLocale } from '../i18n/useLocale';
import { lessonCoverageGaps } from '../i18n/lesson-coverage';
import { CATEGORY_MAP, type Lang, type Lesson } from '../engine/lesson';
import type { Frame, Trace } from '../engine/types';
import { usePlayer } from '../hooks/usePlayer';
import { useProgress } from '../hooks/useProgress';
import { getLesson, LESSON_BY_ID } from '../lessons';
import { CodePane } from '../components/CodePane';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { InputEditor } from '../components/InputEditor';
import { Player } from '../components/Player';
import { RichText } from '../components/RichText';
import { Stage } from '../components/viz/Stage';
import { VerificationBadge } from '../components/VerificationBadge';
import { ChevronLeft, ChevronRight } from '../components/icons';
import { NC_BY_LESSON, NC_PROBLEMS } from '../data/neetcode';
import { buildShareUrl, encodeInput, parseShare, shareContents, SHARE_MAX_INPUT } from '../lib/share';
import { safeRun } from '../lib/safe-run';

const FALLBACK_FRAME: Frame = {
  caption: '入力を読み取れませんでした。入力欄を直して「更新」を押してください。',
};

function LessonView({ lesson }: { lesson: Lesson }) {
  const { locale, t } = useLocale();
  const tt = (ja: string, enText: string) => (locale === 'en' ? enText : ja);
  const translated = lessonTranslation(lesson.id);
  const en = locale === 'en' ? translated : undefined;
  const title = en?.title ?? lesson.title;
  const stepNote = (ja: string) => en?.steps?.[ja] ?? ja;
  const stepDetail = (ja: string) => en?.details?.[ja] ?? ja;
  const incomplete = locale === 'en' && (!translated || lessonCoverageGaps(lesson, translated).length > 0);
  const [searchParams] = useSearchParams();
  // 共有 URL の復元は最初の 1 回だけ（再生中に URL が変わっても追従しない）。
  const [shared] = useState(() => parseShare(searchParams.toString(), Number.MAX_SAFE_INTEGER));
  const restored = useRef(false);
  const startInput = shared.state?.input || lesson.defaultInput;
  const initial = useMemo(() => safeRun(lesson, startInput), [lesson, startInput]);
  const [input, setInput] = useState(startInput);
  const [trace, setTrace] = useState<Trace | null>(initial.trace ?? null);
  const [error, setError] = useState<string | undefined>(initial.error);
  const [lang, setLang] = useState<Lang>(shared.state?.lang ?? "python");
  const [shareOpen, setShareOpen] = useState(false);
  const { markSeen, seen } = useProgress();
  useStudyTimer();

  const player = usePlayer(trace?.steps.length ?? 1, {
    baseInterval: 1100,
    resetKey: `${lesson.id}|${input}`,
  });

  const commit = (next: string) => {
    const result = safeRun(lesson, next);
    if (result.trace) {
      setTrace(result.trace);
      setError(undefined);
      setInput(next);
    } else {
      setError(result.error);
    }
  };

  useEffect(() => {
    if (restored.current || !shared.state) return;
    restored.current = true;
    player.seek(shared.state.step);
  }, [player, shared.state]);

  const step = trace?.steps[player.index];
  const atEnd = Boolean(trace) && player.index === trace!.steps.length - 1;

  useEffect(() => {
    if (atEnd && trace && trace.steps.length > 1) markSeen(lesson.id);
  }, [atEnd, lesson.id, markSeen, trace]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        player.next();
        event.preventDefault();
      } else if (event.key === 'ArrowLeft') {
        player.prev();
        event.preventDefault();
      } else if (event.key === ' ') {
        player.toggle();
        event.preventDefault();
      } else if (event.key === 'Home') {
        player.seek(0);
        event.preventDefault();
      } else if (event.key === 'End') {
        player.seek(player.lastIndex);
        event.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [player]);

  const category = CATEGORY_MAP.get(lesson.category);
  const related = (lesson.related ?? [])
    .map((id) => LESSON_BY_ID[id])
    .filter((item): item is Lesson => Boolean(item));

  const ncProblems = NC_BY_LESSON.get(lesson.id) ?? [];
  const firstNc = ncProblems[0];
  const ncPath = NC_PROBLEMS.filter((problem) => problem.lessonId);
  const ncIndex = firstNc ? ncPath.findIndex((problem) => problem.id === firstNc.id) : -1;
  const prevNc = ncIndex > 0 ? ncPath[ncIndex - 1] : undefined;
  const nextNc = ncIndex >= 0 ? ncPath[ncIndex + 1] : undefined;
  const ncOrderOf = (problemId: string) => NC_PROBLEMS.findIndex((problem) => problem.id === problemId) + 1;

  return (
    <div className="shell">
      <nav className="breadcrumbs" aria-label={tt('パンくず', 'Breadcrumb')}>
        <Link to="/lessons">{tt('図鑑', 'Atlas')}</Link>
        <span aria-hidden="true">/</span>
        <span>{category?.label}</span>
        <span aria-hidden="true">/</span>
        <span>{String(lesson.plate).padStart(3, '0')}</span>
      </nav>

      <header className="lesson-head">
        <div className="plate-line">
          <b>PLATE {String(lesson.plate).padStart(3, '0')}</b>
          <span className="dot" aria-hidden="true">
            ·
          </span>
          <span>{patternText(lesson.pattern, Boolean(en))}</span>
          <span className="dot" aria-hidden="true">
            ·
          </span>
          <DifficultyBadge level={lesson.difficulty} />
          {seen.includes(lesson.id) ? <span className="tag">読了</span> : null}
        </div>
        <h1>{title}</h1>
        <p className="lesson-head__summary">
          <RichText text={en?.summary ?? lesson.summary} />
        </p>
        {incomplete ? <p className="i18n-notice">{t('lesson.notTranslated')}</p> : null}
        <div className="lesson-tags">
          {(en?.tags ?? lesson.tags).map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        {firstNc ? (
          <p className="nc-badge">
            <span className="nc-badge__label">NeetCode 150</span>
            <span className="nc-badge__no">#{String(ncOrderOf(firstNc.id)).padStart(3, '0')}</span>
            <span>{firstNc.title}</span>
            {ncProblems.length > 1 ? (
              <span className="nc-badge__more">{locale === 'en' ? `${ncProblems.length - 1} more` : `ほか ${ncProblems.length - 1} 問`}</span>
            ) : null}
            <Link to="/neetcode">{tt('ロードマップで開く', 'Open in roadmap')}</Link>
          </p>
        ) : null}
        <p className="lesson-head__estimate">
          {locale === 'en' ? `About ${estimateLessonMinutes(lesson)} min (estimated)` : `目安 ${estimateLessonMinutes(lesson)} 分（推定）`}
        </p>
        <VerificationBadge lesson={lesson} />
        <p className="lesson-head__slideshow">
          <Link className="btn btn--ghost btn--sm" to={`/slideshow?scope=custom&ids=${encodeURIComponent(lesson.id)}`}>
            {t('slideshow.startFromLesson')}
          </Link>
        </p>
      </header>

      <div className="lesson-grid">
        <div>
          <div className="viz-stack">
            <Stage
              key={player.index}
              frame={step?.frame ?? FALLBACK_FRAME}
              title={tt('実行の様子', 'Execution')}
              meta={
                trace
                  ? `STEP ${String(player.index + 1).padStart(2, '0')} / ${String(trace.steps.length).padStart(2, '0')}`
                  : tt('入力エラー', 'Input error')
              }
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
                  <span className="note__label">{tt('いま何をしているか', 'What is happening')}</span>
                  <p className="note__text">
                    <RichText text={stepNote(step.note)} />
                  </p>
                  {step.detail ? (
                    <p className="note__detail">
                      <RichText text={stepDetail(step.detail)} />
                    </p>
                  ) : null}
                  {atEnd && trace ? (
                    <p className="note__output">
                      <span className="output">
                        出力 <b>{trace.output}</b>
                      </span>
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}
            <Player controls={player} label={tt(`${lesson.title}の再生`, `${title} playback`)} />
            <div className="lesson-share">
              <button type="button" className="btn btn--ghost" onClick={() => setShareOpen(true)}>
                {tt('この状態を共有', 'Share this state')}
              </button>
              <span className="lesson-share__hint">
                {tt('入力・再生位置・言語を URL に載せます（学習履歴は含みません）', 'The input, step, and language are carried in the URL (no learning history).')}
              </span>
            </div>
            {shared.ignored.length > 0 ? (
              <p className="share-notice" role="status">
                {shared.ignored.join(' ')}
              </p>
            ) : null}
            {shareOpen ? (
              <ShareDialog
                lesson={lesson}
                input={input}
                step={player.index}
                lang={lang}
                traceLength={trace?.steps.length ?? 1}
                onClose={() => setShareOpen(false)}
              />
            ) : null}
            <InputEditor
              spec={en?.inputSpec ?? lesson.inputSpec}
              value={input}
              presets={lesson.presets.map((preset, index) => ({ ...preset, label: en?.presets?.[index] ?? preset.label }))}
              onCommit={commit}
              error={error}
            />
          </div>

          <p className="kbd-hint">
            {locale === 'en' ? (
              <>
                <kbd>←</kbd> <kbd>→</kbd> to step, <kbd>Space</kbd> to play / pause, <kbd>Home</kbd> to the start.
              </>
            ) : (
              <>
                <kbd>←</kbd> <kbd>→</kbd> で一手ずつ、<kbd>Space</kbd> で再生 / 停止、<kbd>Home</kbd> で先頭へ。
              </>
            )}
          </p>
        </div>

        <aside className="lesson-side">
          <CodePane
            code={lesson.code}
            activeLine={step?.line}
            syncLessonId={lesson.id}
            lang={lang}
            onLangChange={setLang}
          />
          <div className="facts">
            <h3>{tt('この型の輪郭', 'At a glance')}</h3>
            <dl>
              <dt>{tt('時間', 'Time')}</dt>
              <dd className="mono">{lesson.complexity.time}</dd>
              <dt>{tt('空間', 'Space')}</dt>
              <dd className="mono">{lesson.complexity.space}</dd>
              <dt>{tt('入力', 'Input')}</dt>
              <dd>{en?.inputSpec ?? lesson.inputSpec}</dd>
              <dt>{tt('出力', 'Output')}</dt>
              <dd>{en?.outputSpec ?? lesson.outputSpec}</dd>
              <dt>{t('lesson.difficulty')}</dt>
              <dd>{locale === 'en' ? DIFFICULTY_TEXT_EN[lesson.difficulty] : DIFFICULTY_TEXT[lesson.difficulty]}</dd>
            </dl>
          </div>
        </aside>
      </div>

      <section className="lesson-prose">
        <h2>
          <span className="num">01</span>{tt('問題', 'Problem')}
        </h2>
        <p>
          <RichText text={en?.problem ?? lesson.problem} />
        </p>

        <h2>
          <span className="num">02</span>{tt('使える条件と、破れる条件', 'When it fits and when it breaks')}
        </h2>
        <ul className="fit-list">
          {(en?.applicability ?? lesson.applicability).map((item) => (
            <li key={item}>
              <span className="fit-list__mark" data-fit="yes">
                {tt('使える', 'Fits')}
              </span>
              <RichText text={item} />
            </li>
          ))}
          {(en?.counterexamples ?? lesson.counterexamples).map((item) => (
            <li key={item}>
              <span className="fit-list__mark" data-fit="no">
                {tt('破れる', 'Breaks')}
              </span>
              <RichText text={item} />
            </li>
          ))}
        </ul>

        <h2>
          <span className="num">03</span>{tt('なぜ成り立つのか', 'Why it works')}
        </h2>
        <div className="callout callout--key">
          <span className="callout__label">Key idea</span>
          <p>
            <RichText text={en?.insight ?? lesson.insight} />
          </p>
        </div>

        <h2>
          <span className="num">04</span>{tt('つまずきやすい点', 'Where it trips people up')}
        </h2>
        <ul>
          {(en?.pitfalls ?? lesson.pitfalls).map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>

        <h2>
          <span className="num">05</span>{tt('計算量', 'Complexity')}
        </h2>
        {lesson.bruteForce ? (
          <div className="callout">
            <span className="callout__label">{tt('Brute force → 改善', 'Brute force → better')}</span>
            <p>
              <strong>{en?.bruteForceName ?? lesson.bruteForce.name}</strong>（{lesson.bruteForce.time}）
            </p>
            <p>
              <RichText text={en?.bruteForce ?? lesson.bruteForce.description} />
            </p>
            <p>
              {tt('本図版の型は', 'This approach runs in')} <span className="mono">{lesson.complexity.time}</span> /{' '}
              <span className="mono">{lesson.complexity.space}</span> {tt('に収まる。', '.')}
              {lesson.complexity.note ? (
                <>
                  {' '}
                  <RichText text={en?.complexityNote ?? lesson.complexity.note} />
                </>
              ) : null}
            </p>
          </div>
        ) : (
          <p>
            {tt('時間', 'Time')} <span className="mono">{lesson.complexity.time}</span>{tt('、空間', ', space')}{' '}
            <span className="mono">{lesson.complexity.space}</span>{tt('。', '.')}
            {lesson.complexity.note ? (
              <>
                {' '}
                <RichText text={en?.complexityNote ?? lesson.complexity.note} />
              </>
            ) : null}
          </p>
        )}

        <h2>
          <span className="num">06</span>{tt('境界値テスト', 'Boundary tests')}
        </h2>
        <p>
          {tt('次の入力を試すと、境界で何が起きるかを確かめられる。「試す」を押すと入力欄に入る。', 'Try these inputs to see what happens at the boundary. “Try” puts the input into the box.')}
        </p>
        <ul className="case-list">
          {lesson.cases.map((testCase) => (
            <li key={testCase.label}>
              <span className="case-list__label">{en?.cases?.[lesson.cases.indexOf(testCase)] ?? testCase.label}</span>
              <code>{testCase.input}</code>
              <span className="case-list__expect">→ {testCase.expect}</span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                aria-label={tt(`${testCase.input} を入力欄に入れて再生する`, `Put ${testCase.input} in the input and play`)}
                onClick={() => commit(testCase.input)}
              >
                {tt('試す', 'Try')}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 ? (
        <section className="related">
          <h2>{tt('近い図版', 'Nearby lessons')}</h2>
          <ul>
            {related.map((item) => (
              <li key={item.id}>
                <NewTabLink to={`/lessons/${item.id}`}>
                  <span className="mono">{String(item.plate).padStart(3, '0')}</span>
                  <span>{item.title}</span>
                </NewTabLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {firstNc ? (
        <nav className="nc-nav" aria-label={tt('NeetCode の前後の問題', 'NeetCode previous and next')}>
          {prevNc ? (
            <Link className="nc-nav__item" to={`/lessons/${prevNc.lessonId}`}>
              <span className="nc-nav__dir">
                <ChevronLeft size={13} /> {tt('前の問題', 'Previous')}
              </span>
              <strong>
                #{String(ncOrderOf(prevNc.id)).padStart(3, '0')} {prevNc.title}
              </strong>
            </Link>
          ) : (
            <span />
          )}
          {nextNc ? (
            <Link className="nc-nav__item nc-nav__item--next" to={`/lessons/${nextNc.lessonId}`}>
              <span className="nc-nav__dir">
                {tt('次の問題', 'Next')} <ChevronRight size={13} />
              </span>
              <strong>
                #{String(ncOrderOf(nextNc.id)).padStart(3, '0')} {nextNc.title}
              </strong>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}

      <nav className="breadcrumbs" aria-label={tt('戻る', 'Back')} style={{ marginTop: '1.4rem' }}>
        <Link to="/lessons">
          <ChevronLeft size={13} style={{ verticalAlign: '-2px' }} /> {tt('図鑑の一覧へ', 'Back to the atlas')}
        </Link>
      </nav>
    </div>
  );
}

const DIFFICULTY_TEXT_EN = {
  basic: 'Basic — first contact with the pattern',
  intermediate: 'Intermediate — read the constraints and choose',
  advanced: 'Advanced — combine patterns',
} as const;

const DIFFICULTY_TEXT = {
  basic: '初級 — はじめて型に触れる',
  intermediate: '中級 — 制約を読んで選ぶ',
  advanced: '応用 — 組み合わせて使う',
} as const;

export function LessonPage() {
  const { id } = useParams();
  const { locale } = useLocale();
  const lesson = getLesson(id);

  if (!lesson) {
    return (
      <div className="shell">
        <div className="notfound">
          <h1>{locale === 'en' ? 'This lesson was not found' : 'その図版は見つかりません'}</h1>
          <p>{locale === 'en' ? '404 — the URL may have changed, or the lesson is not in the atlas yet.' : '404 — URL が変わったか、まだ図鑑に収録されていない可能性があります。'}</p>
          <Link className="btn" to="/lessons">
            {locale === 'en' ? 'Back to the atlas' : '図鑑の一覧へ'}
          </Link>
        </div>
      </div>
    );
  }

  return <LessonView lesson={lesson} key={lesson.id} />;
}

function ShareDialog({
  lesson,
  input,
  step,
  lang,
  traceLength,
  onClose,
}: {
  lesson: Lesson;
  input: string;
  step: number;
  lang: Lang;
  traceLength: number;
  onClose: () => void;
}) {
  const { locale } = useLocale();
  const [status, setStatus] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const encodedLength = encodeInput(input).length;
  const tooLong = input.length > SHARE_MAX_INPUT || encodedLength > 1600;
  const url = buildShareUrl(`${window.location.origin}${window.location.pathname}`, lesson.id, {
    input,
    step,
    lang,
  });

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus(locale === 'en' ? 'URL copied.' : 'URL をコピーしました。');
    } catch {
      setStatus(locale === 'en' ? 'Could not copy. Select the URL above and copy it manually.' : 'コピーできませんでした。表示された URL を選択してコピーしてください。');
    }
  };

  return (
    <div className="share-modal" role="presentation" onClick={onClose}>
      <div
        className="share-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        aria-describedby="share-desc"
        ref={dialogRef}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="share-title">{locale === 'en' ? 'Share this state' : 'この状態を共有'}</h2>
        <p id="share-desc" className="share-dialog__lead">
          {locale === 'en' ? 'Only the following data goes into the URL.' : '次のデータだけを URL に含めます。'}
        </p>
        <ul className="share-dialog__list">
          {shareContents({ input, step, lang }, traceLength, locale).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {tooLong ? (
          <p className="share-dialog__warn">
            {locale === 'en' ? 'The input is too long to share. Shorten it and try again.' : '入力が長すぎるため共有できません。入力を短くしてからやり直してください。'}
          </p>
        ) : (
          <p className="share-dialog__url">
            <code>{url}</code>
          </p>
        )}
        <div className="share-dialog__actions">
          <button type="button" className="btn" onClick={copy} disabled={tooLong}>
            {locale === 'en' ? 'Copy URL' : 'URL をコピー'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            {locale === 'en' ? 'Close' : '閉じる'}
          </button>
        </div>
        <p className="share-dialog__status" aria-live="polite">
          {status}
        </p>
      </div>
    </div>
  );
}




