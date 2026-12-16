import { COMPLEXITY_QUIZ, COMPLEXITY_KIND_LABEL, COMPLEXITY_LABEL, type ComplexityCase, type ComplexityKind } from './complexity-quiz';
import { localizeComplexityQuestion, localizeSelectItem } from '../i18n/quiz/localize';
import { QUIZ } from './quiz';
import { createRandom, shuffle } from './random-quiz';

/**
 * クイズゲーム「アルゴリズム・ラッシュ」のルールと保存。
 *
 * 調整値はここに集める（桜井流の【パラメーターは外に出す】）。
 * 難易度・テンポ・ご褒美はこの定数だけで変えられるようにしておく。
 */
export const GAME_STORAGE_KEY = 'algo-patterns:quiz:game:v1';

export const GAME_RULES = {
  /** 失敗できる回数。0 で終了。 */
  lives: 3,
  /** 1 問目の制限時間（ミリ秒）。 */
  baseTimeMs: 15_000,
  /** 正解を重ねてもこれ以上は短くしない。 */
  minTimeMs: 6_000,
  /** 正解 N 回ごとに短くする量。 */
  timeStepMs: 1_000,
  /** 制限時間を 1 段下げるのに必要な正解数。 */
  correctPerStep: 2,
  /** 正解 1 回の基本点。 */
  basePoints: 100,
  /** 速く答えたときの最大ボーナス。 */
  maxSpeedBonus: 100,
  /** コンボ 1 つあたりの倍率の伸び。 */
  comboStep: 0.25,
  /** 倍率の上限。 */
  maxMultiplier: 4,
} as const;

/** スコアから称号の段階（0〜4）を返す。 */
export const GAME_RANK_THRESHOLDS = [0, 1_500, 3_500, 6_500, 10_000] as const;

export interface GameQuestion {
  id: string;
  /** 出題の種類を示す見出し。 */
  meta: string;
  prompt: string;
  /** 判断の手がかり（解法選択クイズの clue）。 */
  clues?: string[];
  /** 計算量クイズのコード。 */
  code?: string;
  options: string[];
  /** 正解として扱う選択肢の index（複数可）。 */
  answers: number[];
  explanation: string;
  alternative?: string;
  lessonId?: string;
}

const COMPLEXITY_KIND_EN: Record<ComplexityKind, string> = {
  time: 'Time complexity',
  space: 'Space complexity',
};

const COMPLEXITY_CASE_EN: Record<ComplexityCase, string> = {
  worst: 'worst case',
  average: 'average case',
  amortized: 'amortized',
  best: 'best case',
};

/**
 * 出題の母集団。解法選択クイズ 15 問と計算量クイズ 26 問を混ぜる。
 * 言語を切り替えたときは同じ id のまま、文言だけ差し替わる。
 */
export function buildGameQuestions(en: boolean): GameQuestion[] {
  const selection: GameQuestion[] = QUIZ.map((raw) => {
    const item = en ? localizeSelectItem(raw) : raw;
    const answers = Array.from(new Set([item.answer, ...(item.alsoValid ?? [])]));
    return {
      id: `selection:${item.id}`,
      meta: en ? 'Pattern choice' : '解法選択',
      prompt: item.prompt,
      clues: item.clues,
      options: item.options,
      answers,
      explanation: item.explanation,
      alternative: item.alternative,
      lessonId: item.lessonId,
    };
  });

  const complexity: GameQuestion[] = COMPLEXITY_QUIZ.map((raw) => {
    const item = en ? localizeComplexityQuestion(raw) : raw;
    const kind = en ? COMPLEXITY_KIND_EN[item.kind] : COMPLEXITY_KIND_LABEL[item.kind];
    const label = en ? COMPLEXITY_CASE_EN[item.caseType] : COMPLEXITY_LABEL[item.caseType];
    return {
      id: `complexity:${item.id}`,
      meta: en ? `${kind}, ${label}` : `${kind}・${label}`,
      prompt: item.premise,
      code: item.code,
      options: item.choices,
      answers: [item.answer],
      explanation: item.explanation,
      lessonId: item.lessonId,
    };
  });

  return [...selection, ...complexity];
}

/**
 * 正解時の倍率。コンボ数（その回答を含む連続正解数）から決まる。
 * コンボ 1 で 1.00、2 で 1.25、… 上限 4.00。
 */
export function multiplierFor(combo: number): number {
  if (combo <= 1) return 1;
  return Math.min(GAME_RULES.maxMultiplier, 1 + (combo - 1) * GAME_RULES.comboStep);
}

/** 正解のときの獲得点。速いほどスピードボーナスが乗り、コンボ倍率がかかる。 */
export function scoreForAnswer(
  correct: boolean,
  remainingMs: number,
  timeLimitMs: number,
  comboAfter: number,
): number {
  if (!correct) return 0;
  const ratio = timeLimitMs > 0 ? Math.max(0, Math.min(1, remainingMs / timeLimitMs)) : 0;
  const speedBonus = Math.round(GAME_RULES.maxSpeedBonus * ratio);
  return Math.round((GAME_RULES.basePoints + speedBonus) * multiplierFor(comboAfter));
}

/** 正解数から次の問題の制限時間を決める。正解を重ねるほど短くなる。 */
export function timeLimitFor(correctCount: number): number {
  const steps = Math.max(0, Math.floor(correctCount / GAME_RULES.correctPerStep));
  return Math.max(GAME_RULES.minTimeMs, GAME_RULES.baseTimeMs - steps * GAME_RULES.timeStepMs);
}

/** スコアから称号の段階（0〜4）を返す。 */
export function rankForScore(score: number): number {
  let rank = 0;
  for (let i = 0; i < GAME_RANK_THRESHOLDS.length; i += 1) {
    if (score >= GAME_RANK_THRESHOLDS[i]) rank = i;
  }
  return rank;
}

/**
 * 1 回の挑戦のデッキを作る。seed を渡すと同じ順序になる。
 * 一巡したあとも続けられるよう 2 巡ぶん並べておく。
 */
export function buildGameDeck(questions: readonly GameQuestion[], seed?: number): GameQuestion[] {
  if (questions.length === 0) return [];
  const random = seed === undefined ? Math.random : createRandom(seed);
  return [...shuffle(questions, random), ...shuffle(questions, random)];
}

export interface GameStore {
  version: 1;
  highScore: number;
  bestCombo: number;
  plays: number;
}

export function emptyGameStore(): GameStore {
  return { version: 1, highScore: 0, bestCombo: 0, plays: 0 };
}

function positiveNumber(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return 0;
  return Math.floor(value);
}

export function parseGameStore(raw: string | null | undefined): GameStore {
  if (!raw) return emptyGameStore();
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return emptyGameStore();
  }
  if (!value || typeof value !== 'object') return emptyGameStore();
  const record = value as Partial<GameStore>;
  return {
    version: 1,
    highScore: positiveNumber(record.highScore),
    bestCombo: positiveNumber(record.bestCombo),
    plays: positiveNumber(record.plays),
  };
}

export function loadGameStore(storage: Pick<Storage, 'getItem'>): GameStore {
  try {
    return parseGameStore(storage.getItem(GAME_STORAGE_KEY));
  } catch {
    return emptyGameStore();
  }
}

export function saveGameStore(storage: Pick<Storage, 'setItem'>, store: GameStore): void {
  storage.setItem(GAME_STORAGE_KEY, JSON.stringify(store));
}

export function recordGameResult(
  store: GameStore,
  result: { score: number; bestCombo: number },
): GameStore {
  return {
    version: 1,
    highScore: Math.max(store.highScore, Math.max(0, Math.floor(result.score))),
    bestCombo: Math.max(store.bestCombo, Math.max(0, Math.floor(result.bestCombo))),
    plays: store.plays + 1,
  };
}
