/**
 * 配列・文字列・数値だけを引数に取る教材のアダプタ（第 1 弾）。
 * 各エントリは「入力文字列 → 3 言語の関数に渡す引数」と「トレース出力 → 比較用の値」を定義する。
 */
const nums = (raw) =>
  raw.trim() === '' || raw.trim() === '-'
    ? []
    : raw
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
const words = (raw) =>
  raw
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);
const num = (raw) => Number(raw.trim());
const split = (raw) => raw.split('|').map((part) => part.trim());
const json = (output) => JSON.parse(output);
const bool = (output) => output.trim() === 'true';
const numberList = (output) => nums(output);

export default {
  kadane: { fn: 'maxSubArray', args: (raw) => [nums(raw)], expect: (o) => Number(o) },
  'kmp-search': { fn: 'kmpSearch', args: (raw) => split(raw), expect: (o) => Number(o) },
  'z-algorithm': { fn: 'zAlgorithm', args: (raw) => [raw.trim()], expect: numberList },
  'rolling-hash': { fn: 'rollingHashSearch', args: (raw) => split(raw), expect: (o) => Number(o) },
  'sliding-window-max': {
    fn: 'slidingWindowMax',
    args: (raw) => {
      const [list, k] = split(raw);
      return [nums(list), num(k)];
    },
    // トレースの出力は空き窓を null で表すため、ケースごとの期待値を直接持つ。
    cases: [
      { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expect: [3, 3, 5, 5, 6, 7] },
      { args: [[1], 1], expect: [1] },
      { args: [[4, 2], 2], expect: [4] },
      { args: [[2, 1, 5, 1, 3], 2], expect: [2, 5, 5, 3] },
    ],
    expect: numberList,
  },
  'quickselect-kth': {
    fn: 'quickselectKth',
    args: (raw) => {
      const [list, k] = split(raw);
      return [nums(list), num(k)];
    },
    expect: (o) => Number(o),
  },
  'ternary-search': { fn: 'ternarySearchPeak', args: (raw) => [nums(raw)], expect: (o) => Number(o) },
  'anagram-window': { fn: 'anagramWindow', args: (raw) => split(raw), expect: (o) => Number(o) },
  'group-anagrams': { fn: 'groupAnagrams', args: (raw) => [words(raw)], expect: json },
  'merge-sorted-arrays': {
    fn: 'mergeSortedArrays',
    args: (raw) => split(raw).map(nums),
    expect: json,
  },
  'remove-duplicates': { fn: 'removeDuplicates', args: (raw) => [nums(raw)], expect: json },
  'rotate-array': {
    fn: 'rotateArray',
    args: (raw) => {
      const [list, k] = split(raw);
      return [nums(list), num(k)];
    },
    expect: json,
  },
  'next-permutation': { fn: 'nextPermutation', args: (raw) => [nums(raw)], expect: json },
  'majority-element': { fn: 'majorityElement', args: (raw) => [nums(raw)], expect: (o) => Number(o) },
  'contains-duplicate': { fn: 'containsDuplicate', args: (raw) => [nums(raw)], expect: bool },
  'valid-anagram': { fn: 'isAnagram', args: (raw) => split(raw), expect: bool },
  '3sum': { fn: 'threeSum', args: (raw) => [nums(raw)], expect: json, normalize: sortTriples },
  'container-with-most-water': { fn: 'maxArea', args: (raw) => [nums(raw)], expect: (o) => Number(o) },
  'trapping-rain-water': { fn: 'trap', args: (raw) => [nums(raw)], expect: (o) => Number(o) },
  'best-time-to-buy-and-sell-stock': {
    fn: 'maxProfit',
    args: (raw) => [nums(raw)],
    expect: (o) => Number(o),
  },
};

/** 三つ組の順序は実装ごとに揺れるため、外側と内側をそろえて比較する。 */
function sortTriples(value) {
  if (!Array.isArray(value)) return value;
  return value
    .map((triple) => (Array.isArray(triple) ? [...triple].sort((a, b) => a - b) : triple))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
