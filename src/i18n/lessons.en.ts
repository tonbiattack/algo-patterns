import { EN_LESSONS } from './en'

/**
 * 代表教材の英語タイトル・要約（#48）。
 *
 * 教材 ID は変えずに表示だけを差し替える。ここに無い教材は日本語のまま表示し、
 * 画面に「翻訳予定」と出る。残り 190 教材の進め方は docs/i18n-plan.md を参照。
 */
export type LessonTranslation = {
  title: string
  summary: string
  pattern?: string
  problem?: string
  inputSpec?: string
  outputSpec?: string
  constraints?: string[]
  applicability?: string[]
  counterexamples?: string[]
  insight?: string
  pitfalls?: string[]
  tags?: string[]
  presets?: string[]
  cases?: string[]
  complexityNote?: string
  bruteForce?: string
  bruteForceName?: string
  /** 日本語のステップ説明 → 英語。キーは教材の note と完全一致させる。 */
  steps?: Record<string, string>
  /** 日本語の補足 → 英語。 */
  details?: Record<string, string>
}

const PARTIAL_EN: Record<string, LessonTranslation> = {
  'two-sum': {
    title: 'Two Sum in one pass',
    summary:
      'Store each number and its index in a Map. When the complement (target - current) is already in the map, you have the pair. O(n) time and O(n) space.',
  },
  'two-sum-sorted': {
    title: 'Two Sum on a sorted array',
    summary:
      'Move two pointers inward from both ends. If the sum is too small move the left pointer, if too large move the right one. O(n) time and O(1) extra space.',
  },
  'binary-search-bound': {
    title: 'Find a target in a sorted array',
    summary:
      'Halve the search range each step using lo and hi. The off-by-one details come from deciding whether the range is closed or half-open.',
  },
  'sliding-window-max': {
    title: 'Maximum of every window',
    summary:
      'Keep candidate indices in a monotonic deque. Values leave the back when a larger one arrives, so the front is always the current maximum. O(n).',
  },
  knapsack: {
    title: '0/1 knapsack',
    summary:
      'For each item, update capacities from high to low. Iterating downward keeps each item used at most once, so the table never counts it twice.',
  },
  dijkstra: {
    title: "Dijkstra's shortest paths",
    summary:
      'Always settle the closest unsettled node, then relax its edges. With non-negative weights this greedy choice is safe; negative edges break it.',
  },
  'lru-cache': {
    title: 'LRU cache',
    summary:
      'Combine a Map with a doubly linked list: the map finds nodes in O(1), the list keeps the most recently used end. Both get and put stay O(1).',
  },
  'n-queens': {
    title: 'N-Queens with backtracking',
    summary:
      'Place one queen per row and track used columns and diagonals in sets. Undo the choice when a row has no safe column, and count the complete boards.',
  },
}

/** 完全な英語訳（監査対象）。部分訳の上に重ねる。 */
export const LESSON_EN: Record<string, LessonTranslation> = { ...PARTIAL_EN, ...EN_LESSONS }

export function lessonTranslation(id: string): LessonTranslation | undefined {
  return LESSON_EN[id]
}

