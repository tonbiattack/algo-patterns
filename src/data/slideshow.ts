import type { CategoryId, Difficulty, Lesson } from '../engine/lesson';
import { CATEGORY_MAP, DIFFICULTY_ORDER } from '../engine/lesson';
import type { Trace } from '../engine/types';
import type { LessonTranslation } from '../i18n/lessons.en';
import { patternText } from '../i18n/patterns';
import type { RunResult } from '../lib/safe-run';
import { masteryFor } from './mastery';
import { dueCards, type ReviewCard, type ReviewStore } from './review';

export const SLIDESHOW_STORAGE_KEY = 'algo-patterns:slideshow:v1';
export const READ_SECONDS_OPTIONS = [5, 10, 20, 30, 60] as const;
export const SLIDESHOW_SPEEDS = [0.5, 1, 1.5, 2, 3] as const;

export type SlideshowSpeed = (typeof SLIDESHOW_SPEEDS)[number];
export type SlideshowLoop = 'once' | 'count' | 'infinite';
export type SlideshowSource =
  | 'all'
  | 'category'
  | 'difficulty'
  | 'filtered'
  | 'review'
  | 'weak'
  | 'unseen'
  | 'custom';
export type SlideshowOrder = 'ordered' | 'shuffle';

export interface SlideshowConfig {
  source: SlideshowSource;
  category?: CategoryId;
  difficulty?: Difficulty;
  query?: string;
  ids?: string[];
  loop: SlideshowLoop;
  count: number;
  order: SlideshowOrder;
  seed: number;
  readSeconds: number;
  codeSpeed: SlideshowSpeed;
  variants: boolean;
  repeatCurrent: boolean;
  wakeLock: boolean;
}

export const DEFAULT_SLIDESHOW_CONFIG: SlideshowConfig = {
  source: 'all',
  loop: 'infinite',
  count: 1,
  order: 'ordered',
  seed: 1,
  readSeconds: 20,
  codeSpeed: 1,
  variants: false,
  repeatCurrent: false,
  wakeLock: true,
};

export interface SlideshowSaved {
  version: 1;
  config: SlideshowConfig;
  lessonId?: string;
  round: number;
}

export function emptySlideshowSaved(): SlideshowSaved {
  return { version: 1, config: { ...DEFAULT_SLIDESHOW_CONFIG }, round: 1 };
}

function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && value in CATEGORY_MAP;
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTY_ORDER as readonly string[]).includes(value);
}

function isLoop(value: unknown): value is SlideshowLoop {
  return value === 'once' || value === 'count' || value === 'infinite';
}

function isSource(value: unknown): value is SlideshowSource {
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

function isOrder(value: unknown): value is SlideshowOrder {
  return value === 'ordered' || value === 'shuffle';
}

function sanitizeConfig(value: unknown): SlideshowConfig {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<SlideshowConfig>;
  const readSeconds = (READ_SECONDS_OPTIONS as readonly number[]).includes(Number(raw.readSeconds))
    ? Number(raw.readSeconds)
    : DEFAULT_SLIDESHOW_CONFIG.readSeconds;
  const codeSpeed = (SLIDESHOW_SPEEDS as readonly number[]).includes(Number(raw.codeSpeed))
    ? (Number(raw.codeSpeed) as SlideshowSpeed)
    : DEFAULT_SLIDESHOW_CONFIG.codeSpeed;
  const count = Number.isFinite(Number(raw.count)) ? Math.min(99, Math.max(1, Math.floor(Number(raw.count)))) : 1;
  const seed = Number.isFinite(Number(raw.seed)) ? Math.floor(Number(raw.seed)) : 1;
  return {
    source: isSource(raw.source) ? raw.source : 'all',
    category: isCategoryId(raw.category) ? raw.category : undefined,
    difficulty: isDifficulty(raw.difficulty) ? raw.difficulty : undefined,
    query: typeof raw.query === 'string' ? raw.query : undefined,
    ids: Array.isArray(raw.ids) ? raw.ids.filter((id): id is string => typeof id === 'string') : undefined,
    loop: isLoop(raw.loop) ? raw.loop : 'infinite',
    count,
    order: isOrder(raw.order) ? raw.order : 'ordered',
    seed,
    readSeconds,
    codeSpeed,
    variants: Boolean(raw.variants),
    repeatCurrent: Boolean(raw.repeatCurrent),
    wakeLock: raw.wakeLock !== false,
  };
}

export function parseSlideshowSaved(raw: string | null | undefined): SlideshowSaved | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const record = value as { version?: unknown; config?: unknown; lessonId?: unknown; round?: unknown };
  if (record.version !== 1) return null;
  const round = Number.isFinite(Number(record.round)) ? Math.max(1, Math.floor(Number(record.round))) : 1;
  return {
    version: 1,
    config: sanitizeConfig(record.config),
    lessonId: typeof record.lessonId === 'string' ? record.lessonId : undefined,
    round,
  };
}

export function loadSlideshowSaved(storage: Storage): SlideshowSaved | null {
  try {
    return parseSlideshowSaved(storage.getItem(SLIDESHOW_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveSlideshowSaved(storage: Storage, saved: SlideshowSaved): void {
  try {
    storage.setItem(SLIDESHOW_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // 保存できない環境ではその場の設定だけで動かす
  }
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleIds(ids: readonly string[], seed: number): string[] {
  const result = [...ids];
  const random = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface PlaylistContext {
  seen: ReadonlySet<string>;
  cards: Record<string, ReviewCard>;
  reviewStore: ReviewStore;
  now?: Date;
}

export function buildPlaylist(
  lessons: readonly Lesson[],
  config: SlideshowConfig,
  context: PlaylistContext,
): string[] {
  let selected: Lesson[];
  switch (config.source) {
    case 'category':
      selected = lessons.filter((lesson) => lesson.category === config.category);
      break;
    case 'difficulty':
      selected = lessons.filter((lesson) => lesson.difficulty === config.difficulty);
      break;
    case 'filtered': {
      const query = (config.query ?? '').trim().toLowerCase();
      selected = lessons.filter((lesson) => {
        if (config.category && lesson.category !== config.category) return false;
        if (config.difficulty && lesson.difficulty !== config.difficulty) return false;
        if (!query) return true;
        const haystack = [
          lesson.title,
          lesson.pattern,
          patternText(lesson.pattern, true),
          lesson.summary,
          ...lesson.tags,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      });
      break;
    }
    case 'custom': {
      const ids = new Set(config.ids ?? []);
      selected = lessons.filter((lesson) => ids.has(lesson.id));
      break;
    }
    case 'review': {
      const now = context.now ?? new Date();
      const dueIds = new Set(dueCards(context.reviewStore, now).map((card) => card.lessonId));
      selected = lessons.filter((lesson) => dueIds.has(lesson.id));
      break;
    }
    case 'weak': {
      selected = lessons
        .filter((lesson) => masteryFor(lesson.id, context.seen, context.cards).state === 'weak')
        .sort((a, b) => {
          const dueA = masteryFor(a.id, context.seen, context.cards).due ?? '9999';
          const dueB = masteryFor(b.id, context.seen, context.cards).due ?? '9999';
          return dueA.localeCompare(dueB) || a.plate - b.plate;
        });
      break;
    }
    case 'unseen': {
      selected = lessons.filter((lesson) => masteryFor(lesson.id, context.seen, context.cards).state === 'unseen');
      break;
    }
    case 'all':
    default:
      selected = [...lessons];
      break;
  }
  const ids = selected.map((lesson) => lesson.id);
  return config.order === 'shuffle' ? shuffleIds(ids, config.seed) : ids;
}

export function nextLoop(
  loop: number,
  mode: SlideshowLoop,
  count: number,
): { loop: number; finished: boolean } {
  if (mode === 'once') return { loop, finished: true };
  if (mode === 'count') {
    if (loop + 1 < count) return { loop: loop + 1, finished: false };
    return { loop, finished: true };
  }
  return { loop: loop + 1, finished: false };
}

export function splitText(text: string, maxChars = 220): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxChars) return [trimmed];
  const paragraphs = trimmed.split(/\n+/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const pieces: string[] = [];
  for (const paragraph of paragraphs) {
    const sentences = paragraph
      .split(/(?<=[。．！？])|(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
    let current = '';
    for (const sentence of sentences) {
      if (sentence.length > maxChars) {
        if (current) {
          pieces.push(current);
          current = '';
        }
        for (let i = 0; i < sentence.length; i += maxChars) pieces.push(sentence.slice(i, i + maxChars));
        continue;
      }
      if (current && current.length + 1 + sentence.length > maxChars) {
        pieces.push(current);
        current = sentence;
      } else {
        const joiner = /[。！？]$/.test(current) ? '' : ' ';
        current = current ? `${current}${joiner}${sentence}` : sentence;
      }
    }
    if (current) pieces.push(current);
  }
  return pieces;
}

export function inputsForLesson(
  lesson: Lesson,
  run: (lesson: Lesson, raw: string) => RunResult,
  repeatInputs: boolean,
): string[] {
  const candidates = [lesson.defaultInput, ...lesson.presets.map((preset) => preset.input), ...lesson.cases.map((item) => item.input)];
  const unique = [...new Set(candidates.map((input) => input.trim()).filter(Boolean))];
  const valid = unique.filter((input) => run(lesson, input).trace !== undefined);
  if (valid.length === 0) return [lesson.defaultInput];
  return repeatInputs ? valid : [valid[0]];
}

export type Slide =
  | { kind: 'text'; key: string; eyebrow: string; title: string; body: string; meta?: string; code?: string }
  | { kind: 'visual'; key: string; input: string; trace: Trace }
  | { kind: 'result'; key: string; input: string; output: string };

export function buildSlides(
  lesson: Lesson,
  translation: LessonTranslation | undefined,
  locale: 'ja' | 'en',
  input: string,
  trace: Trace | null,
  error: string | undefined,
): Slide[] {
  const en = locale === 'en' ? translation : undefined;
  const title = en?.title ?? lesson.title;
  const summary = en?.summary ?? lesson.summary;
  const problem = en?.problem ?? lesson.problem;
  const insight = en?.insight ?? lesson.insight;
  const pitfalls = en?.pitfalls ?? lesson.pitfalls;
  const applicability = en?.applicability ?? lesson.applicability;
  const counterexamples = en?.counterexamples ?? lesson.counterexamples;
  const inputSpec = en?.inputSpec ?? lesson.inputSpec;
  const outputSpec = en?.outputSpec ?? lesson.outputSpec;
  const pattern = patternText(lesson.pattern, Boolean(en));
  const labels =
    locale === 'en'
      ? {
          overview: 'Overview',
          problem: 'Problem',
          input: 'Input example',
          execution: 'Execution',
          result: 'Result',
          insight: 'Key idea',
          pitfalls: 'Pitfalls',
          fit: 'When it fits and when it breaks',
          noTrace: 'Could not run this input.',
        }
      : {
          overview: '概要',
          problem: '問題',
          input: '入力例',
          execution: '実行の様子',
          result: '結果',
          insight: '解法のポイント',
          pitfalls: '注意点',
          fit: '使える条件・破れる条件',
          noTrace: 'この入力では実行できませんでした。',
        };
  const slides: Slide[] = [];
  const pushText = (eyebrow: string, body: string, extra?: { meta?: string; code?: string }) => {
    const chunks = splitText(body);
    chunks.forEach((chunk, index) => {
      slides.push({
        kind: 'text',
        key: `${eyebrow}-${index}`,
        eyebrow,
        title,
        body: chunk,
        meta: index === 0 ? extra?.meta : undefined,
        code: index === 0 ? extra?.code : undefined,
      });
    });
  };

  pushText(labels.overview, summary, {
    meta: `${pattern} · ${lesson.complexity.time} / ${lesson.complexity.space}`,
  });
  pushText(labels.problem, problem);
  pushText(labels.input, `${inputSpec}\n\n${outputSpec}`, { code: input });
  if (trace) {
    slides.push({ kind: 'visual', key: 'visual', input, trace });
    slides.push({ kind: 'result', key: 'result', input, output: trace.output });
  } else {
    pushText(labels.execution, error ?? labels.noTrace);
  }
  pushText(labels.insight, insight);
  pushText(labels.pitfalls, pitfalls.map((item) => `・${item}`).join('\n\n'));
  pushText(
    labels.fit,
    [...applicability.map((item) => `○ ${item}`), ...counterexamples.map((item) => `× ${item}`)].join('\n\n'),
  );
  return slides;
}
