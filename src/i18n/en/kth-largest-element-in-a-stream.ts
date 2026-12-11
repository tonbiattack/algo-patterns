import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Kth Largest Element in a Stream lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Kth Largest Element in a Stream",
  "summary": "Keep only the k largest values in a min-heap. The root is always the \"kth largest value\".",
  "pattern": "Min-heap of size k",
  "problem": "You are given an integer k, an initial array, and operations add(val) / kth(). Each time a value is added to the stream, return the kth largest value at that moment. kth() returns the current kth largest value.",
  "inputSpec": "Format: \"k | initial array | operations...\". Operations are add value / kth. Example: 3 | 4,5,8,2 | add 3 | add 5 | add 10 | kth",
  "outputSpec": "Return the kth largest value after each operation, comma-separated.",
  "constraints": [
    "1 ≤ k ≤ 20 (in examples)",
    "Initial array length ≤ 20",
    "Number of operations ≤ 12",
    "Values are integers"
  ],
  "applicability": [
    "You want to know the boundary of the \"top k\" while data is added sequentially.",
    "You do not want to sort the whole set every time.",
    "You need only the kth largest value (not the full ranking)."
  ],
  "counterexamples": [
    "For the kth smallest value you need a max-heap / different management.",
    "If you need both sides like the median, use Two Heaps.",
    "If k is close to the array length and you need the full order, sorting is enough."
  ],
  "insight": "You only want the k largest values. Put them into a min-heap and, when the size exceeds k, remove the minimum (the smallest among those k largest); the heap always keeps only the k largest. Then the root is the kth largest value.",
  "pitfalls": [
    "Using a max-heap would keep all elements and defeat the purpose (the point is a min-heap of size k).",
    "After each add, check whether it exceeds k and discard if so.",
    "Process the initial array by the same rule as add."
  ],
  "tags": [
    "Heap",
    "Stream",
    "Priority Queue"
  ],
  "presets": [
    "Basic",
    "k=1",
    "Duplicates"
  ],
  "cases": [
    "Basic",
    "k=1",
    "Duplicates"
  ],
  "complexityNote": "Heap operations are logarithmic in the heap size k.",
  "bruteForceName": "Sort every time",
  "bruteForce": "Sort everything after each addition and take the kth. Waste grows as elements increase.",
  "steps": {
    "サイズ 3 の最小ヒープを用意する。ヒープの根が「k 番目に大きい値」になる。": "Prepare a min-heap of size 3. The heap root becomes the \"kth largest value\".",
    "初期値 4 を追加。 サイズは 1（k 以下）。": "Add initial value 4. Size is 1 (≤ k).",
    "初期値 5 を追加。 サイズは 2（k 以下）。": "Add initial value 5. Size is 2 (≤ k).",
    "初期値 8 を追加。 サイズは 3（k 以下）。": "Add initial value 8. Size is 3 (≤ k).",
    "初期値 2 を追加。 サイズが 3 を超えたので最小 2 を捨てる。": "Add initial value 2. Size exceeded 3, so remove the minimum 2.",
    "add 3 を追加。 サイズが 3 を超えたので最小 3 を捨てる。": "Add 3. Size exceeded 3, so remove the minimum 3.",
    "add(3) の結果、現在の k 番目に大きい値は 4。": "After add(3), the current kth largest value is 4.",
    "add 5 を追加。 サイズが 3 を超えたので最小 4 を捨てる。": "Add 5. Size exceeded 3, so remove the minimum 4.",
    "add(5) の結果、現在の k 番目に大きい値は 5。": "After add(5), the current kth largest value is 5.",
    "add 10 を追加。 サイズが 3 を超えたので最小 5 を捨てる。": "Add 10. Size exceeded 3, so remove the minimum 5.",
    "add(10) の結果、現在の k 番目に大きい値は 5。": "After add(10), the current kth largest value is 5.",
    "add 9 を追加。 サイズが 3 を超えたので最小 5 を捨てる。": "Add 9. Size exceeded 3, so remove the minimum 5.",
    "add(9) の結果、現在の k 番目に大きい値は 8。": "After add(9), the current kth largest value is 8.",
    "add 4 を追加。 サイズが 3 を超えたので最小 4 を捨てる。": "Add 4. Size exceeded 3, so remove the minimum 4.",
    "add(4) の結果、現在の k 番目に大きい値は 8。": "After add(4), the current kth largest value is 8.",
    "完了。出力: 4, 5, 5, 8, 8。": "Done. Output: 4, 5, 5, 8, 8.",
    "サイズ 1 の最小ヒープを用意する。ヒープの根が「k 番目に大きい値」になる。": "Prepare a min-heap of size 1. The heap root becomes the \"kth largest value\".",
    "add 5 を追加。 サイズは 1（k 以下）。": "Add 5. Size is 1 (≤ k).",
    "add 2 を追加。 サイズが 1 を超えたので最小 2 を捨てる。": "Add 2. Size exceeded 1, so remove the minimum 2.",
    "add(2) の結果、現在の k 番目に大きい値は 5。": "After add(2), the current kth largest value is 5.",
    "add 8 を追加。 サイズが 1 を超えたので最小 5 を捨てる。": "Add 8. Size exceeded 1, so remove the minimum 5.",
    "add(8) の結果、現在の k 番目に大きい値は 8。": "After add(8), the current kth largest value is 8.",
    "add 1 を追加。 サイズが 1 を超えたので最小 1 を捨てる。": "Add 1. Size exceeded 1, so remove the minimum 1.",
    "add(1) の結果、現在の k 番目に大きい値は 8。": "After add(1), the current kth largest value is 8.",
    "完了。出力: 5, 5, 8, 8。": "Done. Output: 5, 5, 8, 8.",
    "サイズ 2 の最小ヒープを用意する。ヒープの根が「k 番目に大きい値」になる。": "Prepare a min-heap of size 2. The heap root becomes the \"kth largest value\".",
    "初期値 0 を追加。 サイズは 1（k 以下）。": "Add initial value 0. Size is 1 (≤ k).",
    "add -1 を追加。 サイズは 2（k 以下）。": "Add -1. Size is 2 (≤ k).",
    "add(-1) の結果、現在の k 番目に大きい値は -1。": "After add(-1), the current kth largest value is -1.",
    "add 1 を追加。 サイズが 2 を超えたので最小 -1 を捨てる。": "Add 1. Size exceeded 2, so remove the minimum -1.",
    "add(1) の結果、現在の k 番目に大きい値は 0。": "After add(1), the current kth largest value is 0.",
    "add -2 を追加。 サイズが 2 を超えたので最小 -2 を捨てる。": "Add -2. Size exceeded 2, so remove the minimum -2.",
    "add(-2) の結果、現在の k 番目に大きい値は 0。": "After add(-2), the current kth largest value is 0.",
    "add -4 を追加。 サイズが 2 を超えたので最小 -4 を捨てる。": "Add -4. Size exceeded 2, so remove the minimum -4.",
    "add(-4) の結果、現在の k 番目に大きい値は 0。": "After add(-4), the current kth largest value is 0.",
    "add 3 を追加。 サイズが 2 を超えたので最小 0 を捨てる。": "Add 3. Size exceeded 2, so remove the minimum 0.",
    "add(3) の結果、現在の k 番目に大きい値は 1。": "After add(3), the current kth largest value is 1.",
    "完了。出力: -1, 0, 0, 0, 1。": "Done. Output: -1, 0, 0, 0, 1."
  },
  "details": {}
}
