import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "0/1 Knapsack",
  summary:
    "When each item can be chosen at most once, find the maximum total value without exceeding the capacity, using a table indexed by capacity.",
  pattern: "DP (Capacity)",
  problem:
    "You are given n items with weight w_i and value v_i, and a knapsack with capacity W. Each item can be put in at most once. Find the maximum total value you can obtain while keeping the total weight at or below W.",
  inputSpec: "Weights | Values | Capacity (e.g., 2, 3, 4 | 3, 4, 5 | 6)",
  outputSpec: "The maximum total value",
  constraints: [
    "1 to 6 items",
    "Each item can be chosen 0 or 1 time",
    "Capacity is 1 to 20",
  ],
  applicability: [
    "Each item is a two-way choice: take it or leave it",
    "The state can be summarized by a single numeric capacity",
    "Values and weights compose additively",
  ],
  counterexamples: [
    "If the same item can be used any number of times, loop capacity in ascending order (unbounded knapsack)",
    "If you need to make the total exactly W, represent unreachable states as −∞ or similar and change the initial values",
  ],
  insight:
    "Let dp[c] be the maximum value obtainable with capacity c. For an item (w, v), the choice is the comparison between dp[c] and dp[c−w] + v. Updating capacity from large to small prevents using the same item twice.",
  pitfalls: [
    "Looping capacity in ascending order lets you use the same item many times (it becomes the unbounded-knapsack answer)",
    "The key is that dp[c−w] is the value before this item is added. Descending updates guarantee this",
  ],
  tags: ["Dynamic Programming", "Knapsack", "1D DP"],
  presets: ["Basic", "Single item", "Does not fit"],
  cases: ["Below capacity", "Single item only", "Basic", "Exactly filled"],
  complexityNote: "A 2D table uses O(nW) space.",
  bruteForceName: "Try every subset",
  bruteForce:
    "Try all take/leave combinations for each item. It works when n is small, but explodes as the number of items grows.",
  steps: {
    "dp を 0 で初期化する（何も入れない状態）":
      "Initialize dp to 0 (the state with nothing included)",
    "1 個目の品物を検討する": "Consider the 1st item",
    "重さ 2、価値 3 の品物": "Item with weight 2, value 3",
    "容量 6 を考える": "Consider capacity 6",
    "dp[6] = max(0, 3) = 3": "dp[6] = max(0, 3) = 3",
    "容量 5 を考える": "Consider capacity 5",
    "dp[5] = max(0, 3) = 3": "dp[5] = max(0, 3) = 3",
    "容量 4 を考える": "Consider capacity 4",
    "dp[4] = max(0, 3) = 3": "dp[4] = max(0, 3) = 3",
    "容量 3 を考える": "Consider capacity 3",
    "dp[3] = max(0, 3) = 3": "dp[3] = max(0, 3) = 3",
    "容量 2 を考える": "Consider capacity 2",
    "dp[2] = max(0, 3) = 3": "dp[2] = max(0, 3) = 3",
    "2 個目の品物を検討する": "Consider the 2nd item",
    "重さ 3、価値 4 の品物": "Item with weight 3, value 4",
    "dp[6] = max(3, 7) = 7": "dp[6] = max(3, 7) = 7",
    "dp[5] = max(3, 7) = 7": "dp[5] = max(3, 7) = 7",
    "dp[4] = max(3, 4) = 4": "dp[4] = max(3, 4) = 4",
    "dp[3] = max(3, 4) = 4": "dp[3] = max(3, 4) = 4",
    "3 個目の品物を検討する": "Consider the 3rd item",
    "重さ 4、価値 5 の品物": "Item with weight 4, value 5",
    "dp[6] = max(7, 8) = 8": "dp[6] = max(7, 8) = 8",
    "dp[5] = max(7, 5) = 7": "dp[5] = max(7, 5) = 7",
    "dp[4] = max(4, 5) = 5": "dp[4] = max(4, 5) = 5",
    "dp[容量] が答え": "dp[capacity] is the answer",
    "重さ 5、価値 9 の品物": "Item with weight 5, value 9",
    "重さ 1、価値 2 の品物": "Item with weight 1, value 2",
    "dp[3] = max(0, 2) = 2": "dp[3] = max(0, 2) = 2",
    "dp[2] = max(0, 2) = 2": "dp[2] = max(0, 2) = 2",
    "容量 1 を考える": "Consider capacity 1",
    "dp[1] = max(0, 2) = 2": "dp[1] = max(0, 2) = 2",
    "dp[3] = max(2, 5) = 5": "dp[3] = max(2, 5) = 5",
    "dp[2] = max(2, 3) = 3": "dp[2] = max(2, 3) = 3",
  },
  details: {
    "同じ品物を二重に使わないよう、容量は大きい方から小さい方へ動かす。":
      "Move capacity from large to small so the same item is not used twice.",
    "入れた方が価値が高いので更新する。":
      "Take it because that gives a higher value, so update.",
    "入れない方が良いので、そのままにする。":
      "Leaving it out is better, so keep it as is.",
  },
};

