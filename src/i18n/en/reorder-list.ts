import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the reorder-list lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Reorder List",
  "summary": "Split the list in half at the middle, reverse the second half, then merge the two halves alternately to produce L0→Ln→L1→Ln-1….",
  "pattern": "Middle + reversal + merge",
  "problem": "You are given a singly linked list L0→L1→…→Ln-1. Without changing node values, reorder it into L0→Ln-1→L1→Ln-2→…\n\nFind the middle, reverse the second half, and weave the two halves together alternately.",
  "inputSpec": "List the node values separated by spaces or commas. Example: 1, 2, 3, 4",
  "outputSpec": "Return the reordered values separated by spaces. Example: 1 4 2 3",
  "constraints": [
    "0 ≤ number of nodes ≤ 10",
    "Values are integers"
  ],
  "applicability": [
    "You want to take elements alternately from the front and the back of a list.",
    "You can combine the basic operations of finding the middle (slow/fast), reversing, and merging."
  ],
  "counterexamples": [
    "For an array you can reorder directly by index, so this three-stage approach is unnecessary.",
    "If you need many random-access operations, a linked list itself is a poor fit."
  ],
  "insight": "The target order takes alternately from \"the front of the first half\" and \"the back of the second half.\" To take from the back of the second half, reverse the second half so you can take from its front. That is why it becomes the three stages: \"split at the middle → reverse the second half → merge alternately.\"",
  "pitfalls": [
    "When cutting at the middle, set the tail of the first half's next to null to break the loop (important conceptually).",
    "The second half is the same length as the first half or one shorter. Be careful with the merge-loop condition.",
    "Depending on how you stop slow/fast, the middle position shifts. If you want the first half to be longer, stop when fast can no longer advance two steps."
  ],
  "tags": [
    "Linked List",
    "Two Pointers",
    "Reversal",
    "Merge"
  ],
  "presets": [
    "Even count",
    "Odd count",
    "2 elements"
  ],
  "cases": [
    "Even count",
    "Odd count",
    "2 elements",
    "1 element"
  ],
  "complexityNote": "Finding the middle, reversing, and merging are all linear scans, using only extra pointers.",
  "bruteForceName": "Copy into an array and fill from both ends",
  "bruteForce": "Copy the values into an array and reorder alternately using left and right indices. It is simple but uses O(n) extra memory.",
  "steps": {
    "ステップ1: slow/fast で中点を探す。slow を1歩、fast を2歩進める。": "Step 1: Find the middle with slow/fast. Move slow by 1 step and fast by 2 steps.",
    "slow=2, fast=3 に進んだ。fast がまだ進めるか確認。": "Moved to slow=2, fast=3. Check whether fast can still advance.",
    "中点は index 1（値 2）。ここから後半を切り離して反転する。": "The middle is index 1 (value 2). Split off the second half from here and reverse it.",
    "後半 [3, 4] を反転して [4, 3] にする。": "Reverse the second half [3, 4] into [4, 3].",
    "前半から 1 を追加する。": "Append 1 from the first half.",
    "後半（反転）から 4 を追加する。": "Append 4 from the second half (reversed).",
    "前半から 2 を追加する。": "Append 2 from the first half.",
    "後半（反転）から 3 を追加する。": "Append 3 from the second half (reversed).",
    "交互に併合完了。結果は「1 4 2 3」。": "Alternating merge complete. The result is \"1 4 2 3\".",
    "slow=3, fast=5 に進んだ。fast がまだ進めるか確認。": "Moved to slow=3, fast=5. Check whether fast can still advance.",
    "中点は index 2（値 3）。ここから後半を切り離して反転する。": "The middle is index 2 (value 3). Split off the second half from here and reverse it.",
    "後半 [4, 5] を反転して [5, 4] にする。": "Reverse the second half [4, 5] into [5, 4].",
    "後半（反転）から 5 を追加する。": "Append 5 from the second half (reversed).",
    "前半から 3 を追加する。": "Append 3 from the first half.",
    "交互に併合完了。結果は「1 5 2 4 3」。": "Alternating merge complete. The result is \"1 5 2 4 3\".",
    "中点は index 0（値 1）。ここから後半を切り離して反転する。": "The middle is index 0 (value 1). Split off the second half from here and reverse it.",
    "後半 [2] を反転して [2] にする。": "Reverse the second half [2] into [2].",
    "後半（反転）から 2 を追加する。": "Append 2 from the second half (reversed).",
    "交互に併合完了。結果は「1 2」。": "Alternating merge complete. The result is \"1 2\".",
    "要素が0個または1個なので、そのまま。": "There are 0 or 1 elements, so leave it as is."
  },
  "details": {}
}
