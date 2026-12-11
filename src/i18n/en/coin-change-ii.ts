import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Coin Change II lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Coin Change II",
  "summary": "Count the number of ways to make the target amount using coins as many times as you like. Updating dp coin by coin avoids counting different orders as duplicates.",
  "pattern": "1D DP (counting combinations)",
  "problem": "You are given an array of coin denominations coins and an integer amount. Each coin can be used any number of times. Find how many combinations of coins sum to amount. Combinations do not distinguish order ([1,2] and [2,1] are the same).\n\nThe input is the coins on the first line (comma-separated) and the target amount on the second line.",
  "inputSpec": "Line 1: coin denominations, comma-separated (e.g. 1, 2, 5). Line 2: target amount (e.g. 5).",
  "outputSpec": "Return the number of ways as an integer. Return 0 if it cannot be made.",
  "constraints": [
    "1 <= coins.length <= 6",
    "1 <= coins[i] <= 20",
    "0 <= amount <= 15"
  ],
  "applicability": [
    "When you want to count combinations where order does not matter.",
    "A counting DP where the same element can be used repeatedly (unbounded supply)."
  ],
  "counterexamples": [
    "If you want to count permutations where order matters, this becomes a different problem where the loop order is reversed (amount on the outside, coin on the inside).",
    "If you want the minimum number of coins, it becomes Coin Change I (minimization DP)."
  ],
  "insight": "Let dp[a] be \"the number of ways to make amount a\". Fix a coin and advance a from coin to amount, and dp[a] += dp[a-coin] adds the case of \"adding one more coin\". Placing the coin loop on the outside prevents counting the same combination twice in different orders.",
  "pitfalls": [
    "Putting amount on the outside and coin on the inside counts permutations (duplicate orders).",
    "Forgetting dp[0] = 1 means the case of making exactly the coin itself is not counted.",
    "a must increase from coin upward (from smaller to larger). This is a 1D DP with unbounded supply."
  ],
  "tags": [
    "Dynamic Programming",
    "Combinations",
    "Coins"
  ],
  "presets": [
    "Basic",
    "Impossible",
    "Amount 0"
  ],
  "cases": [
    "Basic",
    "Impossible",
    "Amount 0",
    "One kind"
  ],
  "complexityNote": "n is the number of coin types.",
  "bruteForceName": "Enumerate all combinations recursively",
  "bruteForce": "Trying every possible count for each coin causes the branches to explode. DP reuses overlapping subproblems.",
  "steps": {
    "関数 change(amount, coins) を開始する。組合せの通り数を数える。": "Start the function change(amount, coins). Count the number of combinations.",
    "dp を長さ 6 で 0 初期化する。dp[a] = 金額 a を作る通り数。": "Initialize dp with length 6 filled with 0. dp[a] = the number of ways to make amount a.",
    "金額 0 を作る方法は「何も選ばない」の 1 通り。dp[0] = 1。": "There is 1 way to make amount 0: \"choose nothing\". dp[0] = 1.",
    "遷移: dp[a] += dp[a - coin]。硬貨を外側ループにするので順序の重複は起きない。": "Transition: dp[a] += dp[a - coin]. Because the coin loop is on the outside, order duplicates do not occur.",
    "硬貨 1 を使う組合せを数える（小さい金額から進む）。": "Count combinations that use coin 1 (advancing from smaller amounts).",
    "硬貨 1 の反映後。更新された金額: 1, 2, 3, 4, 5。": "After applying coin 1. Updated amounts: 1, 2, 3, 4, 5.",
    "硬貨 2 を使う組合せを数える（小さい金額から進む）。": "Count combinations that use coin 2 (advancing from smaller amounts).",
    "硬貨 2 の反映後。更新された金額: 2, 3, 4, 5。": "After applying coin 2. Updated amounts: 2, 3, 4, 5.",
    "硬貨 5 を使う組合せを数える（小さい金額から進む）。": "Count combinations that use coin 5 (advancing from smaller amounts).",
    "硬貨 5 の反映後。更新された金額: 5。": "After applying coin 5. Updated amounts: 5.",
    "すべての硬貨の処理が終わった。dp テーブルが完成している。": "All coins have been processed. The dp table is complete.",
    "答えは dp[5] = 4 通り。": "The answer is dp[5] = 4 ways.",
    "dp を長さ 4 で 0 初期化する。dp[a] = 金額 a を作る通り数。": "Initialize dp with length 4 filled with 0. dp[a] = the number of ways to make amount a.",
    "硬貨 2 の反映後。更新された金額: 2。": "After applying coin 2. Updated amounts: 2.",
    "答えは dp[3] = 0 通り。": "The answer is dp[3] = 0 ways.",
    "dp を長さ 1 で 0 初期化する。dp[a] = 金額 a を作る通り数。": "Initialize dp with length 1 filled with 0. dp[a] = the number of ways to make amount a.",
    "硬貨 1 の反映後。更新された金額: なし。": "After applying coin 1. Updated amounts: none.",
    "硬貨 2 の反映後。更新された金額: なし。": "After applying coin 2. Updated amounts: none.",
    "答えは dp[0] = 1 通り。": "The answer is dp[0] = 1 way.",
    "dp を長さ 10 で 0 初期化する。dp[a] = 金額 a を作る通り数。": "Initialize dp with length 10 filled with 0. dp[a] = the number of ways to make amount a.",
    "硬貨 3 を使う組合せを数える（小さい金額から進む）。": "Count combinations that use coin 3 (advancing from smaller amounts).",
    "硬貨 3 の反映後。更新された金額: 3, 6, 9。": "After applying coin 3. Updated amounts: 3, 6, 9.",
    "答えは dp[9] = 1 通り。": "The answer is dp[9] = 1 way."
  },
  "details": {
    "dp[1] に 1 通りを加算。dp[2] に 1 通りを加算。dp[3] に 1 通りを加算。dp[4] に 1 通りを加算。dp[5] に 1 通りを加算": "Add 1 way to dp[1]. Add 1 way to dp[2]. Add 1 way to dp[3]. Add 1 way to dp[4]. Add 1 way to dp[5]",
    "dp[2] に 1 通りを加算。dp[3] に 1 通りを加算。dp[4] に 2 通りを加算。dp[5] に 2 通りを加算": "Add 1 way to dp[2]. Add 1 way to dp[3]. Add 2 ways to dp[4]. Add 2 ways to dp[5]",
    "dp[5] に 1 通りを加算": "Add 1 way to dp[5]",
    "dp[2] に 1 通りを加算": "Add 1 way to dp[2]",
    "この硬貨で新しく作れる金額はなかった。": "No new amounts could be made with this coin.",
    "dp[3] に 1 通りを加算。dp[6] に 1 通りを加算。dp[9] に 1 通りを加算": "Add 1 way to dp[3]. Add 1 way to dp[6]. Add 1 way to dp[9]"
  }
}
