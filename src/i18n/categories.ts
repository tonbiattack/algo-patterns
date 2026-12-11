import type { Difficulty } from '../engine/lesson'
import type { NCDifficulty } from '../data/neetcode'

export const CATEGORY_EN: Record<string, string> = {
  'array-string': 'Arrays & strings',
  'search-stack': 'Search & intervals',
  'graph-tree': 'Graphs & trees',
  'dp-backtracking': 'Search & DP',
  bit: 'Bitwise',
  math: 'Math & number theory',
}

export const DIFFICULTY_EN: Record<Difficulty, string> = {
  basic: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

export const NC_DIFFICULTY_EN: Record<NCDifficulty, string> = {
  Easy: 'Easy',
  Medium: 'Medium',
  Hard: 'Hard',
}

/** Category one-line descriptions in English (kept in sync with engine/lesson.ts). */
export const CATEGORY_DESC_EN: Record<
  'array-string' | 'search-stack' | 'graph-tree' | 'dp-backtracking' | 'bit' | 'math',
  string
> = {
  'array-string': 'Scanning order, with pointers, windows and prefix sums to narrow the state.',
  'search-stack': 'Discard candidates with monotonicity. Stacks, heaps and intervals live here.',
  'graph-tree': 'Walk structures while tracking visited, queue and parent.',
  'dp-backtracking': 'Draw the choice tree, then fold states into a table.',
  bit: 'Read integers as bit strings and handle sets with XOR and masks.',
  math: 'Integer division, primes and remainders, approached by repetition and tables.',
};

/** Category headings in English. */
export const CATEGORY_LABEL_EN: Record<
  'array-string' | 'search-stack' | 'graph-tree' | 'dp-backtracking' | 'bit' | 'math',
  string
> = {
  'array-string': 'Arrays & strings',
  'search-stack': 'Search & stacks',
  'graph-tree': 'Graphs & trees',
  'dp-backtracking': 'DP & backtracking',
  bit: 'Bits',
  math: 'Math',
};
