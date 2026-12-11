import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Merge Two Sorted Arrays",
  summary:
    "Compare the fronts with two pointers, take the smaller one, and merge them into one array.",
  pattern: "Two Pointers — Merge",
  problem:
    "You are given two integer arrays A and B sorted in ascending order. Return a single array containing all elements of both, sorted in ascending order. Use the fact that A and B are already sorted.",
  inputSpec:
    "Give arrays A and B on one line separated by \"|\". An empty array can be written as \"-\". Example: 1, 3, 5 | 2, 4, 6",
  outputSpec:
    "Return the merged array as a JSON-style string (e.g., [1, 2, 3, 4, 5, 6]).",
  constraints: [
    "0 ≤ A.length, B.length ≤ 10^4 (up to 10 elements each in the diagram)",
    "A and B are each sorted in ascending order",
    "Elements are integers (negatives allowed)",
  ],
  applicability: [
    "Both inputs are already sorted and you want to combine them while preserving order.",
    "You can determine the next smallest element by looking at the fronts (the merge step of merge sort).",
    "You want to finish in linear time without extra random access or sorting.",
  ],
  counterexamples: [
    "If the inputs are not sorted, you need to sort them first or use a different method.",
    "For in-place problems that write one array back into the tail region of the other, you need to fill from the back.",
  ],
  insight:
    "Since both are ascending, the next smallest candidate is always either A[i] or B[j]. If you output the smaller one, the same condition holds for the rest, so you can merge the whole thing in a single pass.",
  pitfalls: [
    "Once one side is exhausted, you can append the rest of the other side without comparisons.",
    "Which one you output first when values are equal changes stability (this implementation prefers A).",
    "Check the boundary condition of whether empty arrays are allowed as input.",
  ],
  tags: ["Two Pointers", "Array", "Merge"],
  presets: ["Basic", "One side empty", "No overlap"],
  cases: ["Basic", "One side empty", "With duplicates", "No overlap"],
  complexityNote:
    "n, m are the lengths of the arrays. Extra space is needed for the output array.",
  bruteForceName: "Concatenate then sort",
  bruteForce:
    "Concatenate the two and apply a general sort. This does not use the fact that the inputs are already sorted.",
  steps: {
    "結果を入れる空の配列 merged を用意する。":
      "Prepare an empty array merged to hold the result.",
    "A[0]=1 と B[0]=2 を比べる。": "Compare A[0]=1 and B[0]=2.",
    "A[i] の方が小さい（同じなら A を優先）ので merged に追加する。":
      "A[i] is smaller (prefer A on a tie), so append it to merged.",
    "i を進める。": "Advance i.",
    "A[1]=3 と B[0]=2 を比べる。": "Compare A[1]=3 and B[0]=2.",
    "B[j] の方が小さいので merged に追加する。":
      "B[j] is smaller, so append it to merged.",
    "j を進める。": "Advance j.",
    "A[1]=3 と B[1]=4 を比べる。": "Compare A[1]=3 and B[1]=4.",
    "A[2]=5 と B[1]=4 を比べる。": "Compare A[2]=5 and B[1]=4.",
    "A[2]=5 と B[2]=6 を比べる。": "Compare A[2]=5 and B[2]=6.",
    "B の残り 6 をそのまま merged に追加する。":
      "Append the remaining B element 6 to merged as is.",
    "両方の要素を使い切ったので merged が答え。":
      "Both sides are exhausted, so merged is the answer.",
    "B の残り 1 をそのまま merged に追加する。":
      "Append the remaining B element 1 to merged as is.",
    "B の残り 2 をそのまま merged に追加する。":
      "Append the remaining B element 2 to merged as is.",
    "B の残り 3 をそのまま merged に追加する。":
      "Append the remaining B element 3 to merged as is.",
    "A[0]=1 と B[0]=5 を比べる。": "Compare A[0]=1 and B[0]=5.",
    "A[1]=2 と B[0]=5 を比べる。": "Compare A[1]=2 and B[0]=5.",
    "B の残り 5 をそのまま merged に追加する。":
      "Append the remaining B element 5 to merged as is.",
    "B の残り 7 をそのまま merged に追加する。":
      "Append the remaining B element 7 to merged as is.",
    "A[1]=2 と B[0]=2 を比べる。": "Compare A[1]=2 and B[0]=2.",
    "A[2]=2 と B[0]=2 を比べる。": "Compare A[2]=2 and B[0]=2.",
    "A[0]=4 と B[0]=1 を比べる。": "Compare A[0]=4 and B[0]=1.",
    "A[0]=4 と B[1]=2 を比べる。": "Compare A[0]=4 and B[1]=2.",
    "A の残り 4 をそのまま merged に追加する。":
      "Append the remaining A element 4 to merged as is.",
    "A の残り 5 をそのまま merged に追加する。":
      "Append the remaining A element 5 to merged as is.",
  },
  details: {},
};

