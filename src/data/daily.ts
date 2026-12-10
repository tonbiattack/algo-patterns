import { QUIZ, type QuizItem } from "./quiz";

export const DAILY_STORAGE_KEY = "algo-patterns.daily.v1";
export const DAILY_VERSION = 1;
export const DAILY_SIZE = 3;

export interface DailyQuestion extends QuizItem {
  slot: number;
}

export interface DailyRecord {
  completed: boolean;
  correct: number;
  total: number;
  at: string;
}

export interface DailyStore {
  version: 1;
  days: Record<string, DailyRecord>;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function dateKey(date: Date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function previousDateKey(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);
  return dateKey(date);
}

/** 日付と版から決まる値。暗号用途ではなく、同じ日に同じ並びを作るためだけに使う。 */
export function dailyHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * 日付・版・出題枠から決定的に問題を選ぶ。同じ入力なら常に同じ並びになる。
 * 既存の解法選択クイズ（15 問）を母集団にし、重複しない 3 問を返す。
 */
export function buildDailyQuestions(key: string = dateKey(), version: number = DAILY_VERSION): DailyQuestion[] {
  const pool = QUIZ;
  const picked: QuizItem[] = [];
  const used = new Set<string>();
  let cursor = 0;
  while (picked.length < Math.min(DAILY_SIZE, pool.length)) {
    const candidate = pool[(dailyHash(`${key}:${version}:${cursor}`) + cursor) % pool.length];
    cursor += 1;
    if (used.has(candidate.id)) continue;
    used.add(candidate.id);
    picked.push(candidate);
  }
  return picked.map((item, slot) => ({ ...item, slot }));
}

export function emptyDailyStore(): DailyStore {
  return { version: 1, days: {} };
}

export function parseDailyStore(raw: string | null | undefined): DailyStore {
  if (!raw) return emptyDailyStore();
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return emptyDailyStore();
  }
  if (!value || typeof value !== "object") return emptyDailyStore();
  const record = value as { days?: unknown };
  const source = record.days && typeof record.days === "object" ? (record.days as Record<string, unknown>) : {};
  const days: Record<string, DailyRecord> = {};
  for (const [key, item] of Object.entries(source)) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Partial<DailyRecord>;
    days[key] = {
      completed: Boolean(entry.completed),
      correct: Number.isFinite(entry.correct) ? Number(entry.correct) : 0,
      total: Number.isFinite(entry.total) ? Number(entry.total) : 0,
      at: typeof entry.at === "string" ? entry.at : new Date(0).toISOString(),
    };
  }
  return { version: 1, days };
}

export function updateDaily(
  store: DailyStore,
  key: string,
  result: { correct: number; total: number },
  now: Date = new Date()
): DailyStore {
  return {
    version: 1,
    days: {
      ...store.days,
      [key]: {
        completed: result.correct >= result.total,
        correct: result.correct,
        total: result.total,
        at: now.toISOString(),
      },
    },
  };
}

/**
 * 今日（または昨日）まで連続して達成した日数。未達成の日は 0。
 * 今日まだ解いていないだけなら、昨日までの連続を表示する（罰則なし）。
 */
export function currentStreak(store: DailyStore, key: string = dateKey()): number {
  let cursor = store.days[key]?.completed ? key : previousDateKey(key);
  let streak = 0;
  while (store.days[cursor]?.completed) {
    streak += 1;
    cursor = previousDateKey(cursor);
    if (streak > 3660) break;
  }
  return streak;
}

export function recentDays(store: DailyStore, key: string = dateKey(), count = 7) {
  const rows: { key: string; record: DailyRecord | null }[] = [];
  let cursor = key;
  for (let i = 0; i < count; i += 1) {
    rows.push({ key: cursor, record: store.days[cursor] ?? null });
    cursor = previousDateKey(cursor);
  }
  return rows;
}

export function loadDailyStore(storage: Pick<Storage, "getItem">): DailyStore {
  return parseDailyStore(storage.getItem(DAILY_STORAGE_KEY));
}

export function saveDailyStore(storage: Pick<Storage, "setItem">, store: DailyStore) {
  storage.setItem(DAILY_STORAGE_KEY, JSON.stringify(store));
}
