import { sortLessons, type Lesson } from '../engine/lesson';
import { binarySearchBound } from './search-stack/binary-search-bound';
import { binarySearchAnswer } from './search-stack/binary-search-answer';
import { intervalScheduling } from './search-stack/interval-scheduling';
import { largestRectangle } from './search-stack/largest-rectangle';
import { medianStream } from './search-stack/median-stream';
import { mergeIntervals } from './search-stack/merge-intervals';
import { nextGreater } from './search-stack/next-greater';
import { searchRotated } from './search-stack/search-rotated';
import { topKFrequent } from './search-stack/top-k-frequent';
import { validParentheses } from './search-stack/valid-parentheses';
import { longestUniqueSubstring } from './array-string/longest-unique-substring';
import { maxSumFixedWindow } from './array-string/max-sum-fixed-window';
import { mostFrequentNumber } from './array-string/most-frequent-number';
import { palindromeCheck } from './array-string/palindrome-check';
import { rangeSumQuery } from './array-string/range-sum-query';
import { subarraySumK } from './array-string/subarray-sum-k';
import { productExceptSelf } from './array-string/product-except-self';
import { twoSum } from './array-string/two-sum';
import { twoSumSorted } from './array-string/two-sum-sorted';
import { countingBits } from './bit/counting-bits';
import { bitmaskSubsets } from './bit/bitmask-subsets';
import { singleNumber } from './bit/single-number';
import { connectedComponents } from './graph-tree/connected-components';
import { dijkstraLesson } from './graph-tree/dijkstra';
import { shortestPathBfs } from './graph-tree/shortest-path-bfs';
import { topologicalSort } from './graph-tree/topological-sort';
import { treeDfs } from './graph-tree/tree-dfs';
import { treeLevelOrder } from './graph-tree/tree-level-order';
import { triePrefix } from './graph-tree/trie-prefix';
import { unionFind } from './graph-tree/union-find';
import { climbStairs } from './dp-backtracking/climb-stairs';
import { coinChange } from './dp-backtracking/coin-change';
import { combinationSum } from './dp-backtracking/combination-sum';
import { combinations } from './dp-backtracking/combinations';
import { houseRobber } from './dp-backtracking/house-robber';
import { knapsack } from './dp-backtracking/knapsack';
import { lcs } from './dp-backtracking/lcs';
import { lis } from './dp-backtracking/lis';
import { permutations } from './dp-backtracking/permutations';
import { subsets } from './dp-backtracking/subsets';

/** 図鑑に載せる教材。plate の順に並べる。 */
export const LESSONS: Lesson[] = sortLessons([
  twoSum,
  mostFrequentNumber,
  twoSumSorted,
  palindromeCheck,
  maxSumFixedWindow,
  longestUniqueSubstring,
  rangeSumQuery,
  subarraySumK,
  binarySearchBound,
  searchRotated,
  binarySearchAnswer,
  nextGreater,
  largestRectangle,
  topKFrequent,
  medianStream,
  mergeIntervals,
  intervalScheduling,
  connectedComponents,
  shortestPathBfs,
  topologicalSort,
  unionFind,
  treeDfs,
  treeLevelOrder,
  triePrefix,
  subsets,
  permutations,
  combinations,
  combinationSum,
  climbStairs,
  knapsack,
  lcs,
  lis,
  singleNumber,
  bitmaskSubsets,
  productExceptSelf,
  validParentheses,
  dijkstraLesson,
  coinChange,
  houseRobber,
  countingBits,
]);

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((lesson) => [lesson.id, lesson]),
);

export function getLesson(id: string | undefined): Lesson | undefined {
  return id ? LESSON_BY_ID[id] : undefined;
}

/** ホームで最初に見せる教材。未収録の id は黙って落とす。 */
export const FEATURED_IDS = ['two-sum', 'binary-search-bound', 'merge-intervals', 'topological-sort'];

export const FEATURED: Lesson[] = FEATURED_IDS.map((id) => LESSON_BY_ID[id]).filter(
  (lesson): lesson is Lesson => Boolean(lesson),
);
