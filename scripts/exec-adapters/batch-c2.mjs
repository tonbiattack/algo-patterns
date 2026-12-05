export default {
  'fast-power': [
    { fn: 'modPow', args: [3, 13, 7], expect: 3 },
    { fn: 'modPow', args: [5, 0, 7], expect: 1 },
    { fn: 'modPow', args: [2, 10, 1000], expect: 24 },
  ],
  'ncr-mod': [
    { fn: 'nCrMod', args: [5, 2, 1000000007], expect: 10 },
    { fn: 'nCrMod', args: [10, 0, 1000000007], expect: 1 },
    { fn: 'nCrMod', args: [3, 5, 1000000007], expect: 0 },
  ],
  'catalan': [
    { fn: 'catalan', args: [0], expect: 1 },
    { fn: 'catalan', args: [5], expect: 42 },
    { fn: 'catalan', args: [8], expect: 1430 },
  ],
  'matrix-power-fib': [
    { fn: 'matrixPowerFib', args: [0], expect: 0 },
    { fn: 'matrixPowerFib', args: [10], expect: 55 },
    { fn: 'matrixPowerFib', args: [7], expect: 13 },
  ],
  'longest-palindromic-subsequence': [
    { fn: 'longestPalindromicSubsequence', args: ['BBABCBCAB'], expect: 7 },
    { fn: 'longestPalindromicSubsequence', args: ['AAAA'], expect: 4 },
    { fn: 'longestPalindromicSubsequence', args: ['ABCDE'], expect: 1 },
  ],
  'word-break': [
    { fn: 'wordBreak', args: ['leetcode', ['leet', 'code']], expect: true },
    { fn: 'wordBreak', args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expect: false },
    { fn: 'wordBreak', args: ['applepenapple', ['apple', 'pen']], expect: true },
  ],
  'partition-equal-subset': [
    { fn: 'canPartition', args: [[1, 5, 11, 5]], expect: true },
    { fn: 'canPartition', args: [[1, 2, 3, 5]], expect: false },
    { fn: 'canPartition', args: [[2, 2]], expect: true },
  ],
  'unique-paths': [
    { fn: 'uniquePaths', args: [3, 7], expect: 28 },
    { fn: 'uniquePaths', args: [1, 5], expect: 1 },
    { fn: 'uniquePaths', args: [3, 3], expect: 6 },
  ],
  'jump-game': [
    { fn: 'canJump', args: [[2, 3, 1, 1, 4]], expect: true },
    { fn: 'canJump', args: [[3, 2, 1, 0, 4]], expect: false },
    { fn: 'canJump', args: [[0]], expect: true },
  ],
  'minimum-path-sum': [
    { fn: 'minPathSum', args: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], expect: 7 },
    { fn: 'minPathSum', args: [[[1, 2, 3, 4]]], expect: 10 },
    { fn: 'minPathSum', args: [[[5]]], expect: 5 },
  ],
};
