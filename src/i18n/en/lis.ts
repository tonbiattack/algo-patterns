import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: 'Longest Increasing Subsequence',
  summary: 'For each position, extend the length of the increasing subsequence ending there by comparing values with earlier positions.',
  pattern: 'DP (subsequence)',
  problem: 'You are given a sequence of integers. Select elements in order (not necessarily contiguous) so that their values form a strictly increasing sequence; return the maximum number of elements you can select.',
  inputSpec: 'A sequence (1–10 elements, each value from −999 to 999)',
  outputSpec: 'The length of the longest increasing subsequence',
  constraints: [
    '1 ≤ number of elements ≤ 10',
    'Strictly increasing (equal values are not allowed)',
    'Selected positions move forward in the array order'
  ],
  applicability: [
    'When the best length ending at each position can be defined',
    'When the answer for the current position can be derived from answers at previous positions',
    'The same idea applies if viewed from the right as “longest increasing starting from this position”'
  ],
  counterexamples: [
    'If you want a contiguous increasing run, that is a different problem (reset to 1 when broken)',
    'If equal values are allowed (non-decreasing), change the comparison to <='
  ],
  insight: 'Let dp[i] be the length of the longest increasing subsequence ending at i. Then dp[i] is 1 plus the maximum dp[j] among all j < i with nums[j] < nums[i]. As you increase i, you reuse answers computed earlier.',
  pitfalls: [
    'dp[i] is “longest ending at i”, not “longest using the first i+1”. Take the maximum of all dp[i] at the end',
    'Do not confuse strictly increasing with non-decreasing',
    'The greedy + binary search O(n log n) method is a different approach; this O(n²) view is the conceptual base'
  ],
  tags: [
    'dynamic-programming',
    'lis',
    'subsequence'
  ],
  presets: [
    'basic',
    'increasing',
    'decreasing'
  ],
  cases: [
    'single element',
    'decreasing',
    'increasing',
    'basic'
  ],
  complexityNote: 'Using binary search gives O(n log n).',
  bruteForceName: 'Try all subsequences',
  bruteForce: 'List every subsequence and check whether it is increasing. Only practical for small n.',
  steps: {
    "数列の長さは 8": "The sequence has length 8",
    "dp をすべて 1 で初期化（自分 1 個だけの部分列）": "Initialize dp to all 1s (a subsequence of just the element itself)",
    "1 番目 nums[1] = 9 を終点にする": "Set the end point to index 1, nums[1] = 9",
    "手前の 0 番目 nums[0] = 10 と比べる": "Compare with index 0 before it: nums[0] = 10",
    "nums[0] ≥ nums[1] なので、この j からは伸ばせない": "Since nums[0] ≥ nums[1], you cannot extend from this j",
    "2 番目 nums[2] = 2 を終点にする": "Set the end point to index 2, nums[2] = 2",
    "nums[0] ≥ nums[2] なので、この j からは伸ばせない": "Since nums[0] ≥ nums[2], you cannot extend from this j",
    "手前の 1 番目 nums[1] = 9 と比べる": "Compare with index 1 before it: nums[1] = 9",
    "nums[1] ≥ nums[2] なので、この j からは伸ばせない": "Since nums[1] ≥ nums[2], you cannot extend from this j",
    "3 番目 nums[3] = 5 を終点にする": "Set the end point to index 3, nums[3] = 5",
    "nums[0] ≥ nums[3] なので、この j からは伸ばせない": "Since nums[0] ≥ nums[3], you cannot extend from this j",
    "nums[1] ≥ nums[3] なので、この j からは伸ばせない": "Since nums[1] ≥ nums[3], you cannot extend from this j",
    "手前の 2 番目 nums[2] = 2 と比べる": "Compare with index 2 before it: nums[2] = 2",
    "nums[2] < nums[3] なので dp[3] = max(1, dp[2] + 1) = 2": "Since nums[2] < nums[3], set dp[3] = max(1, dp[2] + 1) = 2",
    "4 番目 nums[4] = 3 を終点にする": "Set the end point to index 4, nums[4] = 3",
    "nums[0] ≥ nums[4] なので、この j からは伸ばせない": "Since nums[0] ≥ nums[4], you cannot extend from this j",
    "nums[1] ≥ nums[4] なので、この j からは伸ばせない": "Since nums[1] ≥ nums[4], you cannot extend from this j",
    "nums[2] < nums[4] なので dp[4] = max(1, dp[2] + 1) = 2": "Since nums[2] < nums[4], set dp[4] = max(1, dp[2] + 1) = 2",
    "手前の 3 番目 nums[3] = 5 と比べる": "Compare with index 3 before it: nums[3] = 5",
    "nums[3] ≥ nums[4] なので、この j からは伸ばせない": "Since nums[3] ≥ nums[4], you cannot extend from this j",
    "5 番目 nums[5] = 7 を終点にする": "Set the end point to index 5, nums[5] = 7",
    "nums[0] ≥ nums[5] なので、この j からは伸ばせない": "Since nums[0] ≥ nums[5], you cannot extend from this j",
    "nums[1] ≥ nums[5] なので、この j からは伸ばせない": "Since nums[1] ≥ nums[5], you cannot extend from this j",
    "nums[2] < nums[5] なので dp[5] = max(1, dp[2] + 1) = 2": "Since nums[2] < nums[5], set dp[5] = max(1, dp[2] + 1) = 2",
    "nums[3] < nums[5] なので dp[5] = max(2, dp[3] + 1) = 3": "Since nums[3] < nums[5], set dp[5] = max(2, dp[3] + 1) = 3",
    "手前の 4 番目 nums[4] = 3 と比べる": "Compare with index 4 before it: nums[4] = 3",
    "nums[4] < nums[5] なので dp[5] = max(3, dp[4] + 1) = 3": "Since nums[4] < nums[5], set dp[5] = max(3, dp[4] + 1) = 3",
    "6 番目 nums[6] = 101 を終点にする": "Set the end point to index 6, nums[6] = 101",
    "nums[0] < nums[6] なので dp[6] = max(1, dp[0] + 1) = 2": "Since nums[0] < nums[6], set dp[6] = max(1, dp[0] + 1) = 2",
    "nums[1] < nums[6] なので dp[6] = max(2, dp[1] + 1) = 2": "Since nums[1] < nums[6], set dp[6] = max(2, dp[1] + 1) = 2",
    "nums[2] < nums[6] なので dp[6] = max(2, dp[2] + 1) = 2": "Since nums[2] < nums[6], set dp[6] = max(2, dp[2] + 1) = 2",
    "nums[3] < nums[6] なので dp[6] = max(2, dp[3] + 1) = 3": "Since nums[3] < nums[6], set dp[6] = max(2, dp[3] + 1) = 3",
    "nums[4] < nums[6] なので dp[6] = max(3, dp[4] + 1) = 3": "Since nums[4] < nums[6], set dp[6] = max(3, dp[4] + 1) = 3",
    "手前の 5 番目 nums[5] = 7 と比べる": "Compare with index 5 before it: nums[5] = 7",
    "nums[5] < nums[6] なので dp[6] = max(3, dp[5] + 1) = 4": "Since nums[5] < nums[6], set dp[6] = max(3, dp[5] + 1) = 4",
    "7 番目 nums[7] = 18 を終点にする": "Set the end point to index 7, nums[7] = 18",
    "nums[0] < nums[7] なので dp[7] = max(1, dp[0] + 1) = 2": "Since nums[0] < nums[7], set dp[7] = max(1, dp[0] + 1) = 2",
    "nums[1] < nums[7] なので dp[7] = max(2, dp[1] + 1) = 2": "Since nums[1] < nums[7], set dp[7] = max(2, dp[1] + 1) = 2",
    "nums[2] < nums[7] なので dp[7] = max(2, dp[2] + 1) = 2": "Since nums[2] < nums[7], set dp[7] = max(2, dp[2] + 1) = 2",
    "nums[3] < nums[7] なので dp[7] = max(2, dp[3] + 1) = 3": "Since nums[3] < nums[7], set dp[7] = max(2, dp[3] + 1) = 3",
    "nums[4] < nums[7] なので dp[7] = max(3, dp[4] + 1) = 3": "Since nums[4] < nums[7], set dp[7] = max(3, dp[4] + 1) = 3",
    "nums[5] < nums[7] なので dp[7] = max(3, dp[5] + 1) = 4": "Since nums[5] < nums[7], set dp[7] = max(3, dp[5] + 1) = 4",
    "手前の 6 番目 nums[6] = 101 と比べる": "Compare with index 6 before it: nums[6] = 101",
    "nums[6] ≥ nums[7] なので、この j からは伸ばせない": "Since nums[6] ≥ nums[7], you cannot extend from this j",
    "dp の最大値が答え": "The answer is the maximum value in dp",
    "数列の長さは 4": "The sequence has length 4",
    "1 番目 nums[1] = 2 を終点にする": "Set the end point to index 1, nums[1] = 2",
    "手前の 0 番目 nums[0] = 1 と比べる": "Compare with index 0 before it: nums[0] = 1",
    "nums[0] < nums[1] なので dp[1] = max(1, dp[0] + 1) = 2": "Since nums[0] < nums[1], set dp[1] = max(1, dp[0] + 1) = 2",
    "2 番目 nums[2] = 3 を終点にする": "Set the end point to index 2, nums[2] = 3",
    "nums[0] < nums[2] なので dp[2] = max(1, dp[0] + 1) = 2": "Since nums[0] < nums[2], set dp[2] = max(1, dp[0] + 1) = 2",
    "手前の 1 番目 nums[1] = 2 と比べる": "Compare with index 1 before it: nums[1] = 2",
    "nums[1] < nums[2] なので dp[2] = max(2, dp[1] + 1) = 3": "Since nums[1] < nums[2], set dp[2] = max(2, dp[1] + 1) = 3",
    "3 番目 nums[3] = 4 を終点にする": "Set the end point to index 3, nums[3] = 4",
    "nums[0] < nums[3] なので dp[3] = max(1, dp[0] + 1) = 2": "Since nums[0] < nums[3], set dp[3] = max(1, dp[0] + 1) = 2",
    "nums[1] < nums[3] なので dp[3] = max(2, dp[1] + 1) = 3": "Since nums[1] < nums[3], set dp[3] = max(2, dp[1] + 1) = 3",
    "手前の 2 番目 nums[2] = 3 と比べる": "Compare with index 2 before it: nums[2] = 3",
    "nums[2] < nums[3] なので dp[3] = max(3, dp[2] + 1) = 4": "Since nums[2] < nums[3], set dp[3] = max(3, dp[2] + 1) = 4",
    "1 番目 nums[1] = 3 を終点にする": "Set the end point to index 1, nums[1] = 3",
    "手前の 0 番目 nums[0] = 4 と比べる": "Compare with index 0 before it: nums[0] = 4",
    "手前の 1 番目 nums[1] = 3 と比べる": "Compare with index 1 before it: nums[1] = 3",
    "3 番目 nums[3] = 1 を終点にする": "Set the end point to index 3, nums[3] = 1",
    "nums[2] ≥ nums[3] なので、この j からは伸ばせない": "Since nums[2] ≥ nums[3], you cannot extend from this j",
    "数列の長さは 1": "The sequence has length 1"
  },
  details: {
    "より長い部分列が作れたので更新する。": "Updated because a longer subsequence was found.",
    "この経路では伸びないので、そのまま。": "No extension from this path, so keep as is."
  }
};
