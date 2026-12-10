import type { ReviewCard } from './review';

/**
 * 教材の理解度。読了（図版を開いた）と習得（クイズで連続正解した）を分けて扱う。
 */
export type MasteryState = 'unseen' | 'reading' | 'practicing' | 'mastered' | 'weak';

export interface MasteryInfo {
  state: MasteryState;
  attempts: number;
  correct: number;
  accuracy: number | null;
  streak: number;
  lastAt?: string;
  due?: string;
  evidence: string[];
}

export const MASTERY_LABEL: Record<MasteryState, string> = {
  unseen: '未学習',
  reading: '読了',
  practicing: '練習中',
  mastered: '習得',
  weak: '弱点',
};

/** 色だけに頼らないための記号。SVG の点と一覧の両方で使う。 */
export const MASTERY_GLYPH: Record<MasteryState, string> = {
  unseen: '○',
  reading: '◔',
  practicing: '△',
  mastered: '✓',
  weak: '!',
};

const today = () => new Date().toISOString().slice(0, 10);

export function cardsForLesson(cards: Record<string, ReviewCard>, lessonId: string): ReviewCard[] {
  return Object.values(cards).filter((card) => card.lessonId === lessonId);
}

export function masteryFor(
  lessonId: string,
  seen: ReadonlySet<string>,
  cards: Record<string, ReviewCard>,
): MasteryInfo {
  const own = cardsForLesson(cards, lessonId);
  const attempts = own.reduce((sum, card) => sum + card.attempts, 0);
  const correct = own.reduce((sum, card) => sum + card.correct, 0);
  const streak = own.reduce((best, card) => Math.max(best, card.streak), 0);
  const lastAt = own.map((card) => card.lastAt).sort().at(-1);
  const due = own.map((card) => card.due).sort()[0];
  const accuracy = attempts > 0 ? correct / attempts : null;

  let state: MasteryState;
  if (attempts > 0) {
    if (accuracy !== null && accuracy < 0.7) state = 'weak';
    else if (accuracy !== null && accuracy >= 0.85 && streak >= 2) state = 'mastered';
    else state = 'practicing';
  } else if (seen.has(lessonId)) state = 'reading';
  else state = 'unseen';

  const evidence: string[] = [];
  if (attempts > 0) {
    evidence.push(`クイズ ${attempts} 回・正答率 ${Math.round((accuracy ?? 0) * 100)}%`);
    evidence.push(`連続正解 ${streak} 回`);
    if (lastAt) evidence.push(`最終演習 ${lastAt.slice(0, 10)}`);
    if (due && state !== 'mastered') evidence.push(`復習予定 ${due.slice(0, 10)}`);
  } else if (state === 'reading') {
    evidence.push('図版を読了（クイズは未挑戦）');
  } else {
    evidence.push('まだ学習していない');
  }

  return { state, attempts, correct, accuracy, streak, lastAt, due, evidence };
}

export interface Recommendation {
  lessonId: string;
  reason: string;
}

/**
 * 弱点 → 復習期限 → 前提がそろった未読、の順に次の 1 冊を勧める。
 * `prerequisites` は「その教材の前提となる教材 id」を返す関数。
 */
export function recommendNext(
  lessonIds: string[],
  seen: ReadonlySet<string>,
  cards: Record<string, ReviewCard>,
  prerequisites: (lessonId: string) => string[],
): Recommendation | null {
  const weak = lessonIds
    .map((lessonId) => ({ lessonId, info: masteryFor(lessonId, seen, cards) }))
    .filter((item) => item.info.state === 'weak')
    .sort((a, b) => (a.info.due ?? '9999').localeCompare(b.info.due ?? '9999'));
  if (weak.length > 0) {
    const info = weak[0].info;
    return {
      lessonId: weak[0].lessonId,
      reason: `正答率 ${Math.round((info.accuracy ?? 0) * 100)}% で弱点になっています（${info.attempts} 回中 ${info.correct} 回正解）。`,
    };
  }

  const unseen = lessonIds.filter((lessonId) => !seen.has(lessonId));
  const ready = unseen.find((lessonId) =>
    prerequisites(lessonId).every((id) => seen.has(id) || masteryFor(id, seen, cards).state === 'mastered'),
  );
  if (ready) {
    const prereqs = prerequisites(ready);
    return {
      lessonId: ready,
      reason:
        prereqs.length > 0
          ? `前提の ${prereqs.length} 冊がそろっています。次はこの図版へ。`
          : 'まだ読んでいない図版のうち、最初の 1 冊です。',
    };
  }
  if (unseen.length > 0) {
    return { lessonId: unseen[0], reason: 'まだ読んでいない図版のうち、最初の 1 冊です。' };
  }
  return null;
}

export function todayLabel(): string {
  return today();
}
