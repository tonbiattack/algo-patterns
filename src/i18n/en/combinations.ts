import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Enumerate All Combinations",
  summary:
    "Choose k numbers from 1 to n. Advance start to avoid duplicates and reverse order while enumerating.",
  pattern: "Backtracking (Combinations)",
  problem:
    "Enumerate all combinations of k numbers chosen from integers 1 to n without duplicates. Since order does not matter, [1, 2] and [2, 1] are the same combination and should be output only once.",
  inputSpec:
    'Format "n | k" (e.g., "4 | 2"). Assumes 1 ≤ k ≤ n ≤ 5.',
  outputSpec:
    "List all combinations separated by spaces (e.g., [1, 2] [1, 3] ...).",
  constraints: ["1 ≤ k ≤ n ≤ 5 (kept small for visualization)"],
  applicability: [
    "When you want to enumerate all selections where order does not matter",
    "When you fix start to prevent duplicate picks",
  ],
  counterexamples: [
    "When n is large, C(n,k) can become large",
    "Unlike permutations, order does not matter",
  ],
  insight:
    "By considering only numbers greater than the previously chosen number as candidates (passing start), you avoid generating the same combination in a different order.",
  pitfalls: [
    "Whether you update start to i or i+1 changes the meaning (this time it is i+1)",
    "When you have chosen k items, you must record and return",
  ],
  tags: ["Backtracking", "Combination", "DFS", "Basic (no pruning)"],
  presets: ["Basic", "Choose 3", "Choose all"],
  cases: ["Basic", "Choose 3", "Choose all", "k=1", "n=k"],
  complexityNote: "Generates as many as the number of combinations",
  bruteForceName: "",
  bruteForce: "",
  steps: {
    "入力: 1〜4 から 2 個を選ぶ組み合わせを列挙する。":
      "Input: enumerate combinations choosing 2 numbers from 1 to 4.",
    "DFS を開始（start=1）。": "Start DFS (start=1).",
    "値 1 を選択。current = [1]（残り 1 個）。":
      "Select value 1. current = [1] (1 remaining).",
    "値 2 を選択。current = [1, 2]（残り 0 個）。":
      "Select value 2. current = [1, 2] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 2]。":
      "Finished choosing k items. Record combination: [1, 2].",
    "バックトラック: 値 2 を外す。current = [1]。":
      "Backtrack: remove value 2. current = [1].",
    "値 3 を選択。current = [1, 3]（残り 0 個）。":
      "Select value 3. current = [1, 3] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 3]。":
      "Finished choosing k items. Record combination: [1, 3].",
    "バックトラック: 値 3 を外す。current = [1]。":
      "Backtrack: remove value 3. current = [1].",
    "値 4 を選択。current = [1, 4]（残り 0 個）。":
      "Select value 4. current = [1, 4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 4]。":
      "Finished choosing k items. Record combination: [1, 4].",
    "バックトラック: 値 4 を外す。current = [1]。":
      "Backtrack: remove value 4. current = [1].",
    "バックトラック: 値 1 を外す。current = []。":
      "Backtrack: remove value 1. current = [].",
    "値 2 を選択。current = [2]（残り 1 個）。":
      "Select value 2. current = [2] (1 remaining).",
    "値 3 を選択。current = [2, 3]（残り 0 個）。":
      "Select value 3. current = [2, 3] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [2, 3]。":
      "Finished choosing k items. Record combination: [2, 3].",
    "バックトラック: 値 3 を外す。current = [2]。":
      "Backtrack: remove value 3. current = [2].",
    "値 4 を選択。current = [2, 4]（残り 0 個）。":
      "Select value 4. current = [2, 4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [2, 4]。":
      "Finished choosing k items. Record combination: [2, 4].",
    "バックトラック: 値 4 を外す。current = [2]。":
      "Backtrack: remove value 4. current = [2].",
    "バックトラック: 値 2 を外す。current = []。":
      "Backtrack: remove value 2. current = [].",
    "値 3 を選択。current = [3]（残り 1 個）。":
      "Select value 3. current = [3] (1 remaining).",
    "値 4 を選択。current = [3, 4]（残り 0 個）。":
      "Select value 4. current = [3, 4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [3, 4]。":
      "Finished choosing k items. Record combination: [3, 4].",
    "バックトラック: 値 4 を外す。current = [3]。":
      "Backtrack: remove value 4. current = [3].",
    "バックトラック: 値 3 を外す。current = []。":
      "Backtrack: remove value 3. current = [].",
    "値 4 を選択。current = [4]（残り 1 個）。":
      "Select value 4. current = [4] (1 remaining).",
    "バックトラック: 値 4 を外す。current = []。":
      "Backtrack: remove value 4. current = [].",
    "すべての組み合わせを列挙した。": "All combinations have been enumerated.",
    "入力: 1〜5 から 3 個を選ぶ組み合わせを列挙する。":
      "Input: enumerate combinations choosing 3 numbers from 1 to 5.",
    "値 1 を選択。current = [1]（残り 2 個）。":
      "Select value 1. current = [1] (2 remaining).",
    "値 2 を選択。current = [1, 2]（残り 1 個）。":
      "Select value 2. current = [1, 2] (1 remaining).",
    "値 3 を選択。current = [1, 2, 3]（残り 0 個）。":
      "Select value 3. current = [1, 2, 3] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 2, 3]。":
      "Finished choosing k items. Record combination: [1, 2, 3].",
    "バックトラック: 値 3 を外す。current = [1, 2]。":
      "Backtrack: remove value 3. current = [1, 2].",
    "値 4 を選択。current = [1, 2, 4]（残り 0 個）。":
      "Select value 4. current = [1, 2, 4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 2, 4]。":
      "Finished choosing k items. Record combination: [1, 2, 4].",
    "バックトラック: 値 4 を外す。current = [1, 2]。":
      "Backtrack: remove value 4. current = [1, 2].",
    "値 5 を選択。current = [1, 2, 5]（残り 0 個）。":
      "Select value 5. current = [1, 2, 5] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 2, 5]。":
      "Finished choosing k items. Record combination: [1, 2, 5].",
    "バックトラック: 値 5 を外す。current = [1, 2]。":
      "Backtrack: remove value 5. current = [1, 2].",
    "値 3 を選択。current = [1, 3]（残り 1 個）。":
      "Select value 3. current = [1, 3] (1 remaining).",
    "値 4 を選択。current = [1, 3, 4]（残り 0 個）。":
      "Select value 4. current = [1, 3, 4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 3, 4]。":
      "Finished choosing k items. Record combination: [1, 3, 4].",
    "バックトラック: 値 4 を外す。current = [1, 3]。":
      "Backtrack: remove value 4. current = [1, 3].",
    "値 5 を選択。current = [1, 3, 5]（残り 0 個）。":
      "Select value 5. current = [1, 3, 5] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 3, 5]。":
      "Finished choosing k items. Record combination: [1, 3, 5].",
    "バックトラック: 値 5 を外す。current = [1, 3]。":
      "Backtrack: remove value 5. current = [1, 3].",
    "値 4 を選択。current = [1, 4]（残り 1 個）。":
      "Select value 4. current = [1, 4] (1 remaining).",
    "値 5 を選択。current = [1, 4, 5]（残り 0 個）。":
      "Select value 5. current = [1, 4, 5] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1, 4, 5]。":
      "Finished choosing k items. Record combination: [1, 4, 5].",
    "バックトラック: 値 5 を外す。current = [1, 4]。":
      "Backtrack: remove value 5. current = [1, 4].",
    "値 5 を選択。current = [1, 5]（残り 1 個）。":
      "Select value 5. current = [1, 5] (1 remaining).",
    "バックトラック: 値 5 を外す。current = [1]。":
      "Backtrack: remove value 5. current = [1].",
    "値 2 を選択。current = [2]（残り 2 個）。":
      "Select value 2. current = [2] (2 remaining).",
    "値 3 を選択。current = [2, 3]（残り 1 個）。":
      "Select value 3. current = [2, 3] (1 remaining).",
    "値 4 を選択。current = [2, 3, 4]（残り 0 個）。":
      "Select value 4. current = [2, 3, 4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [2, 3, 4]。":
      "Finished choosing k items. Record combination: [2, 3, 4].",
    "バックトラック: 値 4 を外す。current = [2, 3]。":
      "Backtrack: remove value 4. current = [2, 3].",
    "値 5 を選択。current = [2, 3, 5]（残り 0 個）。":
      "Select value 5. current = [2, 3, 5] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [2, 3, 5]。":
      "Finished choosing k items. Record combination: [2, 3, 5].",
    "バックトラック: 値 5 を外す。current = [2, 3]。":
      "Backtrack: remove value 5. current = [2, 3].",
    "値 4 を選択。current = [2, 4]（残り 1 個）。":
      "Select value 4. current = [2, 4] (1 remaining).",
    "値 5 を選択。current = [2, 4, 5]（残り 0 個）。":
      "Select value 5. current = [2, 4, 5] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [2, 4, 5]。":
      "Finished choosing k items. Record combination: [2, 4, 5].",
    "バックトラック: 値 5 を外す。current = [2, 4]。":
      "Backtrack: remove value 5. current = [2, 4].",
    "値 5 を選択。current = [2, 5]（残り 1 個）。":
      "Select value 5. current = [2, 5] (1 remaining).",
    "バックトラック: 値 5 を外す。current = [2]。":
      "Backtrack: remove value 5. current = [2].",
    "値 3 を選択。current = [3]（残り 2 個）。":
      "Select value 3. current = [3] (2 remaining).",
    "値 4 を選択。current = [3, 4]（残り 1 個）。":
      "Select value 4. current = [3, 4] (1 remaining).",
    "値 5 を選択。current = [3, 4, 5]（残り 0 個）。":
      "Select value 5. current = [3, 4, 5] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [3, 4, 5]。":
      "Finished choosing k items. Record combination: [3, 4, 5].",
    "バックトラック: 値 5 を外す。current = [3, 4]。":
      "Backtrack: remove value 5. current = [3, 4].",
    "値 5 を選択。current = [3, 5]（残り 1 個）。":
      "Select value 5. current = [3, 5] (1 remaining).",
    "バックトラック: 値 5 を外す。current = [3]。":
      "Backtrack: remove value 5. current = [3].",
    "値 4 を選択。current = [4]（残り 2 個）。":
      "Select value 4. current = [4] (2 remaining).",
    "値 5 を選択。current = [4, 5]（残り 1 個）。":
      "Select value 5. current = [4, 5] (1 remaining).",
    "バックトラック: 値 5 を外す。current = [4]。":
      "Backtrack: remove value 5. current = [4].",
    "値 5 を選択。current = [5]（残り 2 個）。":
      "Select value 5. current = [5] (2 remaining).",
    "バックトラック: 値 5 を外す。current = []。":
      "Backtrack: remove value 5. current = [].",
    "入力: 1〜3 から 3 個を選ぶ組み合わせを列挙する。":
      "Input: enumerate combinations choosing 3 numbers from 1 to 3.",
    "入力: 1〜4 から 1 個を選ぶ組み合わせを列挙する。":
      "Input: enumerate combinations choosing 1 number from 1 to 4.",
    "値 1 を選択。current = [1]（残り 0 個）。":
      "Select value 1. current = [1] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [1]。":
      "Finished choosing k items. Record combination: [1].",
    "値 2 を選択。current = [2]（残り 0 個）。":
      "Select value 2. current = [2] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [2]。":
      "Finished choosing k items. Record combination: [2].",
    "値 3 を選択。current = [3]（残り 0 個）。":
      "Select value 3. current = [3] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [3]。":
      "Finished choosing k items. Record combination: [3].",
    "値 4 を選択。current = [4]（残り 0 個）。":
      "Select value 4. current = [4] (0 remaining).",
    "k 個選び終わった。組み合わせを記録: [4]。":
      "Finished choosing k items. Record combination: [4].",
    "入力: 1〜2 から 2 個を選ぶ組み合わせを列挙する。":
      "Input: enumerate combinations choosing 2 numbers from 1 to 2.",
  },
  details: {},
};

