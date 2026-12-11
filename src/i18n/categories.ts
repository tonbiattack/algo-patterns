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
