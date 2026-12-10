export const REVIEW_STORAGE_KEY = "algo-patterns.review.v1";
export const LEGACY_REVIEW_KEY = "algo-patterns.review";
export const REVIEW_INTERVALS = [0, 1, 3, 7, 14, 30] as const;

export interface ReviewCard {
  questionId: string;
  lessonId: string;
  category: string;
  variant: string;
  attempts: number;
  correct: number;
  streak: number;
  lastAt: string;
  due: string;
}

export interface ReviewStore {
  version: 1;
  cards: Record<string, ReviewCard>;
}

export interface ReviewAnswer {
  questionId: string;
  lessonId: string;
  category: string;
  correct: boolean;
  variant?: string;
}

export interface DueCard extends ReviewCard {
  overdueDays: number;
  variantChanged: boolean;
}

export function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function addDays(date: Date, days: number) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function emptyReviewStore(): ReviewStore {
  return { version: 1, cards: {} };
}

function normalizeCard(value: unknown): ReviewCard | null {
  if (!value || typeof value !== "object") return null;
  const card = value as Partial<ReviewCard>;
  if (typeof card.questionId !== "string" || typeof card.lessonId !== "string") return null;
  return {
    questionId: card.questionId,
    lessonId: card.lessonId,
    category: typeof card.category === "string" ? card.category : "その他",
    variant: typeof card.variant === "string" ? card.variant : "",
    attempts: Number.isFinite(card.attempts) ? Number(card.attempts) : 0,
    correct: Number.isFinite(card.correct) ? Number(card.correct) : 0,
    streak: Number.isFinite(card.streak) ? Number(card.streak) : 0,
    lastAt: typeof card.lastAt === "string" ? card.lastAt : new Date(0).toISOString(),
    due: typeof card.due === "string" ? card.due : new Date(0).toISOString(),
  };
}

/**
 * 旧形式（バージョンなしの `{ [id]: card }`）や壊れた保存値も読み捨てずに移行する。
 */
export function parseReviewStore(raw: string | null | undefined): ReviewStore {
  if (!raw) return emptyReviewStore();
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return emptyReviewStore();
  }
  if (!value || typeof value !== "object") return emptyReviewStore();
  const record = value as { version?: unknown; cards?: unknown };
  const source =
    record.cards && typeof record.cards === "object"
      ? (record.cards as Record<string, unknown>)
      : (value as Record<string, unknown>);
  const cards: Record<string, ReviewCard> = {};
  for (const item of Object.values(source)) {
    const card = normalizeCard(item);
    if (card) cards[card.questionId] = card;
  }
  return { version: 1, cards };
}

export function gradeAnswer(
  store: ReviewStore,
  answer: ReviewAnswer,
  now: Date = new Date()
): ReviewStore {
  const previous = store.cards[answer.questionId];
  const streak = answer.correct ? (previous ? previous.streak + 1 : 1) : 0;
  const step = answer.correct ? Math.min(streak, REVIEW_INTERVALS.length - 1) : 0;
  const due = step === 0 ? endOfDay(now) : addDays(now, REVIEW_INTERVALS[step]);
  const card: ReviewCard = {
    questionId: answer.questionId,
    lessonId: answer.lessonId,
    category: answer.category,
    variant: answer.variant ?? previous?.variant ?? "",
    attempts: (previous?.attempts ?? 0) + 1,
    correct: (previous?.correct ?? 0) + (answer.correct ? 1 : 0),
    streak,
    lastAt: now.toISOString(),
    due: due.toISOString(),
  };
  return { version: 1, cards: { ...store.cards, [answer.questionId]: card } };
}

export function dueCards(
  store: ReviewStore,
  now: Date = new Date(),
  variantOf?: (card: ReviewCard) => string | undefined
): DueCard[] {
  const limit = endOfDay(now).getTime();
  return Object.values(store.cards)
    .filter((card) => new Date(card.due).getTime() <= limit)
    .map((card) => {
      const expected = variantOf?.(card);
      return {
        ...card,
        overdueDays: Math.max(
          0,
          Math.floor((endOfDay(now).getTime() - new Date(card.due).getTime()) / 86_400_000)
        ),
        variantChanged: Boolean(expected && card.variant && expected !== card.variant),
      };
    })
    .sort((a, b) => {
      if (a.variantChanged !== b.variantChanged) return a.variantChanged ? -1 : 1;
      if (a.streak !== b.streak) return a.streak - b.streak;
      return new Date(a.due).getTime() - new Date(b.due).getTime();
    });
}

export function categoryAccuracy(store: ReviewStore): { category: string; attempts: number; correct: number; rate: number }[] {
  const buckets = new Map<string, { attempts: number; correct: number }>();
  for (const card of Object.values(store.cards)) {
    const bucket = buckets.get(card.category) ?? { attempts: 0, correct: 0 };
    bucket.attempts += card.attempts;
    bucket.correct += card.correct;
    buckets.set(card.category, bucket);
  }
  return [...buckets.entries()]
    .map(([category, bucket]) => ({
      category,
      attempts: bucket.attempts,
      correct: bucket.correct,
      rate: bucket.attempts === 0 ? 0 : bucket.correct / bucket.attempts,
    }))
    .sort((a, b) => b.attempts - a.attempts);
}

export function mastery(store: ReviewStore) {
  const cards = Object.values(store.cards);
  const mastered = cards.filter((card) => card.streak >= 3).length;
  return { total: cards.length, mastered, rate: cards.length === 0 ? 0 : mastered / cards.length };
}

export function todayLabel(now: Date = new Date()) {
  const end = endOfDay(now);
  return `今日（${end.getFullYear()}/${end.getMonth() + 1}/${end.getDate()}）`;
}

export function loadReviewStore(storage: Pick<Storage, "getItem">): ReviewStore {
  const current = storage.getItem(REVIEW_STORAGE_KEY);
  if (current) return parseReviewStore(current);
  return parseReviewStore(storage.getItem(LEGACY_REVIEW_KEY));
}

export function saveReviewStore(storage: Pick<Storage, "setItem">, store: ReviewStore) {
  storage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(store));
}
