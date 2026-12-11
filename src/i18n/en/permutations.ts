import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Enumerate All Permutations",
  summary:
    "Build permutations by choosing one remaining candidate at a time while tracking which elements are used.",
  pattern: "Backtracking (Permutations)",
  problem:
    "Given a sequence of distinct integers, enumerate all of its permutations. The order of permutations is arbitrary, but here we output them in an order close to lexicographic order.",
  inputSpec:
    'A comma-separated sequence of integers (e.g., "1, 2, 3"). No duplicates; 1 to 4 elements assumed.',
  outputSpec:
    "List all permutations separated by spaces (e.g., [1, 2, 3] [1, 3, 2] ...).",
  constraints: [
    "1 ≤ number of elements ≤ 4 (kept small for visualization)",
    "Each element is an integer from 1 to 4",
    "No duplicates",
  ],
  applicability: [
    "When you want to try every possible ordering",
    "When you need an exhaustive search that uses every element",
  ],
  counterexamples: [
    "When the number of elements is large, it explodes as n!",
    "When there are duplicate elements, removing duplicate permutations requires extra handling",
  ],
  insight:
    "Choose one element in depth-first order, mark it as used, and proceed to the next depth. When you reach a leaf, record it as one permutation; when backtracking, unmark it and try other choices.",
  pitfalls: [
    "Forgetting to set/unset the used flag prevents correct enumeration",
    "Pushing the shared current array into result without copying makes its contents change",
  ],
  tags: ["Backtracking", "Permutation", "DFS", "used"],
  presets: ["Basic", "2 elements", "1 element"],
  cases: ["Basic", "2 elements", "1 element", "3 elements"],
  complexityNote:
    "There are n! permutations, and each generation takes time for copying, etc.",
  bruteForceName: "",
  bruteForce: "",
  steps: {
    "入力を読み込む。使用済み配列で残り候補を管理しながら順列を作る。":
      "Read the input. Build permutations while managing remaining candidates with a used array.",
    "DFS を開始する。": "Start DFS.",
    "インデックス 0（値 1）を選択。current = [1]。":
      "Select index 0 (value 1). current = [1].",
    "インデックス 0（値 1）は使用済みなのでスキップ。":
      "Index 0 (value 1) is already used, so skip it.",
    "インデックス 1（値 2）を選択。current = [1, 2]。":
      "Select index 1 (value 2). current = [1, 2].",
    "インデックス 1（値 2）は使用済みなのでスキップ。":
      "Index 1 (value 2) is already used, so skip it.",
    "インデックス 2（値 3）を選択。current = [1, 2, 3]。":
      "Select index 2 (value 3). current = [1, 2, 3].",
    "深さ 3 に到達。1つの順列が完成: [1, 2, 3]。":
      "Reached depth 3. One permutation is complete: [1, 2, 3].",
    "バックトラック: 値 3 を取り消す。current = [1, 2]。":
      "Backtrack: undo value 3. current = [1, 2].",
    "バックトラック: 値 2 を取り消す。current = [1]。":
      "Backtrack: undo value 2. current = [1].",
    "インデックス 2（値 3）を選択。current = [1, 3]。":
      "Select index 2 (value 3). current = [1, 3].",
    "インデックス 1（値 2）を選択。current = [1, 3, 2]。":
      "Select index 1 (value 2). current = [1, 3, 2].",
    "深さ 3 に到達。1つの順列が完成: [1, 3, 2]。":
      "Reached depth 3. One permutation is complete: [1, 3, 2].",
    "バックトラック: 値 2 を取り消す。current = [1, 3]。":
      "Backtrack: undo value 2. current = [1, 3].",
    "インデックス 2（値 3）は使用済みなのでスキップ。":
      "Index 2 (value 3) is already used, so skip it.",
    "バックトラック: 値 3 を取り消す。current = [1]。":
      "Backtrack: undo value 3. current = [1].",
    "バックトラック: 値 1 を取り消す。current = []。":
      "Backtrack: undo value 1. current = [].",
    "インデックス 1（値 2）を選択。current = [2]。":
      "Select index 1 (value 2). current = [2].",
    "インデックス 0（値 1）を選択。current = [2, 1]。":
      "Select index 0 (value 1). current = [2, 1].",
    "インデックス 2（値 3）を選択。current = [2, 1, 3]。":
      "Select index 2 (value 3). current = [2, 1, 3].",
    "深さ 3 に到達。1つの順列が完成: [2, 1, 3]。":
      "Reached depth 3. One permutation is complete: [2, 1, 3].",
    "バックトラック: 値 3 を取り消す。current = [2, 1]。":
      "Backtrack: undo value 3. current = [2, 1].",
    "バックトラック: 値 1 を取り消す。current = [2]。":
      "Backtrack: undo value 1. current = [2].",
    "インデックス 2（値 3）を選択。current = [2, 3]。":
      "Select index 2 (value 3). current = [2, 3].",
    "インデックス 0（値 1）を選択。current = [2, 3, 1]。":
      "Select index 0 (value 1). current = [2, 3, 1].",
    "深さ 3 に到達。1つの順列が完成: [2, 3, 1]。":
      "Reached depth 3. One permutation is complete: [2, 3, 1].",
    "バックトラック: 値 1 を取り消す。current = [2, 3]。":
      "Backtrack: undo value 1. current = [2, 3].",
    "バックトラック: 値 3 を取り消す。current = [2]。":
      "Backtrack: undo value 3. current = [2].",
    "バックトラック: 値 2 を取り消す。current = []。":
      "Backtrack: undo value 2. current = [].",
    "インデックス 2（値 3）を選択。current = [3]。":
      "Select index 2 (value 3). current = [3].",
    "インデックス 0（値 1）を選択。current = [3, 1]。":
      "Select index 0 (value 1). current = [3, 1].",
    "インデックス 1（値 2）を選択。current = [3, 1, 2]。":
      "Select index 1 (value 2). current = [3, 1, 2].",
    "深さ 3 に到達。1つの順列が完成: [3, 1, 2]。":
      "Reached depth 3. One permutation is complete: [3, 1, 2].",
    "バックトラック: 値 2 を取り消す。current = [3, 1]。":
      "Backtrack: undo value 2. current = [3, 1].",
    "バックトラック: 値 1 を取り消す。current = [3]。":
      "Backtrack: undo value 1. current = [3].",
    "インデックス 1（値 2）を選択。current = [3, 2]。":
      "Select index 1 (value 2). current = [3, 2].",
    "インデックス 0（値 1）を選択。current = [3, 2, 1]。":
      "Select index 0 (value 1). current = [3, 2, 1].",
    "深さ 3 に到達。1つの順列が完成: [3, 2, 1]。":
      "Reached depth 3. One permutation is complete: [3, 2, 1].",
    "バックトラック: 値 1 を取り消す。current = [3, 2]。":
      "Backtrack: undo value 1. current = [3, 2].",
    "バックトラック: 値 2 を取り消す。current = [3]。":
      "Backtrack: undo value 2. current = [3].",
    "バックトラック: 値 3 を取り消す。current = []。":
      "Backtrack: undo value 3. current = [].",
    "すべての順列を列挙した。": "All permutations have been enumerated.",
    "深さ 2 に到達。1つの順列が完成: [1, 2]。":
      "Reached depth 2. One permutation is complete: [1, 2].",
    "深さ 2 に到達。1つの順列が完成: [2, 1]。":
      "Reached depth 2. One permutation is complete: [2, 1].",
    "深さ 1 に到達。1つの順列が完成: [1]。":
      "Reached depth 1. One permutation is complete: [1].",
    "インデックス 0（値 2）を選択。current = [2]。":
      "Select index 0 (value 2). current = [2].",
    "インデックス 0（値 2）は使用済みなのでスキップ。":
      "Index 0 (value 2) is already used, so skip it.",
    "インデックス 1（値 3）を選択。current = [2, 3]。":
      "Select index 1 (value 3). current = [2, 3].",
    "インデックス 1（値 3）は使用済みなのでスキップ。":
      "Index 1 (value 3) is already used, so skip it.",
    "インデックス 2（値 4）を選択。current = [2, 3, 4]。":
      "Select index 2 (value 4). current = [2, 3, 4].",
    "深さ 3 に到達。1つの順列が完成: [2, 3, 4]。":
      "Reached depth 3. One permutation is complete: [2, 3, 4].",
    "バックトラック: 値 4 を取り消す。current = [2, 3]。":
      "Backtrack: undo value 4. current = [2, 3].",
    "インデックス 2（値 4）を選択。current = [2, 4]。":
      "Select index 2 (value 4). current = [2, 4].",
    "インデックス 1（値 3）を選択。current = [2, 4, 3]。":
      "Select index 1 (value 3). current = [2, 4, 3].",
    "深さ 3 に到達。1つの順列が完成: [2, 4, 3]。":
      "Reached depth 3. One permutation is complete: [2, 4, 3].",
    "バックトラック: 値 3 を取り消す。current = [2, 4]。":
      "Backtrack: undo value 3. current = [2, 4].",
    "インデックス 2（値 4）は使用済みなのでスキップ。":
      "Index 2 (value 4) is already used, so skip it.",
    "バックトラック: 値 4 を取り消す。current = [2]。":
      "Backtrack: undo value 4. current = [2].",
    "インデックス 1（値 3）を選択。current = [3]。":
      "Select index 1 (value 3). current = [3].",
    "インデックス 0（値 2）を選択。current = [3, 2]。":
      "Select index 0 (value 2). current = [3, 2].",
    "インデックス 2（値 4）を選択。current = [3, 2, 4]。":
      "Select index 2 (value 4). current = [3, 2, 4].",
    "深さ 3 に到達。1つの順列が完成: [3, 2, 4]。":
      "Reached depth 3. One permutation is complete: [3, 2, 4].",
    "バックトラック: 値 4 を取り消す。current = [3, 2]。":
      "Backtrack: undo value 4. current = [3, 2].",
    "インデックス 2（値 4）を選択。current = [3, 4]。":
      "Select index 2 (value 4). current = [3, 4].",
    "インデックス 0（値 2）を選択。current = [3, 4, 2]。":
      "Select index 0 (value 2). current = [3, 4, 2].",
    "深さ 3 に到達。1つの順列が完成: [3, 4, 2]。":
      "Reached depth 3. One permutation is complete: [3, 4, 2].",
    "バックトラック: 値 2 を取り消す。current = [3, 4]。":
      "Backtrack: undo value 2. current = [3, 4].",
    "バックトラック: 値 4 を取り消す。current = [3]。":
      "Backtrack: undo value 4. current = [3].",
    "インデックス 2（値 4）を選択。current = [4]。":
      "Select index 2 (value 4). current = [4].",
    "インデックス 0（値 2）を選択。current = [4, 2]。":
      "Select index 0 (value 2). current = [4, 2].",
    "インデックス 1（値 3）を選択。current = [4, 2, 3]。":
      "Select index 1 (value 3). current = [4, 2, 3].",
    "深さ 3 に到達。1つの順列が完成: [4, 2, 3]。":
      "Reached depth 3. One permutation is complete: [4, 2, 3].",
    "バックトラック: 値 3 を取り消す。current = [4, 2]。":
      "Backtrack: undo value 3. current = [4, 2].",
    "バックトラック: 値 2 を取り消す。current = [4]。":
      "Backtrack: undo value 2. current = [4].",
    "インデックス 1（値 3）を選択。current = [4, 3]。":
      "Select index 1 (value 3). current = [4, 3].",
    "インデックス 0（値 2）を選択。current = [4, 3, 2]。":
      "Select index 0 (value 2). current = [4, 3, 2].",
    "深さ 3 に到達。1つの順列が完成: [4, 3, 2]。":
      "Reached depth 3. One permutation is complete: [4, 3, 2].",
    "バックトラック: 値 2 を取り消す。current = [4, 3]。":
      "Backtrack: undo value 2. current = [4, 3].",
    "バックトラック: 値 3 を取り消す。current = [4]。":
      "Backtrack: undo value 3. current = [4].",
    "バックトラック: 値 4 を取り消す。current = []。":
      "Backtrack: undo value 4. current = [].",
  },
  details: {},
};

