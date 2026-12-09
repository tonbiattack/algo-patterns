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
import { longestConsecutiveSequence } from './array-string/longest-consecutive-sequence';
import { stringEncodeDecode } from './array-string/string-encode-decode';
import { rotateImage } from './math/rotate-image';
import { setMatrixZeroes } from './math/set-matrix-zeroes';
import { bestTimeBuySellStock } from './array-string/best-time-buy-sell-stock';
import { containerWithMostWater } from './array-string/container-with-most-water';
import { containsDuplicate } from './array-string/contains-duplicate';
import { longestRepeatingCharReplacement } from './array-string/longest-repeating-char-replacement';
import { minimumWindowSubstring } from './array-string/minimum-window-substring';
import { threeSum } from './array-string/three-sum';
import { trappingRainWater } from './array-string/trapping-rain-water';
import { validAnagram } from './array-string/valid-anagram';
import { validSudoku } from './array-string/valid-sudoku';
import { addTwoNumbers } from './graph-tree/add-two-numbers';
import { balancedBinaryTree } from './graph-tree/balanced-binary-tree';
import { copyRandomPointer } from './graph-tree/copy-random-pointer';
import { findDuplicateNumber } from './graph-tree/find-duplicate-number';
import { invertBinaryTree } from './graph-tree/invert-binary-tree';
import { linkedListCycle } from './graph-tree/linked-list-cycle';
import { lruCache } from './graph-tree/lru-cache';
import { maxDepthBinaryTree } from './graph-tree/max-depth-binary-tree';
import { mergeKSortedLists } from './graph-tree/merge-k-sorted-lists';
import { mergeTwoSortedLists } from './graph-tree/merge-two-sorted-lists';
import { removeNthFromEnd } from './graph-tree/remove-nth-from-end';
import { reorderList } from './graph-tree/reorder-list';
import { reverseKGroup } from './graph-tree/reverse-k-group';
import { reverseLinkedList } from './graph-tree/reverse-linked-list';
import { carFleet } from './search-stack/car-fleet';
import { evaluateRpn } from './search-stack/evaluate-rpn';
import { findMinRotated } from './search-stack/find-min-rotated';
import { medianTwoSortedArrays } from './search-stack/median-two-sorted-arrays';
import { minStack } from './search-stack/min-stack';
import { search2dMatrix } from './search-stack/search-2d-matrix';
import { timeBasedKv } from './search-stack/time-based-kv';
import { combinationSumII } from './dp-backtracking/combination-sum-ii';
import { generateParentheses } from './dp-backtracking/generate-parentheses';
import { houseRobberII } from './dp-backtracking/house-robber-ii';
import { letterCombinationsPhone } from './dp-backtracking/letter-combinations-phone';
import { longestPalindromicSubstring } from './dp-backtracking/longest-palindromic-substring';
import { minCostClimbingStairs } from './dp-backtracking/min-cost-climbing-stairs';
import { palindromePartitioning } from './dp-backtracking/palindrome-partitioning';
import { palindromicSubstrings } from './dp-backtracking/palindromic-substrings';
import { subsetsII } from './dp-backtracking/subsets-ii';
import { wordSearch } from './dp-backtracking/word-search';
import { binaryTreeMaxPathSum } from './graph-tree/binary-tree-max-path-sum';
import { binaryTreeRightSideView } from './graph-tree/binary-tree-right-side-view';
import { cloneGraphLesson } from './graph-tree/clone-graph';
import { constructBinaryTreePreorderInorder } from './graph-tree/construct-binary-tree-preorder-inorder';
import { countGoodNodesInBinaryTree } from './graph-tree/count-good-nodes';
import { designAddSearchWords } from './graph-tree/design-add-search-words';
import { kthSmallestBst } from './graph-tree/kth-smallest-bst';
import { maxAreaOfIsland } from './graph-tree/max-area-of-island';
import { pacificAtlantic } from './graph-tree/pacific-atlantic';
import { sameTree } from './graph-tree/same-tree';
import { serializeDeserializeTree } from './graph-tree/serialize-deserialize-tree';
import { subtreeOfAnotherTree } from './graph-tree/subtree-of-another-tree';
import { surroundedRegions } from './graph-tree/surrounded-regions';
import { validateBinarySearchTree } from './graph-tree/validate-bst';
import { wordSearchII } from './graph-tree/word-search-ii';
import { designTwitter } from './search-stack/design-twitter';
import { kClosestPoints } from './search-stack/k-closest-points';
import { kthLargestInStream } from './search-stack/kth-largest-in-stream';
import { lastStoneWeightLg } from './search-stack/last-stone-weight-lg';
import { taskScheduler } from './search-stack/task-scheduler';
import { missingNumber } from './bit/missing-number';
import { numberOfOneBits } from './bit/number-of-1-bits';
import { reverseBits } from './bit/reverse-bits';
import { reverseInteger } from './bit/reverse-integer';
import { sumOfTwoIntegers } from './bit/sum-of-two-integers';
import { bestTimeToBuyAndSellStockWithCooldown } from './dp-backtracking/best-time-to-buy-and-sell-stock-with-cooldown';
import { coinChangeIi } from './dp-backtracking/coin-change-ii';
import { decodeWays } from './dp-backtracking/decode-ways';
import { distinctSubsequences } from './dp-backtracking/distinct-subsequences';
import { gasStation } from './dp-backtracking/gas-station';
import { handOfStraights } from './dp-backtracking/hand-of-straights';
import { interleavingString } from './dp-backtracking/interleaving-string';
import { jumpGameIi } from './dp-backtracking/jump-game-ii';
import { longestIncreasingPathInAMatrix } from './dp-backtracking/longest-increasing-path-in-a-matrix';
import { maximumProductSubarray } from './dp-backtracking/maximum-product-subarray';
import { mergeTripletsToFormTargetTriplet } from './dp-backtracking/merge-triplets-to-form-target-triplet';
import { partitionLabels } from './dp-backtracking/partition-labels';
import { regularExpressionMatching } from './dp-backtracking/regular-expression-matching';
import { validParenthesisString } from './dp-backtracking/valid-parenthesis-string';
import { alienDictionary } from './graph-tree/alien-dictionary';
import { reconstructItinerary } from './graph-tree/reconstruct-itinerary';
import { swimInRisingWater } from './graph-tree/swim-in-rising-water';
import { detectSquares } from './math/detect-squares';
import { happyNumber } from './math/happy-number';
import { multiplyStringsLesson } from './math/multiply-strings';
import { plusOne } from './math/plus-one';
import { spiralMatrix } from './math/spiral-matrix';
import { insertInterval } from './search-stack/insert-interval';
import { meetingRooms } from './search-stack/meeting-rooms';
import { minimumIntervalToIncludeEachQuery } from './search-stack/minimum-interval-to-include-each-query';
import { burstBalloons } from './dp-backtracking/burst-balloons';
import { targetSum } from './dp-backtracking/target-sum';
import { dailyTemperatures } from './search-stack/daily-temperatures';
import { bstLca } from './graph-tree/bst-lca';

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
  longestConsecutiveSequence,
  stringEncodeDecode,
  rotateImage,
  setMatrixZeroes,
  bestTimeBuySellStock,
  containerWithMostWater,
  containsDuplicate,
  longestRepeatingCharReplacement,
  minimumWindowSubstring,
  threeSum,
  trappingRainWater,
  validAnagram,
  validSudoku,
  addTwoNumbers,
  balancedBinaryTree,
  copyRandomPointer,
  findDuplicateNumber,
  invertBinaryTree,
  linkedListCycle,
  lruCache,
  maxDepthBinaryTree,
  mergeKSortedLists,
  mergeTwoSortedLists,
  removeNthFromEnd,
  reorderList,
  reverseKGroup,
  reverseLinkedList,
  carFleet,
  evaluateRpn,
  findMinRotated,
  medianTwoSortedArrays,
  minStack,
  search2dMatrix,
  timeBasedKv,
  combinationSumII,
  generateParentheses,
  houseRobberII,
  letterCombinationsPhone,
  longestPalindromicSubstring,
  minCostClimbingStairs,
  palindromePartitioning,
  palindromicSubstrings,
  subsetsII,
  wordSearch,
  binaryTreeMaxPathSum,
  binaryTreeRightSideView,
  cloneGraphLesson,
  constructBinaryTreePreorderInorder,
  countGoodNodesInBinaryTree,
  designAddSearchWords,
  kthSmallestBst,
  maxAreaOfIsland,
  pacificAtlantic,
  sameTree,
  serializeDeserializeTree,
  subtreeOfAnotherTree,
  surroundedRegions,
  validateBinarySearchTree,
  wordSearchII,
  designTwitter,
  kClosestPoints,
  kthLargestInStream,
  lastStoneWeightLg,
  taskScheduler,
  missingNumber,
  numberOfOneBits,
  reverseBits,
  reverseInteger,
  sumOfTwoIntegers,
  bestTimeToBuyAndSellStockWithCooldown,
  coinChangeIi,
  decodeWays,
  distinctSubsequences,
  gasStation,
  handOfStraights,
  interleavingString,
  jumpGameIi,
  longestIncreasingPathInAMatrix,
  maximumProductSubarray,
  mergeTripletsToFormTargetTriplet,
  partitionLabels,
  regularExpressionMatching,
  validParenthesisString,
  alienDictionary,
  reconstructItinerary,
  swimInRisingWater,
  detectSquares,
  happyNumber,
  multiplyStringsLesson,
  plusOne,
  spiralMatrix,
  insertInterval,
  meetingRooms,
  minimumIntervalToIncludeEachQuery,
  burstBalloons,
  targetSum,
  dailyTemperatures,
  bstLca,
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
