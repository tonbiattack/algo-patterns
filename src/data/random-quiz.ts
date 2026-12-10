import { QUIZ, type QuizItem } from './quiz';
import type { CategoryId, Difficulty } from '../engine/lesson';
import { LESSONS } from '../lessons';

export interface RandomQuizFilters {
  category: CategoryId | 'all';
  difficulty: Difficulty | 'all';
  /** まだ読んでいない教材の問題だけにする */
  onlyUnread: boolean;
}

export const DEFAULT_FILTERS: RandomQuizFilters = {
  category: 'all',
  difficulty: 'all',
  onlyUnread: false,
};

/** mulberry32。seed から決定的な疑似乱数列を作る。 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface RoundQuestion {
  /** 出題順に振り直した id（元の id と seed が分かる形） */
  id: string;
  item: QuizItem;
  options: string[];
  /** 正解として扱う選択肢（最適解が先頭） */
  answer: number;
  /** 最適解ではないが成立する選択肢 */
  alsoValid: number[];
}

export function filterQuiz(
  filters: RandomQuizFilters,
  seen: readonly string[] = [],
  quiz: readonly QuizItem[] = QUIZ,
): QuizItem[] {
  const byLesson = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));
  return quiz.filter((item) => {
    const lesson = byLesson.get(item.lessonId);
    if (!lesson) return false;
    if (filters.category !== 'all' && lesson.category !== filters.category) return false;
    if (filters.difficulty !== 'all' && lesson.difficulty !== filters.difficulty) return false;
    if (filters.onlyUnread && seen.includes(lesson.id)) return false;
    return true;
  });
}

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * 同じ seed と同じ絞り込みから、同じ順序・同じ選択肢順のセットを作る。
 * 選択肢の順は問題 id から作るので、問題の集合が変わっても同じ問題は同じ並びになる。
 */
export function buildRound(
  filters: RandomQuizFilters,
  seed: number,
  seen: readonly string[] = [],
  quiz: readonly QuizItem[] = QUIZ,
): RoundQuestion[] {
  const pool = filterQuiz(filters, seen, quiz);
  const random = createRandom(seed);
  const ordered = shuffle(pool, random);

  return ordered.map((item) => {
    // 選択肢の順は問題 id から決める。問題の集合や順序が変わっても、
    // 同じ問題の選択肢の並びは変わらない。
    const questionRandom = createRandom(seed ^ hashString(item.id));
    const options = shuffle(item.options, questionRandom);
    const answer = options.indexOf(item.options[item.answer]);
    const alsoValid = (item.alsoValid ?? [])
      .map((index) => options.indexOf(item.options[index]))
      .filter((index) => index >= 0 && index !== answer);
    return { id: item.id, item, options, answer, alsoValid };
  });
}

export function isCorrect(question: RoundQuestion, picked: number): boolean {
  return picked === question.answer || question.alsoValid.includes(picked);
}

export interface RandomHistoryEntry {
  seed: number;
  correct: number;
  total: number;
  at: string;
  filters: RandomQuizFilters;
}

const HISTORY_KEY = 'algo-patterns:quiz:random:v1';
const HISTORY_LIMIT = 20;

export function readRandomHistory(): RandomHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is RandomHistoryEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as RandomHistoryEntry).seed === 'number' &&
        typeof (entry as RandomHistoryEntry).correct === 'number' &&
        typeof (entry as RandomHistoryEntry).total === 'number',
    );
  } catch {
    return [];
  }
}

export function appendRandomHistory(entry: RandomHistoryEntry): RandomHistoryEntry[] {
  const next = [entry, ...readRandomHistory()].slice(0, HISTORY_LIMIT);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* 保存できなくてもその回は遊べる */
  }
  return next;
}

/** URL の seed を読む。数値でなければ null。 */
export function parseSeed(raw: string | null): number | null {
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || Math.floor(value) !== value) return null;
  return value >>> 0;
}

