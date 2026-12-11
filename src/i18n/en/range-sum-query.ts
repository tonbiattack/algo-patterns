import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Range Sum Query lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Range Sum with Prefix Sums",
  "summary": "Build prefix sums from the beginning in advance, then get a range sum with a single subtraction.",
  "pattern": "Prefix Sum — Range sum",
  "problem": "You want to quickly know the total for a certain period from sales records. Adding up that range every time is tedious.\n\nGiven an integer array nums and a range [left, right] (0-based, both ends inclusive), return the sum of the elements in the range.",
  "inputSpec": "Give the array, left end, and right end on one line separated by \"|\". Example: 3, 1, 4, 1, 5 | 1 | 3",
  "outputSpec": "The sum of range [left, right] (integer).",
  "constraints": [
    "1 ≤ nums.length ≤ 10,000",
    "0 ≤ left ≤ right < nums.length"
  ],
  "applicability": [
    "You are asked for range sums on the same array many times, or want to organize range-sum calculations.",
    "The array values do not change in the middle (static).",
    "Precomputation is acceptable."
  ],
  "counterexamples": [
    "If array values are updated frequently, consider a Fenwick Tree or Segment Tree that can also handle updates.",
    "If you ask for a range sum only once, simply adding it up is often enough."
  ],
  "insight": "If prefix[i] is \"the sum of the first i elements\", then the sum of [left, right] is the remainder after subtracting \"the first left elements\" from \"the first right+1 elements\". The overlapping front part cancels out exactly, so the range sum comes from a single subtraction.",
  "pitfalls": [
    "The length of prefix is one more than nums. Setting prefix[0] = 0 makes the formula clean.",
    "Because the right end is inclusive, the pair to subtract is prefix[right + 1] and prefix[left].",
    "Reject left or right before calculation if they are out of range."
  ],
  "tags": [
    "Prefix Sum",
    "Range sum",
    "Precomputation"
  ],
  "presets": [
    "Basic",
    "From start",
    "Single element"
  ],
  "cases": [
    "Basic",
    "From start",
    "Single element",
    "Whole array"
  ],
  "complexityNote": "Building the prefix sums in advance is O(n). The range-sum calculation itself is O(1).",
  "bruteForceName": "Add up the range every time",
  "bruteForce": "For each query, add from left to right. Simple for one query, but repeats the same work when there are many queries.",
  "steps": {
    "prefix[0] = 0 で累積和配列を始める。prefix[i] は先頭から i 個の和。": "Start the prefix-sum array with prefix[0] = 0. prefix[i] is the sum of the first i elements.",
    "prefix[1] = prefix[0] + nums[0] = 0 + 3 = 3。": "prefix[1] = prefix[0] + nums[0] = 0 + 3 = 3.",
    "prefix[2] = prefix[1] + nums[1] = 3 + 1 = 4。": "prefix[2] = prefix[1] + nums[1] = 3 + 1 = 4.",
    "prefix[3] = prefix[2] + nums[2] = 4 + 4 = 8。": "prefix[3] = prefix[2] + nums[2] = 4 + 4 = 8.",
    "prefix[4] = prefix[3] + nums[3] = 8 + 1 = 9。": "prefix[4] = prefix[3] + nums[3] = 8 + 1 = 9.",
    "prefix[5] = prefix[4] + nums[4] = 9 + 5 = 14。": "prefix[5] = prefix[4] + nums[4] = 9 + 5 = 14.",
    "累積和がそろった。区間 [left, right] の和を prefix から求める。": "The prefix sums are ready. Compute the sum of range [left, right] from prefix.",
    "答えは prefix[4] - prefix[1] = 9 - 3 = 6。": "The answer is prefix[4] - prefix[1] = 9 - 3 = 6.",
    "prefix[1] = prefix[0] + nums[0] = 0 + 2 = 2。": "prefix[1] = prefix[0] + nums[0] = 0 + 2 = 2.",
    "prefix[2] = prefix[1] + nums[1] = 2 + 7 = 9。": "prefix[2] = prefix[1] + nums[1] = 2 + 7 = 9.",
    "prefix[3] = prefix[2] + nums[2] = 9 + 1 = 10。": "prefix[3] = prefix[2] + nums[2] = 9 + 1 = 10.",
    "prefix[4] = prefix[3] + nums[3] = 10 + 8 = 18。": "prefix[4] = prefix[3] + nums[3] = 10 + 8 = 18.",
    "答えは prefix[3] - prefix[0] = 10 - 0 = 10。": "The answer is prefix[3] - prefix[0] = 10 - 0 = 10.",
    "prefix[1] = prefix[0] + nums[0] = 0 + 5 = 5。": "prefix[1] = prefix[0] + nums[0] = 0 + 5 = 5.",
    "prefix[2] = prefix[1] + nums[1] = 5 + 4 = 9。": "prefix[2] = prefix[1] + nums[1] = 5 + 4 = 9.",
    "prefix[3] = prefix[2] + nums[2] = 9 + 3 = 12。": "prefix[3] = prefix[2] + nums[2] = 9 + 3 = 12.",
    "答えは prefix[3] - prefix[2] = 12 - 9 = 3。": "The answer is prefix[3] - prefix[2] = 12 - 9 = 3.",
    "prefix[1] = prefix[0] + nums[0] = 0 + 1 = 1。": "prefix[1] = prefix[0] + nums[0] = 0 + 1 = 1.",
    "prefix[2] = prefix[1] + nums[1] = 1 + 2 = 3。": "prefix[2] = prefix[1] + nums[1] = 1 + 2 = 3.",
    "prefix[3] = prefix[2] + nums[2] = 3 + 3 = 6。": "prefix[3] = prefix[2] + nums[2] = 3 + 3 = 6.",
    "答えは prefix[3] - prefix[0] = 6 - 0 = 6。": "The answer is prefix[3] - prefix[0] = 6 - 0 = 6."
  },
  "details": {}
}
