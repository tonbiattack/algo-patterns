/**
 * 配列・文字列・数値だけを引数に取る教材のアダプタ（第 2 弾）。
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
const lines = (raw) => raw.split('\n').map((line) => line.trim());
const bool = (output) => output.trim() === 'true';

/** `[1, 2] [3]` のような空白区切りの配列表記を、配列の配列に直す。 */
const bracketLists = (output, parseItem) =>
  (output.match(/\[[^\]]*\]/g) ?? []).map(parseItem);
const numberBrackets = (output) => bracketLists(output, (token) => JSON.parse(token));
const stringBrackets = (output) =>
  bracketLists(output, (token) =>
    token
      .slice(1, -1)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  );
const sorted = (list) =>
  [...list].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

const sortedNumberBrackets = (output) => sorted(numberBrackets(output));
const sortedStringBrackets = (output) => sorted(stringBrackets(output));

export default {
  subsets: {
    fn: 'subsets',
    args: (raw) => [nums(raw)],
    expect: sortedNumberBrackets,
    normalize: sorted,
  },
  'combination-sum': {
    fn: 'combinationSum',
    args: (raw) => {
      const [list, target] = split(raw);
      return [nums(list), num(target)];
    },
    expect: sortedNumberBrackets,
    normalize: sorted,
  },
  'combination-sum-ii': {
    fn: 'combinationSum2',
    args: (raw) => {
      const [list, target] = lines(raw);
      return [nums(list), num(target)];
    },
    expect: (output) => (output.trim() === '[]' ? [] : sortedNumberBrackets(output)),
    normalize: sorted,
  },
  'subsets-ii': {
    fn: 'subsetsWithDup',
    args: (raw) => [nums(raw)],
    expect: sortedNumberBrackets,
    normalize: sorted,
  },
  'generate-parentheses': {
    fn: 'generateParenthesis',
    args: (raw) => [num(raw)],
    expect: (output) => output.trim().split(/\s+/).filter(Boolean).sort(),
    normalize: (actual) => [...actual].sort(),
  },
  'palindrome-partitioning': {
    fn: 'partition',
    args: (raw) => [raw.trim()],
    expect: sortedStringBrackets,
    normalize: sorted,
  },
  'word-ladder': {
    fn: 'ladderLength',
    args: (raw) => {
      const [begin, end, list] = split(raw);
      return [begin, end, words(list)];
    },
    expect: (output) => Number(output),
  },
  'edit-distance': {
    fn: 'editDistance',
    args: (raw) => {
      const [a, b] = raw.split('|').map((part) => part.trim());
      return [a, b];
    },
    expect: (output) => Number(output),
  },
  'extended-gcd': {
    fn: 'extendedGcd',
    args: (raw) => nums(raw),
    expect: (output) => JSON.parse(output),
  },
  'fast-power': {
    fn: 'modPow',
    args: (raw) => nums(raw),
    expect: (output) => Number(output),
  },
  'word-break': {
    fn: 'wordBreak',
    args: (raw) => {
      const [text, list] = split(raw);
      return [text, words(list)];
    },
    expect: bool,
  },
  'jump-game': { fn: 'canJump', args: (raw) => [nums(raw)], expect: bool },
  'jump-game-ii': { fn: 'jump', args: (raw) => [nums(raw)], expect: (o) => Number(o) },
  'car-fleet': {
    fn: 'carFleet',
    args: (raw) => {
      const [target, position, speed] = split(raw);
      return [num(target), nums(position), nums(speed)];
    },
    expect: (output) => Number(output),
  },
  'gas-station': {
    fn: 'canCompleteCircuit',
    args: (raw) => {
      const [gas, cost] = lines(raw);
      return [nums(gas), nums(cost)];
    },
    expect: (output) => Number(output),
  },
  'decode-ways': { fn: 'numDecodings', args: (raw) => [raw.trim()], expect: (o) => Number(o) },
  'coin-change-ii': {
    fn: 'change',
    args: (raw) => {
      const [coins, amount] = lines(raw);
      return [num(amount), nums(coins)];
    },
    expect: (output) => Number(output),
  },
  'interleaving-string': {
    fn: 'isInterleave',
    args: (raw) => {
      const [s1, s2, s3] = raw.split('\n').map((line) => line.trim());
      return [s1 ?? '', s2 ?? '', s3 ?? ''];
    },
    expect: bool,
  },
  'distinct-subsequences': {
    fn: 'numDistinct',
    args: (raw) => {
      const [s, t] = lines(raw);
      return [s ?? '', t ?? ''];
    },
    expect: (output) => Number(output),
  },
};


