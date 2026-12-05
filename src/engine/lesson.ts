import type { Trace } from './types';

export type Lang = 'ts' | 'python' | 'go';

export type Difficulty = 'basic' | 'intermediate' | 'advanced';

export type CategoryId =
  | 'array-string'
  | 'search-stack'
  | 'graph-tree'
  | 'dp-backtracking'
  | 'bit'
  | 'math';

export interface TestCase {
  label: string;
  input: string;
  /** Trace.output と完全一致することをテストする期待値 */
  expect: string;
}

export interface Lesson {
  /** URL に使う安定した slug */
  id: string;
  /** 図鑑番号。既存教材の番号は変えない。 */
  plate: number;
  title: string;
  /** 解法パターン名（例: Hash Map） */
  pattern: string;
  category: CategoryId;
  difficulty: Difficulty;
  /** 一覧に出す 1〜2 文の要約 */
  summary: string;
  tags: string[];
  problem: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string[];
  /** この解法が使える条件 */
  applicability: string[];
  /** 使えない条件・反例 */
  counterexamples: string[];
  /** なぜ成り立つのか */
  insight: string;
  pitfalls: string[];
  complexity: { time: string; space: string; note?: string };
  bruteForce?: { name: string; time: string; space: string; description: string };
  defaultInput: string;
  presets: { label: string; input: string }[];
  code: Record<Lang, string>;
  /** 入力文字列から決定的なトレースを作る。 */
  run: (raw: string) => Trace;
  cases: TestCase[];
  related?: string[];
}

export interface Category {
  id: CategoryId;
  label: string;
  latin: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'array-string',
    label: '配列・文字列',
    latin: 'Array & String',
    description: '走査の順番と、ポインタ・窓・累積和で状態を絞り込む型。',
  },
  {
    id: 'search-stack',
    label: '探索・区間',
    latin: 'Search & Intervals',
    description: '単調性を利用して候補を捨てる型。スタック・ヒープ・区間もここに。',
  },
  {
    id: 'graph-tree',
    label: 'グラフ・木',
    latin: 'Graph & Tree',
    description: '訪問済み・待ち行列・親を管理しながら構造をたどる型。',
  },
  {
    id: 'dp-backtracking',
    label: '全探索・DP',
    latin: 'Search & DP',
    description: '選択の木を描き、状態を表に畳む型。',
  },
  {
    id: 'bit',
    label: 'ビット演算',
    latin: 'Bit Manipulation',
    description: '整数をビット列として読み、XOR とマスクで集合を扱う型。',
  },
  {
    id: 'math',
    label: '数学・数論',
    latin: 'Number Theory',
    description: '整数の割り算・素数・余りの世界を、反復と表で扱う型。',
  },
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((category) => [category.id, category]));

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basic: '初級',
  intermediate: '中級',
  advanced: '応用',
};

export const DIFFICULTY_ORDER: Difficulty[] = ['basic', 'intermediate', 'advanced'];

export const LANG_LABEL: Record<Lang, string> = {
  ts: 'TypeScript',
  python: 'Python',
  go: 'Go',
};

/** 教材は図鑑番号順に並べる。 */
export function sortLessons(lessons: Lesson[]): Lesson[] {
  return [...lessons].sort((a, b) => a.plate - b.plate);
}
