import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the subsets (power set) lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Enumerate All Subsets (Power Set)",
  "summary": "Extend by \"include / exclude\" for each element, building every subset in order starting from the empty set.",
  "pattern": "Iterative extension (power set)",
  "problem": "Given a sequence of integers with no duplicates, enumerate all of its subsets (the power set). The order does not matter, but here we output them in an easy-to-follow order.",
  "inputSpec": "A comma-separated sequence of integers (e.g. \"1, 2, 3\"). No duplicates, 1–4 elements expected.",
  "outputSpec": "Output all subsets separated by spaces. Each subset is written in the form [1, 2] (e.g. [] [1] [2] [1, 2] ...).",
  "constraints": [
    "1 ≤ number of elements ≤ 4 (kept small for visualization)",
    "Each element is an integer from 1 to 4",
    "No duplicates"
  ],
  "applicability": [
    "When you want to enumerate all subsets.",
    "When you want to explore the state space by the binary choice \"include / exclude\" for each element."
  ],
  "counterexamples": [
    "When the number of elements is large (20 or more), the number of subsets explodes to 2^n and it is not practical.",
    "When there are duplicate elements, separate duplicate handling is needed (this lesson assumes no duplicates)."
  ],
  "insight": "Starting from the empty set and adding elements one by one, for each existing subset you get a new subset by appending that element. Repeating this enumerates every subset with no omissions.",
  "pitfalls": [
    "The output order changes depending on the order in which elements are added, so the implementation may need to match the expected order.",
    "When implementing recursively, be careful about how copies are handled (shared references)."
  ],
  "tags": [
    "Subsets",
    "Power set",
    "Iteration",
    "Include / exclude"
  ],
  "presets": [
    "Basic",
    "2 elements",
    "1 element"
  ],
  "cases": [
    "Basic",
    "2 elements",
    "1 element",
    "3 elements, different order"
  ],
  "complexityNote": "There are 2^n subsets, each of length at most n",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "入力を読み込む。部分集合を空集合から順に作っていく。": "Read the input. We will build the subsets in order, starting from the empty set.",
    "まず空集合 [] を結果に入れる。": "First, put the empty set [] into the result.",
    "要素 1 を追加する: 既存の各部分集合に 1 を付け足して新しい部分集合を作る。": "Add element 1: for each existing subset, append 1 to create a new subset.",
    "要素 2 を追加する: 既存の各部分集合に 2 を付け足して新しい部分集合を作る。": "Add element 2: for each existing subset, append 2 to create a new subset.",
    "要素 3 を追加する: 既存の各部分集合に 3 を付け足して新しい部分集合を作る。": "Add element 3: for each existing subset, append 3 to create a new subset.",
    "すべての要素を処理した。全ての部分集合が列挙された。": "All elements have been processed. Every subset has been enumerated.",
    "要素 4 を追加する: 既存の各部分集合に 4 を付け足して新しい部分集合を作る。": "Add element 4: for each existing subset, append 4 to create a new subset."
  },
  "details": {
    "既存 1 個にそれぞれ 1 を追加して 1 個を作り、合計 2 個になる。": "Add 1 to each of the 1 existing subset to create 1 new subset, for a total of 2.",
    "既存 2 個にそれぞれ 2 を追加して 2 個を作り、合計 4 個になる。": "Add 2 to each of the 2 existing subsets to create 2 new subsets, for a total of 4.",
    "既存 4 個にそれぞれ 3 を追加して 4 個を作り、合計 8 個になる。": "Add 3 to each of the 4 existing subsets to create 4 new subsets, for a total of 8.",
    "既存 1 個にそれぞれ 2 を追加して 1 個を作り、合計 2 個になる。": "Add 2 to each of the 1 existing subset to create 1 new subset, for a total of 2.",
    "既存 2 個にそれぞれ 3 を追加して 2 個を作り、合計 4 個になる。": "Add 3 to each of the 2 existing subsets to create 2 new subsets, for a total of 4.",
    "既存 4 個にそれぞれ 4 を追加して 4 個を作り、合計 8 個になる。": "Add 4 to each of the 4 existing subsets to create 4 new subsets, for a total of 8."
  }
}
