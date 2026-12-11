import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Subarray Sum Equals K lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Subarray Sum Equals K",
  "summary": "Keep a Map of prefix-sum frequencies and count how many times prefix - k has appeared to get the number of intervals.",
  "pattern": "Prefix Sum + Map — prefix sum frequency",
  "problem": "We want to count how many contiguous intervals of records add up to exactly k.\n\nGiven an integer array nums and an integer k, return the number of contiguous subarrays whose sum is k.",
  "inputSpec": "Write a comma-separated integer list, then the target k after a \"|\" separator. Example: 1, 1, 1 | 2",
  "outputSpec": "The number of contiguous subarrays that satisfy the condition (an integer).",
  "constraints": [
    "1 ≤ nums.length ≤ 10,000",
    "Elements and k are integers (negative values are possible)"
  ],
  "applicability": [
    "You want to count contiguous subarrays whose sum is exactly k.",
    "Elements may include negatives, so a sliding window cannot move monotonically.",
    "The interval sum can be expressed as the difference of prefix sums."
  ],
  "counterexamples": [
    "If all elements are non-negative and you want a \"length\" or \"minimum\", a variable-size sliding window may work.",
    "If the operation is something else like product or XOR instead of sum, the same formula does not apply as-is."
  ],
  "insight": "Let prefix[j] be the sum of the first j elements. Then the sum of interval (i, j] is prefix[j] - prefix[i]. This equals k only when prefix[i] = prefix[j] - k. So if we know how many times the current prefix sum minus k has appeared in the past, the answer increases by that count. Putting 0 in once at the start lets intervals starting at the beginning be handled by the same formula.",
  "pitfalls": [
    "Forgetting to set countBySum[0] = 1 misses intervals that start at the beginning.",
    "What you add to the answer is the \"occurrence count\", not \"whether it exists\". If the same prefix sum appeared multiple times, there are that many intervals.",
    "Because negatives are possible, a simple Two Pointers shrinking method does not work."
  ],
  "tags": [
    "Prefix Sum",
    "Map",
    "Subarray"
  ],
  "presets": [
    "Basic",
    "Contains negatives",
    "No match"
  ],
  "cases": [
    "Basic",
    "Contains negatives",
    "No match",
    "Exactly one"
  ],
  "complexityNote": "For each element we do one Map lookup and one update.",
  "bruteForceName": "Try every interval",
  "bruteForce": "Try every pair of start and end and check the sum. Correct, but slow when n is large.",
  "steps": {
    "累積和 0 が 1 回ある状態から始める。まだ何も選んでいない区間を表す。": "Start in a state where prefix sum 0 has appeared once. It represents the interval where nothing has been chosen yet.",
    "prefix に nums[0] = 1 を足して 1 にする。": "Add nums[0] = 1 to prefix, making it 1.",
    "prefix - k = 1 - 2 = -1。この累積和が過去に 0 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 1 - 2 = -1. If this prefix sum appeared 0 times in the past, that many intervals with sum k are formed.",
    "現在の累積和 1 の出現回数を 1 に更新する。": "Update the occurrence count of the current prefix sum 1 to 1.",
    "prefix に nums[1] = 1 を足して 2 にする。": "Add nums[1] = 1 to prefix, making it 2.",
    "prefix - k = 2 - 2 = 0。この累積和が過去に 1 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 2 - 2 = 0. If this prefix sum appeared 1 time in the past, that many intervals with sum k are formed.",
    "answer に 1 を足して 1 にする。": "Add 1 to answer, making it 1.",
    "現在の累積和 2 の出現回数を 1 に更新する。": "Update the occurrence count of the current prefix sum 2 to 1.",
    "prefix に nums[2] = 1 を足して 3 にする。": "Add nums[2] = 1 to prefix, making it 3.",
    "prefix - k = 3 - 2 = 1。この累積和が過去に 1 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 3 - 2 = 1. If this prefix sum appeared 1 time in the past, that many intervals with sum k are formed.",
    "answer に 1 を足して 2 にする。": "Add 1 to answer, making it 2.",
    "現在の累積和 3 の出現回数を 1 に更新する。": "Update the occurrence count of the current prefix sum 3 to 1.",
    "和が k になる連続部分配列は 2 個。": "There are 2 contiguous subarrays whose sum is k.",
    "prefix - k = 1 - 0 = 1。この累積和が過去に 0 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 1 - 0 = 1. If this prefix sum appeared 0 times in the past, that many intervals with sum k are formed.",
    "prefix に nums[1] = -1 を足して 0 にする。": "Add nums[1] = -1 to prefix, making it 0.",
    "prefix - k = 0 - 0 = 0。この累積和が過去に 1 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 0 - 0 = 0. If this prefix sum appeared 1 time in the past, that many intervals with sum k are formed.",
    "現在の累積和 0 の出現回数を 2 に更新する。": "Update the occurrence count of the current prefix sum 0 to 2.",
    "prefix に nums[2] = 0 を足して 0 にする。": "Add nums[2] = 0 to prefix, making it 0.",
    "prefix - k = 0 - 0 = 0。この累積和が過去に 2 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 0 - 0 = 0. If this prefix sum appeared 2 times in the past, that many intervals with sum k are formed.",
    "answer に 2 を足して 3 にする。": "Add 2 to answer, making it 3.",
    "現在の累積和 0 の出現回数を 3 に更新する。": "Update the occurrence count of the current prefix sum 0 to 3.",
    "和が k になる連続部分配列は 3 個。": "There are 3 contiguous subarrays whose sum is k.",
    "prefix - k = 1 - 7 = -6。この累積和が過去に 0 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 1 - 7 = -6. If this prefix sum appeared 0 times in the past, that many intervals with sum k are formed.",
    "prefix に nums[1] = 2 を足して 3 にする。": "Add nums[1] = 2 to prefix, making it 3.",
    "prefix - k = 3 - 7 = -4。この累積和が過去に 0 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 3 - 7 = -4. If this prefix sum appeared 0 times in the past, that many intervals with sum k are formed.",
    "prefix に nums[2] = 3 を足して 6 にする。": "Add nums[2] = 3 to prefix, making it 6.",
    "prefix - k = 6 - 7 = -1。この累積和が過去に 0 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 6 - 7 = -1. If this prefix sum appeared 0 times in the past, that many intervals with sum k are formed.",
    "現在の累積和 6 の出現回数を 1 に更新する。": "Update the occurrence count of the current prefix sum 6 to 1.",
    "和が k になる連続部分配列は 0 個。": "There are 0 contiguous subarrays whose sum is k.",
    "prefix - k = 1 - 3 = -2。この累積和が過去に 0 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 1 - 3 = -2. If this prefix sum appeared 0 times in the past, that many intervals with sum k are formed.",
    "prefix - k = 3 - 3 = 0。この累積和が過去に 1 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 3 - 3 = 0. If this prefix sum appeared 1 time in the past, that many intervals with sum k are formed.",
    "prefix - k = 6 - 3 = 3。この累積和が過去に 1 回あれば、その回数だけ和 k の区間ができる。": "prefix - k = 6 - 3 = 3. If this prefix sum appeared 1 time in the past, that many intervals with sum k are formed."
  },
  "details": {}
}
