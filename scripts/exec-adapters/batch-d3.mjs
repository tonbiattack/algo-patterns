/**
 * 配列・文字列・数値・行列を引数に取る教材のアダプタ（第 3 弾）。
 */
const nums = (raw) =>
  raw.trim() === '' || raw.trim() === '-'
    ? []
    : raw
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
const num = (raw) => Number(raw.trim());
const lines = (raw) => raw.split('\n').map((line) => line.trim());
const split = (raw) => raw.split('|').map((part) => part.trim());
const bool = (output) => output.trim() === 'true';
const text = (output) => output.trim();

/** 改行または `/` 区切りの行列を行ごとの配列にする。 */
const rows = (raw) =>
  raw
    .split(/[\/\n]/)
    .map((line) => line.trim())
    .filter(Boolean);
const numberGrid = (raw) => rows(raw).map((line) => nums(line));
const charGrid = (raw) => rows(raw).map((line) => line.replace(/[\s,]/g, '').split(''));
const coordinateGrid = (raw) =>
  rows(raw).map((line) =>
    line
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(Number),
  );

/** `(0,1) (1,0)` の座標並び。 */
const coordinates = (output) =>
  (output.match(/\(\s*-?\d+\s*,\s*-?\d+\s*\)/g) ?? []).map((token) =>
    token
      .slice(1, -1)
      .split(',')
      .map((value) => Number(value.trim())),
  );

/** `1-3, 6-9` の区間並び。 */
const intervals = (raw) =>
  raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.split('-').map((value) => Number(value.trim())));

/** `[1,5],[6,9]` の区間表記。 */
const bracketIntervals = (output) =>
  (output.match(/\[[^\]]+\]/g) ?? []).map((token) => JSON.parse(token));

const sortPairs = (list) =>
  [...list].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

export default {
  'coordinate-compression': {
    fn: 'coordinateCompress',
    args: (raw) => [nums(raw)],
    expect: (output) => nums(output),
  },
  'difference-array': {
    fn: 'differenceArray',
    args: (raw) => {
      const [base, updates] = split(raw);
      const parsed =
        updates === '-'
          ? []
          : updates
              .split(',')
              .map((part) => part.trim())
              .filter(Boolean)
              .map((part) => {
                const [range, delta] = part.split(':');
                const [l, r] = range.split('-').map(Number);
                return [l, r, Number(delta)];
              });
      return [nums(base), parsed];
    },
    expect: (output) => nums(output),
  },
  catalan: { fn: 'catalan', args: (raw) => [num(raw)], expect: (o) => Number(o) },
  'matrix-power-fib': { fn: 'fib', args: (raw) => [num(raw)], expect: (o) => Number(o) },
  'unique-paths': {
    fn: 'uniquePaths',
    args: (raw) => nums(raw),
    expect: (output) => Number(output),
  },
  'minimum-path-sum': {
    fn: 'minPathSum',
    args: (raw) => [numberGrid(raw)],
    expect: (output) => Number(output),
  },
  'partition-equal-subset': {
    fn: 'canPartition',
    args: (raw) => [nums(raw)],
    expect: bool,
  },
  'longest-palindromic-subsequence': {
    fn: 'longestPalindromeSubseq',
    args: (raw) => [raw.trim()],
    expect: (output) => Number(output),
  },
  'longest-consecutive-sequence': {
    fn: 'longestConsecutive',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'longest-repeating-character-replacement': {
    fn: 'characterReplacement',
    args: (raw) => {
      const [s, k] = split(raw);
      return [s, num(k)];
    },
    expect: (output) => Number(output),
  },
  'minimum-window-substring': {
    fn: 'minWindow',
    args: (raw) => split(raw),
    expect: text,
  },
  'search-a-2d-matrix': {
    fn: 'searchMatrix',
    args: (raw) => {
      const [matrix, target] = split(raw);
      const grid = matrix.split(';').map((row) => nums(row));
      return [grid, num(target)];
    },
    expect: bool,
  },
  'find-minimum-in-rotated-sorted-array': {
    fn: 'findMin',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'median-of-two-sorted-arrays': {
    fn: 'findMedianSortedArrays',
    args: (raw) => split(raw).map(nums),
    expect: (output) => Number(output),
  },
  'find-the-duplicate-number': {
    fn: 'findDuplicate',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'last-stone-weight': {
    fn: 'lastStoneWeight',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'task-scheduler': {
    fn: 'leastInterval',
    args: (raw) => {
      const [tasks, n] = split(raw);
      return [
        tasks
          .split(',')
          .map((task) => task.trim())
          .filter(Boolean),
        num(n),
      ];
    },
    expect: (output) => Number(output),
  },
  'max-area-of-island': {
    fn: 'maxAreaOfIsland',
    args: (raw) => [charGrid(raw).map((row) => row.map(Number))],
    expect: (output) => Number(output),
  },
  'pacific-atlantic-water-flow': {
    fn: 'pacificAtlantic',
    args: (raw) => [coordinateGrid(raw)],
    expect: (output) => sortPairs(coordinates(output)),
    normalize: sortPairs,
  },
  'swim-in-rising-water': {
    fn: 'swimInWater',
    args: (raw) => [coordinateGrid(raw)],
    expect: (output) => Number(output),
  },
  'rotate-image': {
    fn: 'rotate',
    args: (raw) => [coordinateGrid(raw)],
    expect: (output) => numberGrid(output),
  },
  'spiral-matrix': {
    fn: 'spiralOrder',
    args: (raw) => [coordinateGrid(raw)],
    expect: (output) => nums(output),
  },
  'happy-number': { fn: 'isHappy', args: (raw) => [num(raw)], expect: bool },
  'plus-one': {
    fn: 'plusOne',
    args: (raw) => [nums(raw)],
    expect: (output) => nums(output),
  },
  'multiply-strings': {
    fn: 'multiply',
    args: (raw) => raw.split(',').map((part) => part.trim()),
    expect: text,
  },
  'best-time-to-buy-and-sell-stock-with-cooldown': {
    fn: 'maxProfit',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'longest-increasing-path-in-a-matrix': {
    fn: 'longestIncreasingPath',
    args: (raw) => [coordinateGrid(raw)],
    expect: (output) => Number(output),
  },
  'regular-expression-matching': {
    fn: 'isMatch',
    args: (raw) => {
      const [s, p] = raw.split('\n').map((line) => line.trim());
      return [s ?? '', p ?? ''];
    },
    expect: bool,
  },
  'number-of-1-bits': {
    fn: 'hammingWeight',
    args: (raw) => [num(raw)],
    expect: (output) => Number(output),
  },
  'reverse-bits': {
    fn: 'reverseBits',
    args: (raw) => [num(raw)],
    expect: (output) => Number(output),
  },
  'missing-number': {
    fn: 'missingNumber',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'sum-of-two-integers': {
    fn: 'getSum',
    args: (raw) => nums(raw),
    expect: (output) => Number(output),
  },
  'reverse-integer': {
    fn: 'reverse',
    args: (raw) => [num(raw)],
    expect: (output) => Number(output),
  },
  'house-robber-ii': {
    fn: 'rob',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'min-cost-climbing-stairs': {
    fn: 'minCostClimbingStairs',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'longest-palindromic-substring': {
    fn: 'longestPalindrome',
    args: (raw) => [raw.trim()],
    expect: text,
  },
  'palindromic-substrings': {
    fn: 'countSubstrings',
    args: (raw) => [raw.trim()],
    expect: (output) => Number(output),
  },
  'maximum-product-subarray': {
    fn: 'maxProduct',
    args: (raw) => [nums(raw)],
    expect: (output) => Number(output),
  },
  'insert-interval': {
    fn: 'insert',
    args: (raw) => {
      const [existing, added] = lines(raw);
      return [intervals(existing), intervals(added)[0]];
    },
    expect: bracketIntervals,
  },
  'meeting-rooms': {
    fn: 'canAttendMeetings',
    args: (raw) => [intervals(raw)],
    expect: bool,
  },
  'minimum-interval-to-include-each-query': {
    fn: 'minInterval',
    args: (raw) => {
      const [list, queries] = lines(raw);
      return [intervals(list), nums(queries)];
    },
    expect: (output) => nums(output),
  },
  'hand-of-straights': {
    fn: 'isNStraightHand',
    args: (raw) => {
      const [hand, size] = lines(raw);
      return [nums(hand), num(size)];
    },
    expect: bool,
  },
  'merge-triplets-to-form-target-triplet': {
    fn: 'mergeTriplets',
    args: (raw) => {
      const [triplets, target] = lines(raw);
      return [triplets.split(';').map((part) => nums(part)), nums(target)];
    },
    expect: bool,
  },
  'partition-labels': {
    fn: 'partitionLabels',
    args: (raw) => [raw.trim()],
    expect: (output) => nums(output),
  },
  'valid-parenthesis-string': {
    fn: 'checkValidString',
    args: (raw) => [raw.trim()],
    expect: bool,
  },
};

