import { describe, expect, it } from 'vitest';
import { LESSONS, getLesson } from '../lessons';
import { safeRun } from '../lib/safe-run';
import { emptyReviewStore, gradeAnswer } from './review';
import {
  DEFAULT_SLIDESHOW_CONFIG,
  READ_SECONDS_OPTIONS,
  SLIDESHOW_SPEEDS,
  SLIDESHOW_STORAGE_KEY,
  buildPlaylist,
  buildSlides,
  emptySlideshowSaved,
  inputsForLesson,
  loadSlideshowSaved,
  nextLoop,
  parseSlideshowSaved,
  saveSlideshowSaved,
  shuffleIds,
  splitText,
  type SlideshowConfig,
} from './slideshow';

const NOW = new Date('2026-12-16T12:00:00+09:00');

function config(patch: Partial<SlideshowConfig> = {}): SlideshowConfig {
  return { ...DEFAULT_SLIDESHOW_CONFIG, ...patch };
}

function context(patch: Partial<Parameters<typeof buildPlaylist>[2]> = {}) {
  return {
    seen: new Set<string>(),
    cards: {},
    reviewStore: emptyReviewStore(),
    now: NOW,
    ...patch,
  };
}

describe('buildPlaylist', () => {
  it('全教材は図版順のまま返す', () => {
    const ids = buildPlaylist(LESSONS, config({ source: 'all' }), context());
    expect(ids).toEqual(LESSONS.map((lesson) => lesson.id));
  });

  it('カテゴリで絞り込む', () => {
    const ids = buildPlaylist(LESSONS, config({ source: 'category', category: 'graph-tree' }), context());
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => getLesson(id)?.category === 'graph-tree')).toBe(true);
  });

  it('難易度で絞り込む', () => {
    const ids = buildPlaylist(LESSONS, config({ source: 'difficulty', difficulty: 'advanced' }), context());
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => getLesson(id)?.difficulty === 'advanced')).toBe(true);
  });

  it('絞り込み結果（カテゴリ・難易度・検索語）をまとめて適用する', () => {
    const ids = buildPlaylist(
      LESSONS,
      config({ source: 'filtered', category: 'array-string', difficulty: 'basic', query: 'Hash' }),
      context(),
    );
    expect(ids).toContain('two-sum');
    expect(ids.every((id) => getLesson(id)?.category === 'array-string')).toBe(true);
    expect(ids.every((id) => getLesson(id)?.difficulty === 'basic')).toBe(true);
  });

  it('選択した教材は図版順に並べ、存在しない ID は無視する', () => {
    const ids = buildPlaylist(
      LESSONS,
      config({ source: 'custom', ids: ['valid-anagram', 'missing', 'two-sum'] }),
      context(),
    );
    expect(ids).toEqual(['two-sum', 'valid-anagram']);
  });

  it('復習は期限到来の教材だけを返す', () => {
    const seen = new Set(LESSONS.map((lesson) => lesson.id));
    seen.delete('binary-search-answer');
    let store = emptyReviewStore();
    store = gradeAnswer(
      store,
      { questionId: 'q-two', lessonId: 'two-sum', category: 'array-string', correct: false },
      NOW,
    );
    store = gradeAnswer(
      store,
      { questionId: 'q-anagram', lessonId: 'valid-anagram', category: 'array-string', correct: false },
      NOW,
    );
    const ids = buildPlaylist(
      LESSONS,
      config({ source: 'review' }),
      context({ seen, cards: store.cards, reviewStore: store }),
    );
    expect(ids).toEqual(['two-sum', 'valid-anagram']);
  });

  it('苦手分野は正答率が低い教材だけを返す', () => {
    const seen = new Set(LESSONS.map((lesson) => lesson.id));
    let store = emptyReviewStore();
    store = gradeAnswer(
      store,
      { questionId: 'q-two', lessonId: 'two-sum', category: 'array-string', correct: false },
      NOW,
    );
    const ids = buildPlaylist(
      LESSONS,
      config({ source: 'weak' }),
      context({ seen, cards: store.cards, reviewStore: store }),
    );
    expect(ids).toEqual(['two-sum']);
  });

  it('未学習はまだ読んでいない教材だけを返す', () => {
    const seen = new Set(LESSONS.map((lesson) => lesson.id));
    seen.delete('binary-search-answer');
    const ids = buildPlaylist(LESSONS, config({ source: 'unseen' }), context({ seen }));
    expect(ids).toEqual(['binary-search-answer']);
  });

  it('シャッフルは同じ seed で同じ順、別 seed で別の順になる', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    const a = buildPlaylist(LESSONS, config({ source: 'all', order: 'shuffle', seed: 42 }), context());
    const b = buildPlaylist(LESSONS, config({ source: 'all', order: 'shuffle', seed: 42 }), context());
    const c = buildPlaylist(LESSONS, config({ source: 'all', order: 'shuffle', seed: 43 }), context());
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect([...a].sort()).toEqual([...ids].sort());
  });
});

describe('shuffleIds', () => {
  it('要素を変えずに並べ替える', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    const shuffled = shuffleIds(ids, 7);
    expect([...shuffled].sort()).toEqual(ids);
    expect(ids).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('nextLoop', () => {
  it('1 周のみは常に終了する', () => {
    expect(nextLoop(0, 'once', 1)).toEqual({ loop: 0, finished: true });
  });

  it('指定回数は回数に達するまで続ける', () => {
    expect(nextLoop(0, 'count', 3)).toEqual({ loop: 1, finished: false });
    expect(nextLoop(1, 'count', 3)).toEqual({ loop: 2, finished: false });
    expect(nextLoop(2, 'count', 3)).toEqual({ loop: 2, finished: true });
  });

  it('無限は周回を増やし続ける', () => {
    expect(nextLoop(0, 'infinite', 1)).toEqual({ loop: 1, finished: false });
    expect(nextLoop(99, 'infinite', 1)).toEqual({ loop: 100, finished: false });
  });
});

describe('splitText', () => {
  it('短い文はそのまま 1 枚にする', () => {
    expect(splitText('短い説明です。')).toEqual(['短い説明です。']);
  });

  it('空文字は空配列にする', () => {
    expect(splitText('   ')).toEqual([]);
  });

  it('長い日本語の文を maxChars 以下に分割する', () => {
    const text = 'あいうえお。'.repeat(80);
    const chunks = splitText(text, 50);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 50)).toBe(true);
    expect(chunks.join('')).toBe(text);
  });

  it('長い英語の文を maxChars 以下に分割する', () => {
    const text = 'This is a sentence. '.repeat(40);
    const chunks = splitText(text, 60);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 60)).toBe(true);
  });

  it('区切りの無い長文は maxChars で強制分割する', () => {
    const text = 'x'.repeat(500);
    const chunks = splitText(text, 100);
    expect(chunks).toHaveLength(5);
    expect(chunks.every((chunk) => chunk.length === 100)).toBe(true);
  });
});

describe('inputsForLesson', () => {
  it('既定入力だけを使うときは 1 件を返す', () => {
    const lesson = getLesson('two-sum')!;
    expect(inputsForLesson(lesson, safeRun, false)).toEqual([lesson.defaultInput]);
  });

  it('入力例を変えて繰り返すときは重複を除いた有効な入力だけを返す', () => {
    const lesson = getLesson('two-sum')!;
    const inputs = inputsForLesson(lesson, safeRun, true);
    expect(inputs.length).toBeGreaterThan(1);
    expect(new Set(inputs).size).toBe(inputs.length);
    expect(inputs.every((input) => safeRun(lesson, input).trace !== undefined)).toBe(true);
  });

  it('すべての入力が無効なら既定入力を返す', () => {
    const lesson = getLesson('two-sum')!;
    const inputs = inputsForLesson(lesson, () => ({ error: 'bad' }), true);
    expect(inputs).toEqual([lesson.defaultInput]);
  });
});

describe('parseSlideshowSaved', () => {
  it('保存値の往復と既定値の補完', () => {
    const saved = {
      version: 1 as const,
      config: { ...DEFAULT_SLIDESHOW_CONFIG, readSeconds: 30, codeSpeed: 2 as const, loop: 'count' as const, count: 3 },
      lessonId: 'two-sum',
      round: 2,
    };
    expect(parseSlideshowSaved(JSON.stringify(saved))).toEqual(saved);
  });

  it('壊れた値や未知のバージョンは null にする', () => {
    expect(parseSlideshowSaved(null)).toBeNull();
    expect(parseSlideshowSaved('not json')).toBeNull();
    expect(parseSlideshowSaved(JSON.stringify({ version: 2 }))).toBeNull();
  });

  it('不正な設定値は既定値に戻し、回数は 1〜99 に収める', () => {
    const parsed = parseSlideshowSaved(
      JSON.stringify({
        version: 1,
        config: {
          source: 'unknown',
          loop: 'unknown',
          order: 'unknown',
          readSeconds: 7,
          codeSpeed: 9,
          count: 1000,
          seed: 'x',
          wakeLock: false,
        },
        round: -5,
      }),
    );
    expect(parsed).not.toBeNull();
    expect(parsed!.config.source).toBe('all');
    expect(parsed!.config.loop).toBe('infinite');
    expect(parsed!.config.order).toBe('ordered');
    expect(parsed!.config.readSeconds).toBe(DEFAULT_SLIDESHOW_CONFIG.readSeconds);
    expect(parsed!.config.codeSpeed).toBe(DEFAULT_SLIDESHOW_CONFIG.codeSpeed);
    expect(parsed!.config.count).toBe(99);
    expect(parsed!.config.seed).toBe(1);
    expect(parsed!.config.wakeLock).toBe(false);
    expect(parsed!.round).toBe(1);
  });

  it('設定の選択肢は定数と一致する', () => {
    expect(READ_SECONDS_OPTIONS).toEqual([5, 10, 20, 30, 60]);
    expect(SLIDESHOW_SPEEDS).toEqual([0.5, 1, 1.5, 2, 3]);
  });
});

describe('loadSlideshowSaved / saveSlideshowSaved', () => {
  it('保存して読み戻せる', () => {
    const saved = emptySlideshowSaved();
    saved.lessonId = 'two-sum';
    saveSlideshowSaved(window.localStorage, saved);
    expect(window.localStorage.getItem(SLIDESHOW_STORAGE_KEY)).not.toBeNull();
    expect(loadSlideshowSaved(window.localStorage)).toEqual(saved);
  });

  it('壊れた保存値は null として扱う', () => {
    window.localStorage.setItem(SLIDESHOW_STORAGE_KEY, '{broken');
    expect(loadSlideshowSaved(window.localStorage)).toBeNull();
  });
});

describe('buildSlides', () => {
  it('概要・問題・入力例・実行・結果・ポイント・注意点・条件を順に並べる', () => {
    const lesson = getLesson('two-sum')!;
    const run = safeRun(lesson, lesson.defaultInput);
    const slides = buildSlides(lesson, undefined, 'ja', lesson.defaultInput, run.trace ?? null, run.error);
    const kinds = slides.map((slide) => slide.kind);
    expect(kinds).toContain('visual');
    expect(kinds).toContain('result');
    expect(slides[0].kind).toBe('text');
    if (slides[0].kind === 'text') expect(slides[0].eyebrow).toBe('概要');
    const visual = slides.find((slide) => slide.kind === 'visual');
    expect(visual && visual.kind === 'visual' ? visual.trace.output : '').toBe(run.trace?.output);
    const result = slides.find((slide) => slide.kind === 'result');
    expect(result && result.kind === 'result' ? result.output : '').toBe(run.trace?.output);
  });

  it('英語では英語のラベルと翻訳を使う', () => {
    const lesson = getLesson('two-sum')!;
    const run = safeRun(lesson, lesson.defaultInput);
    const slides = buildSlides(lesson, undefined, 'en', lesson.defaultInput, run.trace ?? null, run.error);
    const first = slides[0];
    expect(first.kind).toBe('text');
    if (first.kind === 'text') expect(first.eyebrow).toBe('Overview');
  });

  it('実行できない入力では実行スライドの代わりにエラーを表示する', () => {
    const lesson = getLesson('two-sum')!;
    const slides = buildSlides(lesson, undefined, 'ja', 'bad', null, '入力が足りません');
    expect(slides.some((slide) => slide.kind === 'visual')).toBe(false);
    expect(slides.some((slide) => slide.kind === 'text' && slide.body.includes('入力が足りません'))).toBe(true);
  });

  it('長い説明は複数のテキストスライドに分割する', () => {
    const lesson = getLesson('two-sum')!;
    const longLesson = { ...lesson, problem: '長い問題文です。'.repeat(60) };
    const run = safeRun(lesson, lesson.defaultInput);
    const slides = buildSlides(longLesson, undefined, 'ja', lesson.defaultInput, run.trace ?? null, run.error);
    const problemSlides = slides.filter((slide) => slide.kind === 'text' && slide.eyebrow === '問題');
    expect(problemSlides.length).toBeGreaterThan(1);
  });
});
