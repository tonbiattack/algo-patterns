import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Partition Equal Subset Sum lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Partition Equal Subset Sum",
  "summary": "If the total is odd, it is impossible. If it is even, use 0-1 DP updated from the back to determine whether half the sum can be formed.",
  "pattern": "0-1 Knapsack DP (reachability)",
  "problem": "You are given an array of positive integers nums. Determine whether you can split all elements into two subsets so that their sums are equal.",
  "inputSpec": "Number sequence (comma-separated) (example: 1, 5, 11, 5)",
  "outputSpec": "true if it can be split equally, otherwise false",
  "constraints": [
    "1 ≤ nums.length ≤ 8 (for illustration)",
    "1 ≤ nums[i] ≤ 20",
    "Total ≤ 40",
    "Each element can be used only once"
  ],
  "applicability": [
    "It reduces to a subset-sum decision: \"can we make exactly half the sum?\"",
    "It becomes a 0-1 choice of using / not using each element.",
    "The reachability of the same sum can be reused."
  ],
  "counterexamples": [
    "If the total is odd, it is immediately impossible (it cannot be split into two equal parts).",
    "If elements can be used any number of times, it becomes an unbounded knapsack, not 0-1.",
    "If you need the number of partitions or the actual split, you need to keep different information."
  ],
  "insight": "The target is total/2. Let dp[s] mean \"sum s can be made\". When looking at a number num, if dp[s-num] is true then dp[s] is also true. Because each number can be used only once, update s from larger to smaller.",
  "pitfalls": [
    "If you iterate s from small to large, you end up using the same num multiple times.",
    "Forgetting dp[0]=true means the state of choosing nothing cannot be represented.",
    "Do not forget the early return when total is odd."
  ],
  "tags": [
    "Dynamic Programming",
    "0-1 Knapsack",
    "Subset",
    "Reachability"
  ],
  "presets": [
    "Basic (possible)",
    "Impossible",
    "Boundary (1 element)"
  ],
  "cases": [
    "Basic (possible)",
    "Impossible",
    "Boundary (2 elements)",
    "Odd total"
  ],
  "complexityNote": "n is the number of elements, S is total/2.",
  "bruteForceName": "Enumerate all subsets",
  "bruteForce": "Trying all include/exclude choices for each element leads to an exponential number of cases.",
  "steps": {
    "合計は 22": "The total is 22",
    "target = 11。dp を用意する": "target = 11. Prepare dp",
    "和 0 は何も選ばなければ作れるので dp[0] = true": "Sum 0 can be made by choosing nothing, so dp[0] = true",
    "数 1 を使うか考える（後ろから更新）": "Consider whether to use number 1 (update from the back)",
    "dp[10] は偽なので dp[11] は 偽のまま": "dp[10] is false, so dp[11] stays false",
    "dp[9] は偽なので dp[10] は 偽のまま": "dp[9] is false, so dp[10] stays false",
    "dp[8] は偽なので dp[9] は 偽のまま": "dp[8] is false, so dp[9] stays false",
    "dp[7] は偽なので dp[8] は 偽のまま": "dp[7] is false, so dp[8] stays false",
    "dp[6] は偽なので dp[7] は 偽のまま": "dp[6] is false, so dp[7] stays false",
    "dp[5] は偽なので dp[6] は 偽のまま": "dp[5] is false, so dp[6] stays false",
    "dp[4] は偽なので dp[5] は 偽のまま": "dp[4] is false, so dp[5] stays false",
    "dp[3] は偽なので dp[4] は 偽のまま": "dp[3] is false, so dp[4] stays false",
    "dp[2] は偽なので dp[3] は 偽のまま": "dp[2] is false, so dp[3] stays false",
    "dp[1] は偽なので dp[2] は 偽のまま": "dp[1] is false, so dp[2] stays false",
    "dp[0] が真なので dp[1] = true（0+1）": "dp[0] is true, so dp[1] = true (0+1)",
    "数 5 を使うか考える（後ろから更新）": "Consider whether to use number 5 (update from the back)",
    "dp[6] は偽なので dp[11] は 偽のまま": "dp[6] is false, so dp[11] stays false",
    "dp[5] は偽なので dp[10] は 偽のまま": "dp[5] is false, so dp[10] stays false",
    "dp[4] は偽なので dp[9] は 偽のまま": "dp[4] is false, so dp[9] stays false",
    "dp[3] は偽なので dp[8] は 偽のまま": "dp[3] is false, so dp[8] stays false",
    "dp[2] は偽なので dp[7] は 偽のまま": "dp[2] is false, so dp[7] stays false",
    "dp[1] が真なので dp[6] = true（1+5）": "dp[1] is true, so dp[6] = true (1+5)",
    "dp[0] が真なので dp[5] = true（0+5）": "dp[0] is true, so dp[5] = true (0+5)",
    "数 11 を使うか考える（後ろから更新）": "Consider whether to use number 11 (update from the back)",
    "dp[0] が真なので dp[11] = true（0+11）": "dp[0] is true, so dp[11] = true (0+11)",
    "dp[6] が真なので dp[11] = true（6+5）": "dp[6] is true, so dp[11] = true (6+5)",
    "dp[5] が真なので dp[10] = true（5+5）": "dp[5] is true, so dp[10] = true (5+5)",
    "答えは dp[11] = true": "The answer is dp[11] = true",
    "合計は 11": "The total is 11",
    "合計が奇数なので等分割は不可能": "The total is odd, so equal partition is impossible",
    "合計は 4": "The total is 4",
    "target = 2。dp を用意する": "target = 2. Prepare dp",
    "数 2 を使うか考える（後ろから更新）": "Consider whether to use number 2 (update from the back)",
    "dp[0] が真なので dp[2] = true（0+2）": "dp[0] is true, so dp[2] = true (0+2)",
    "答えは dp[2] = true": "The answer is dp[2] = true",
    "合計は 6": "The total is 6",
    "target = 3。dp を用意する": "target = 3. Prepare dp",
    "dp[1] が真なので dp[3] = true（1+2）": "dp[1] is true, so dp[3] = true (1+2)",
    "数 3 を使うか考える（後ろから更新）": "Consider whether to use number 3 (update from the back)",
    "dp[0] が真なので dp[3] = true（0+3）": "dp[0] is true, so dp[3] = true (0+3)",
    "答えは dp[3] = true": "The answer is dp[3] = true"
  },
  "details": {}
}
