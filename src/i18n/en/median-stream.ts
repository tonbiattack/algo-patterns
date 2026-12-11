import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the median-stream lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find Median from Data Stream",
  "summary": "Balance a lower side (max-heap) and an upper side (min-heap) so the median can always be obtained in O(log n).",
  "pattern": "Two Heaps",
  "problem": "Integers are given one by one. At each point, find the median of all numbers given so far. The input is a comma-separated list of integers. The output is the median at each point, separated by commas.",
  "inputSpec": "Enter a comma-separated list of integers. Example: 5, 3, 8, 1, 9",
  "outputSpec": "Return the median at each point (after the 1st addition, after the 2nd addition, ...) separated by commas. Example: 5, 4, 5, 4, 5",
  "constraints": [
    "1 ≤ array length ≤ 10^4 (the lesson examples are small)"
  ],
  "applicability": [
    "You want to compute the median dynamically when data arrives as a stream.",
    "You want to find the middle value in O(log n)."
  ],
  "counterexamples": [
    "For a small array it is fine to sort every time, but that is inefficient for a stream.",
    "When the median becomes a decimal (an even count), you need to return the average."
  ],
  "insight": "The lower heap keeps the smaller half (its maximum is a median candidate), and the upper heap keeps the larger half (its minimum is a median candidate). After adding an element, adjust so the size difference never becomes 2 or more. In the diagram, the contents of lower / upper are shown sorted (different from the internal array order of a heap).",
  "pitfalls": [
    "The definition of the median differs for odd and even counts (odd: the middle, even: the average of the two middle values).",
    "If you forget to rebalance the heaps, you cannot get the median."
  ],
  "tags": [
    "Two Heaps",
    "Median",
    "Stream"
  ],
  "presets": [
    "Basic",
    "Ascending",
    "Descending",
    "Example"
  ],
  "cases": [
    "Basic",
    "Ascending",
    "Descending",
    "Example"
  ],
  "complexityNote": "Each element insertion takes O(log n) heap operations.",
  "bruteForceName": "Sort every time and take the median",
  "bruteForce": "Sort the whole list every time an element is added. Inefficient.",
  "steps": {
    "下側ヒープ lower（最大ヒープ相当）と上側ヒープ upper（最小ヒープ相当）を用意する。中央値は lower の最大と upper の最小から求める。": "Prepare a lower heap (equivalent to a max-heap) and an upper heap (equivalent to a min-heap). The median is computed from the maximum of lower and the minimum of upper.",
    "val=5 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=5 to the lower side and sort the lower side in descending order (largest first).",
    "ヒープの先頭（下側の最大 5）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 5) to the upper heap.",
    "上側が多くなったので、上側の最小 5 を下側へ戻して釣り合いを取る。": "The upper side has more elements, so move the upper side's minimum, 5, back to the lower side to rebalance.",
    "現在の中央値は 5。これまでの中央値列: 5。": "The current median is 5. Medians so far: 5.",
    "val=3 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=3 to the lower side and sort the lower side in descending order (largest first).",
    "現在の中央値は 4。これまでの中央値列: 5, 4。": "The current median is 4. Medians so far: 5, 4.",
    "val=8 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=8 to the lower side and sort the lower side in descending order (largest first).",
    "ヒープの先頭（下側の最大 8）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 8) to the upper heap.",
    "現在の中央値は 5。これまでの中央値列: 5, 4, 5。": "The current median is 5. Medians so far: 5, 4, 5.",
    "val=1 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=1 to the lower side and sort the lower side in descending order (largest first).",
    "現在の中央値は 4。これまでの中央値列: 5, 4, 5, 4。": "The current median is 4. Medians so far: 5, 4, 5, 4.",
    "val=9 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=9 to the lower side and sort the lower side in descending order (largest first).",
    "ヒープの先頭（下側の最大 9）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 9) to the upper heap.",
    "現在の中央値は 5。これまでの中央値列: 5, 4, 5, 4, 5。": "The current median is 5. Medians so far: 5, 4, 5, 4, 5.",
    "ヒープの先頭（下側の最大 1）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 1) to the upper heap.",
    "上側が多くなったので、上側の最小 1 を下側へ戻して釣り合いを取る。": "The upper side has more elements, so move the upper side's minimum, 1, back to the lower side to rebalance.",
    "現在の中央値は 1。これまでの中央値列: 1。": "The current median is 1. Medians so far: 1.",
    "val=2 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=2 to the lower side and sort the lower side in descending order (largest first).",
    "ヒープの先頭（下側の最大 2）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 2) to the upper heap.",
    "現在の中央値は 1.5。これまでの中央値列: 1, 1.5。": "The current median is 1.5. Medians so far: 1, 1.5.",
    "ヒープの先頭（下側の最大 3）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 3) to the upper heap.",
    "上側が多くなったので、上側の最小 2 を下側へ戻して釣り合いを取る。": "The upper side has more elements, so move the upper side's minimum, 2, back to the lower side to rebalance.",
    "現在の中央値は 2。これまでの中央値列: 1, 1.5, 2。": "The current median is 2. Medians so far: 1, 1.5, 2.",
    "val=4 を下側に追加し、下側を降順ソート（最大を先頭に）する。": "Add val=4 to the lower side and sort the lower side in descending order (largest first).",
    "ヒープの先頭（下側の最大 4）を上側ヒープへ移す。": "Move the top of the heap (the lower side's maximum, 4) to the upper heap.",
    "現在の中央値は 2.5。これまでの中央値列: 1, 1.5, 2, 2.5。": "The current median is 2.5. Medians so far: 1, 1.5, 2, 2.5.",
    "上側が多くなったので、上側の最小 4 を下側へ戻して釣り合いを取る。": "The upper side has more elements, so move the upper side's minimum, 4, back to the lower side to rebalance.",
    "現在の中央値は 4。これまでの中央値列: 4。": "The current median is 4. Medians so far: 4.",
    "現在の中央値は 3.5。これまでの中央値列: 4, 3.5。": "The current median is 3.5. Medians so far: 4, 3.5.",
    "上側が多くなったので、上側の最小 3 を下側へ戻して釣り合いを取る。": "The upper side has more elements, so move the upper side's minimum, 3, back to the lower side to rebalance.",
    "現在の中央値は 3。これまでの中央値列: 4, 3.5, 3。": "The current median is 3. Medians so far: 4, 3.5, 3.",
    "現在の中央値は 2.5。これまでの中央値列: 4, 3.5, 3, 2.5。": "The current median is 2.5. Medians so far: 4, 3.5, 3, 2.5."
  },
  "details": {}
}
