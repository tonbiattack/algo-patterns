import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Target Sum lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Target Sum",
  "summary": "Count the ways to form a target value by putting + or - on each number, using DP that holds the number of ways for each sum.",
  "pattern": "0/1 subset-sum DP (sign assignment)",
  "problem": "Given an integer array nums and a target value target. When you form an expression by putting + or - before each element, find the number of ways to assign signs so that the expression evaluates to target.\n\nInput is nums (comma-separated) on line 1 and target on line 2. Output is the number of ways.",
  "inputSpec": "Line 1: nums separated by commas. Line 2: target. Example:\n1,1,1,1,1\n3",
  "outputSpec": "Return the number of sign assignments that make target. Example: 5",
  "constraints": [
    "Number of elements is 1–12",
    "Each element is 0–10",
    "target is -50–50"
  ],
  "applicability": [
    "You want to combine each element with a 2-way choice like \"take / not take\" or \"+ / -\".",
    "The range of possible sums is small, so DP with sum as the state is usable.",
    "This is counting, so you add up counts, not take a maximum."
  ],
  "counterexamples": [
    "If element values are large and the sum range is wide, use a Map keyed by sum or a 2D DP.",
    "If the same value can be used any number of times (unbounded), the update order of subset-sum DP is reversed."
  ],
  "insight": "Repeat \"distribute to the two options +n and -n\" for each element. Since the sum range is -total to total, shift the array index by total to place sum 0 in the middle. dp[s] is the number of expressions that make sum s. For each element do next[s+n] += dp[s] and next[s-n] += dp[s], then return dp[offset+target] at the end.",
  "pitfalls": [
    "Using a negative sum as an index directly goes out of range (shift by offset).",
    "Using the same element twice (create next for each element and replace dp).",
    "Confusing with a maximum-value problem and updating with Math.max (this is counting, so add)."
  ],
  "tags": [
    "Dynamic Programming",
    "Subset Sum",
    "Signs",
    "Counting"
  ],
  "presets": [
    "Basic",
    "1 element, match",
    "1 element, no match",
    "Zeros in a row"
  ],
  "cases": [
    "Basic",
    "1 element, match",
    "1 element, no match",
    "Zeros in a row (2⁵ ways)"
  ],
  "complexityNote": "n is the number of elements, total is the sum of nums. Scan the sum range 2×total+1 for each element.",
  "bruteForceName": "All sign combinations",
  "bruteForce": "Build every one of the 2ⁿ expressions by assigning + / - to each element and count how many equal target. Realistic only when n is small.",
  "steps": {
    "nums の合計は 5。和の範囲は -5〜5 なので、配列を 11 個用意して中央を和 0 にする。": "The sum of nums is 5. Since the sum range is -5 to 5, prepare an array of 11 and place sum 0 in the middle.",
    "目標 3 の絶対値が合計 5 を超えるなら、どんな符号でも作れない。": "If the absolute value of target 3 exceeds the total 5, no sign assignment can make it.",
    "何も選ばない式（和 0）は 1 通り。dp[5] = 1。": "The expression that chooses nothing (sum 0) is 1 way. dp[5] = 1.",
    "0 番目の 1 を +1 か -1 のどちらかに付ける。": "Assign +1 or -1 to the 0th element 1.",
    "1 の符号を決め終えた。和ごとの場合の数を next に移した。": "Finished deciding the sign of 1. Moved the counts per sum into next.",
    "1 番目の 1 を +1 か -1 のどちらかに付ける。": "Assign +1 or -1 to the 1st element 1.",
    "2 番目の 1 を +1 か -1 のどちらかに付ける。": "Assign +1 or -1 to the 2nd element 1.",
    "3 番目の 1 を +1 か -1 のどちらかに付ける。": "Assign +1 or -1 to the 3rd element 1.",
    "4 番目の 1 を +1 か -1 のどちらかに付ける。": "Assign +1 or -1 to the 4th element 1.",
    "すべての符号を決め終えた。和 3 を作る式は 5 通り。": "Finished deciding all signs. There are 5 expressions that make sum 3.",
    "nums の合計は 1。和の範囲は -1〜1 なので、配列を 3 個用意して中央を和 0 にする。": "The sum of nums is 1. Since the sum range is -1 to 1, prepare an array of 3 and place sum 0 in the middle.",
    "目標 1 の絶対値が合計 1 を超えるなら、どんな符号でも作れない。": "If the absolute value of target 1 exceeds the total 1, no sign assignment can make it.",
    "何も選ばない式（和 0）は 1 通り。dp[1] = 1。": "The expression that chooses nothing (sum 0) is 1 way. dp[1] = 1.",
    "すべての符号を決め終えた。和 1 を作る式は 1 通り。": "Finished deciding all signs. There is 1 expression that makes sum 1.",
    "目標 2 の絶対値が合計 1 を超えるなら、どんな符号でも作れない。": "If the absolute value of target 2 exceeds the total 1, no sign assignment can make it.",
    "nums の合計は 0。和の範囲は -0〜0 なので、配列を 1 個用意して中央を和 0 にする。": "The sum of nums is 0. Since the sum range is -0 to 0, prepare an array of 1 and place sum 0 in the middle.",
    "目標 0 の絶対値が合計 0 を超えるなら、どんな符号でも作れない。": "If the absolute value of target 0 exceeds the total 0, no sign assignment can make it.",
    "何も選ばない式（和 0）は 1 通り。dp[0] = 1。": "The expression that chooses nothing (sum 0) is 1 way. dp[0] = 1.",
    "0 番目の 0 を +0 か -0 のどちらかに付ける。": "Assign +0 or -0 to the 0th element 0.",
    "0 の符号を決め終えた。和ごとの場合の数を next に移した。": "Finished deciding the sign of 0. Moved the counts per sum into next.",
    "1 番目の 0 を +0 か -0 のどちらかに付ける。": "Assign +0 or -0 to the 1st element 0.",
    "2 番目の 0 を +0 か -0 のどちらかに付ける。": "Assign +0 or -0 to the 2nd element 0.",
    "3 番目の 0 を +0 か -0 のどちらかに付ける。": "Assign +0 or -0 to the 3rd element 0.",
    "4 番目の 0 を +0 か -0 のどちらかに付ける。": "Assign +0 or -0 to the 4th element 0.",
    "すべての符号を決め終えた。和 0 を作る式は 32 通り。": "Finished deciding all signs. There are 32 expressions that make sum 0."
  },
  "details": {}
}
