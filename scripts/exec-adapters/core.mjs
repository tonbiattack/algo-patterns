function numbers(raw) {
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => Number(value));
}

export default {
  'two-sum': {
    fn: 'twoSum',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'binary-search-bound': {
    fn: 'binarySearch',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => Number(output),
  },
  'product-except-self': {
    fn: 'productExceptSelf',
    args: (raw) => [numbers(raw)],
    expect: (output) => numbers(output),
  },
  'valid-parentheses': {
    fn: 'isValid',
    args: (raw) => [raw.trim()],
    expect: (output) => output.trim() === 'true',
  },
  'climb-stairs': {
    fn: 'climbStairs',
    args: (raw) => [Number(raw.trim())],
    expect: (output) => Number(output),
  },
  'single-number': {
    fn: 'singleNumber',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'connected-components': {
    fn: 'countComponents',
    args: (raw) => {
      const [n, edgePart] = raw.split('|');
      const edges = edgePart
        .split(',')
        .map((edge) => edge.trim())
        .filter(Boolean)
        .map((edge) => edge.split('-').map((value) => Number(value.trim())));
      return [Number(n.trim()), edges];
    },
    expect: (output) => Number(output),
  },
  'coin-change': {
    fn: 'coinChange',
    args: (raw) => {
      const [coins, amount] = raw.split('|');
      return [numbers(coins), Number(amount.trim())];
    },
    expect: (output) => (output.trim() === '∞' ? null : Number(output)),
  },
  'most-frequent-number': {
    fn: 'mostFrequent',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'two-sum-sorted': {
    fn: 'twoSumSorted',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => numbers(output.replace(/[[\]]/g, '')),
  },
  'palindrome-check': {
    fn: 'isPalindrome',
    args: (raw) => [raw.trim()],
    expect: (output) => output.trim() === 'true',
  },
  'max-sum-fixed-window': {
    fn: 'maxSumFixedWindow',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => Number(output),
  },
  'longest-unique-substring': {
    fn: 'lengthOfLongestSubstring',
    args: (raw) => [raw.trim()],
    expect: (output) => Number(output),
  },
  'subarray-sum-k': {
    fn: 'subarraySum',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => Number(output),
  },
  'search-rotated': {
    fn: 'search',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => Number(output),
  },
  'binary-search-answer': {
    fn: 'splitArray',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => Number(output),
  },
  'top-k-frequent': {
    fn: 'topKFrequent',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => numbers(output),
  },
  'house-robber': {
    fn: 'rob',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'counting-bits': {
    fn: 'countBits',
    args: (raw) => [Number(raw.trim())],
    expect: (output) => numbers(output),
  },
  lcs: {
    fn: 'lcs',
    args: (raw) => raw.split('|').map((part) => part.trim()),
    expect: (output) => Number(output),
  },
  lis: {
    fn: 'lis',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  knapsack: {
    fn: 'knapsack',
    args: (raw) => {
      const [weights, values, capacity] = raw.split('|');
      return [numbers(weights), numbers(values), Number(capacity.trim())];
    },
    expect: (output) => Number(output),
  },
  'next-greater': {
    fn: 'nextGreater',
    args: (raw) => [numbers(raw)],
    expect: (output) => numbers(output),
  },
  'largest-rectangle': {
    fn: 'largestRectangleArea',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'shortest-path-bfs': {
    fn: 'shortestPathBfs',
    args: (raw) => {
      const [start, edgePart] = raw.split('|');
      const edges = edgePart
        .split(',')
        .map((edge) => edge.trim())
        .filter(Boolean)
        .map((edge) => edge.split('-').map((value) => Number(value.trim())));
      const nodes = edges.flat();
      return [Number(start.trim()), Math.max(0, ...nodes) + 1, edges];
    },
    expect: (output) => numbers(output),
  },
  'union-find': {
    fn: 'countComponentsUnionFind',
    args: (raw) => {
      const [n, edgePart] = raw.split('|');
      const edges = edgePart
        .split(',')
        .map((edge) => edge.trim())
        .filter(Boolean)
        .map((edge) => edge.split('-').map((value) => Number(value.trim())));
      return [Number(n.trim()), edges];
    },
    expect: (output) => Number(output),
  },
  'trie-prefix': {
    fn: 'countPrefix',
    args: (raw) => {
      const [words, prefix] = raw.split('|');
      return [words.split(',').map((word) => word.trim()), prefix.trim()];
    },
    expect: (output) => Number(output),
  },
};

