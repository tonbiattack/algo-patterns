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

import { anagramWindowLesson } from './array-string/anagram-window';
import { coordinateCompression } from './array-string/coordinate-compression';
import { differenceArray } from './array-string/difference-array';
import { groupAnagramsLesson } from './array-string/group-anagrams';
import { kadane } from './array-string/kadane';
import { kmpSearch } from './array-string/kmp-search';
import { majorityElementLesson } from './array-string/majority-element';
import { mergeSortedArraysLesson } from './array-string/merge-sorted-arrays';
import { nextPermutationLesson } from './array-string/next-permutation';
import { prefixSum2dLesson } from './array-string/prefix-sum-2d';
import { removeDuplicatesLesson } from './array-string/remove-duplicates';
import { rollingHash } from './array-string/rolling-hash';
import { rotateArrayLesson } from './array-string/rotate-array';
import { zAlgorithm } from './array-string/z-algorithm';
import { fenwickTree } from './search-stack/fenwick-tree';
import { quickselectKth } from './search-stack/quickselect-kth';
import { segmentTree } from './search-stack/segment-tree';
import { slidingWindowMax } from './search-stack/sliding-window-max';
import { sparseTableLesson } from './search-stack/sparse-table';
import { ternarySearchLesson } from './search-stack/ternary-search';
import { articulationPointsLesson } from './graph-tree/articulation-points';
import { bellmanFord } from './graph-tree/bellman-ford';
import { bipartiteCheckLesson } from './graph-tree/bipartite-check';
import { bridgesLesson } from './graph-tree/bridges';
import { dagLongestPath } from './graph-tree/dag-longest-path';
import { directedCycleDetect } from './graph-tree/directed-cycle-detect';
import { eulerTour } from './graph-tree/euler-tour';
import { floydWarshall } from './graph-tree/floyd-warshall';
import { gridIslands } from './graph-tree/grid-islands';
import { intervalCover } from './graph-tree/interval-cover';
import { iterativeDfs } from './graph-tree/iterative-dfs';
import { kruskal } from './graph-tree/kruskal';
import { lcaLesson } from './graph-tree/lca';
import { multiSourceBfs } from './graph-tree/multi-source-bfs';
import { prim } from './graph-tree/prim';
import { sweepLine } from './graph-tree/sweep-line';
import { tarjanSccLesson } from './graph-tree/tarjan-scc';
import { treeDiameter } from './graph-tree/tree-diameter';
import { wordLadder } from './graph-tree/word-ladder';
import { zeroOneBfs } from './graph-tree/zero-one-bfs';
import { bitmaskDpTsp } from './dp-backtracking/bitmask-dp-tsp';
import { digitDp } from './dp-backtracking/digit-dp';
import { editDistance } from './dp-backtracking/edit-distance';
import { intervalDp } from './dp-backtracking/interval-dp';
import { jumpGame } from './dp-backtracking/jump-game';
import { longestPalindromicSubsequence } from './dp-backtracking/longest-palindromic-subsequence';
import { meetInTheMiddle } from './dp-backtracking/meet-in-the-middle';
import { minimumPathSum } from './dp-backtracking/minimum-path-sum';
import { nQueens } from './dp-backtracking/n-queens';
import { partitionEqualSubset } from './dp-backtracking/partition-equal-subset';
import { treeDpMis } from './dp-backtracking/tree-dp-mis';
import { uniquePaths } from './dp-backtracking/unique-paths';
import { wordBreak } from './dp-backtracking/word-break';
import { catalan } from './math/catalan';
import { extendedGcd } from './math/extended-gcd';
import { fastPower } from './math/fast-power';
import { gcdEuclid } from './math/gcd-euclid';
import { matrixPowerFib } from './math/matrix-power-fib';
import { ncrMod } from './math/ncr-mod';
import { sievePrimes } from './math/sieve-primes';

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
  anagramWindowLesson,
  coordinateCompression,
  differenceArray,
  groupAnagramsLesson,
  kadane,
  kmpSearch,
  majorityElementLesson,
  mergeSortedArraysLesson,
  nextPermutationLesson,
  prefixSum2dLesson,
  removeDuplicatesLesson,
  rollingHash,
  rotateArrayLesson,
  zAlgorithm,
  fenwickTree,
  quickselectKth,
  segmentTree,
  slidingWindowMax,
  sparseTableLesson,
  ternarySearchLesson,
  articulationPointsLesson,
  bellmanFord,
  bipartiteCheckLesson,
  bridgesLesson,
  dagLongestPath,
  directedCycleDetect,
  eulerTour,
  floydWarshall,
  gridIslands,
  intervalCover,
  iterativeDfs,
  kruskal,
  lcaLesson,
  multiSourceBfs,
  prim,
  sweepLine,
  tarjanSccLesson,
  treeDiameter,
  wordLadder,
  zeroOneBfs,
  bitmaskDpTsp,
  digitDp,
  editDistance,
  intervalDp,
  jumpGame,
  longestPalindromicSubsequence,
  meetInTheMiddle,
  minimumPathSum,
  nQueens,
  partitionEqualSubset,
  treeDpMis,
  uniquePaths,
  wordBreak,
  catalan,
  extendedGcd,
  fastPower,
  gcdEuclid,
  matrixPowerFib,
  ncrMod,
  sievePrimes,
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
