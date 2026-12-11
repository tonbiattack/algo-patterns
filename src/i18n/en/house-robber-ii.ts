import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the house-robber-ii lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "House Robber II (Circular Houses)",
  "summary": "In a circle the first and last houses are adjacent. The answer is the larger of the linear case excluding the last house and the linear case excluding the first house.",
  "pattern": "Split the circle into two cases",
  "problem": "Houses are arranged in a circle, and each house has an amount of money. You cannot choose adjacent houses at the same time. Since the first and last houses are also adjacent, find the maximum total amount you can take.",
  "inputSpec": "Amount for each house (comma-separated, 0–999, 1–8 houses)",
  "outputSpec": "The maximum total",
  "constraints": [
    "1 ≤ number of houses ≤ 8",
    "Each amount is 0–999",
    "You cannot choose adjacent houses at the same time",
    "The first and last houses are also adjacent"
  ],
  "applicability": [
    "You can already solve the linear House Robber (1D DP with only the adjacency constraint)",
    "The circular constraint is only one conflict: \"the first and last cannot be chosen together\"",
    "Fixing the conflicting point decomposes the problem into the linear version"
  ],
  "counterexamples": [
    "If there are many constraints other than adjacency, splitting into two cases is not enough",
    "If you want to enumerate the actual set of chosen houses, a different reconstruction is needed",
    "If the houses are in a line, no decomposition is needed; the ordinary House Robber is enough"
  ],
  "insight": "The first and last cannot be used together. Therefore the optimal solution always falls into either \"do not use the last\" or \"do not use the first.\" Each is the linear House Robber, so solve it twice and take the larger result.",
  "pitfalls": [
    "When there is only 1 house, that amount is the answer. Do not forget the branch where the slice becomes empty",
    "Running DP once on the circle as is cannot correctly handle the conflict between the first and last",
    "The two DP runs are independent. Reset prev2/prev1 each time"
  ],
  "tags": [
    "Dynamic Programming",
    "Circular",
    "Case Split"
  ],
  "presets": [
    "Basic",
    "Take the first",
    "1 house"
  ],
  "cases": [
    "Basic",
    "Take the first",
    "1 house",
    "2 houses"
  ],
  "complexityNote": "Linear DP is run twice, but each run keeps only 2 states.",
  "bruteForceName": "Enumerate all choices and check adjacency and first/last",
  "bruteForce": "Try every subset and discard constraint violations. It grows rapidly as n increases.",
  "steps": {
    "円環なので先頭と末尾は同時に選べない。2 通りに分ける。": "Because it is a circle, the first and last cannot be chosen together. Split into two cases.",
    "ケースA: 末尾を除く: 直線区間 [0..1] を DP する": "Case A: exclude the last: run DP on the linear interval [0..1]",
    "prev1 = 0, prev2 = 0 で初期化": "Initialize with prev1 = 0, prev2 = 0",
    "家 0（金額 2）を見る": "Look at house 0 (amount 2)",
    "選ばない 0 と、選ぶ 0 + 2 = 2 を比べる": "Compare not choosing: 0, and choosing: 0 + 2 = 2",
    "prev2 を prev1 にずらす": "Shift prev2 to prev1",
    "prev1 を 2 に更新する": "Update prev1 to 2",
    "家 1（金額 3）を見る": "Look at house 1 (amount 3)",
    "選ばない 2 と、選ぶ 0 + 3 = 3 を比べる": "Compare not choosing: 2, and choosing: 0 + 3 = 3",
    "prev1 を 3 に更新する": "Update prev1 to 3",
    "ケースA: 末尾を除く の結果は 3": "Result of Case A: exclude the last is 3",
    "ケースA（末尾を除く）の最大は 3": "Maximum of Case A (exclude the last) is 3",
    "ケースB: 先頭を除く: 直線区間 [1..2] を DP する": "Case B: exclude the first: run DP on the linear interval [1..2]",
    "選ばない 0 と、選ぶ 0 + 3 = 3 を比べる": "Compare not choosing: 0, and choosing: 0 + 3 = 3",
    "家 2（金額 2）を見る": "Look at house 2 (amount 2)",
    "選ばない 3 と、選ぶ 0 + 2 = 2 を比べる": "Compare not choosing: 3, and choosing: 0 + 2 = 2",
    "ケースB: 先頭を除く の結果は 3": "Result of Case B: exclude the first is 3",
    "ケースB（先頭を除く）の最大は 3": "Maximum of Case B (exclude the first) is 3",
    "max(3, 3) = 3 が答え": "max(3, 3) = 3 is the answer",
    "ケースA: 末尾を除く: 直線区間 [0..2] を DP する": "Case A: exclude the last: run DP on the linear interval [0..2]",
    "家 0（金額 1）を見る": "Look at house 0 (amount 1)",
    "選ばない 0 と、選ぶ 0 + 1 = 1 を比べる": "Compare not choosing: 0, and choosing: 0 + 1 = 1",
    "prev1 を 1 に更新する": "Update prev1 to 1",
    "家 1（金額 2）を見る": "Look at house 1 (amount 2)",
    "選ばない 1 と、選ぶ 0 + 2 = 2 を比べる": "Compare not choosing: 1, and choosing: 0 + 2 = 2",
    "家 2（金額 3）を見る": "Look at house 2 (amount 3)",
    "選ばない 2 と、選ぶ 1 + 3 = 4 を比べる": "Compare not choosing: 2, and choosing: 1 + 3 = 4",
    "prev1 を 4 に更新する": "Update prev1 to 4",
    "ケースA: 末尾を除く の結果は 4": "Result of Case A: exclude the last is 4",
    "ケースA（末尾を除く）の最大は 4": "Maximum of Case A (exclude the last) is 4",
    "ケースB: 先頭を除く: 直線区間 [1..3] を DP する": "Case B: exclude the first: run DP on the linear interval [1..3]",
    "家 3（金額 1）を見る": "Look at house 3 (amount 1)",
    "選ばない 3 と、選ぶ 2 + 1 = 3 を比べる": "Compare not choosing: 3, and choosing: 2 + 1 = 3",
    "max(4, 3) = 4 が答え": "max(4, 3) = 4 is the answer",
    "家が 1 軒だけなので、その金額が答え": "There is only 1 house, so that amount is the answer",
    "ケースA: 末尾を除く: 直線区間 [0..0] を DP する": "Case A: exclude the last: run DP on the linear interval [0..0]",
    "ケースA: 末尾を除く の結果は 2": "Result of Case A: exclude the last is 2",
    "ケースA（末尾を除く）の最大は 2": "Maximum of Case A (exclude the last) is 2",
    "ケースB: 先頭を除く: 直線区間 [1..1] を DP する": "Case B: exclude the first: run DP on the linear interval [1..1]",
    "家 1（金額 1）を見る": "Look at house 1 (amount 1)",
    "ケースB: 先頭を除く の結果は 1": "Result of Case B: exclude the first is 1",
    "ケースB（先頭を除く）の最大は 1": "Maximum of Case B (exclude the first) is 1",
    "max(2, 1) = 2 が答え": "max(2, 1) = 2 is the answer"
  },
  "details": {}
}
