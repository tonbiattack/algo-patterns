import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the rotate-array lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Rotate Array to the Right",
  "summary": "Rotate an array to the right by k using three steps: reverse the whole array, reverse the first half, reverse the second half.",
  "pattern": "Reverse — 3 reversals",
  "problem": "Given an integer array nums and a non-negative integer k, return the array rotated to the right by k. A right rotation moves the last element to the front; do this k times. Consider the reversal method that uses no extra array.",
  "inputSpec": "Give the array and k on one line separated by \"|\". Example: 1, 2, 3, 4, 5, 6, 7 | 3",
  "outputSpec": "The array after rotation (e.g. [5, 6, 7, 1, 2, 3, 4]).",
  "constraints": [
    "0 ≤ nums.length ≤ 10^5 (up to 12 elements in the diagram)",
    "0 ≤ k ≤ 10^9",
    "Elements are integers (negative values allowed)"
  ],
  "applicability": [
    "You want the result of shifting an array by a fixed number of positions.",
    "k may be larger than the array length (normalize with the remainder).",
    "You want to keep extra memory to O(1)."
  ],
  "counterexamples": [
    "If you only need to \"take the k-th element\" rather than rotate, index arithmetic is enough.",
    "Rotating a linked list is mainly about rewiring pointers, so the steps differ from the array reversal method."
  ],
  "insight": "Reversing the whole array brings the tail to the front, but in reverse order. Reversing the first k elements and the rest separately restores their original order, which gives exactly a right rotation. Only k modulo n matters.",
  "pitfalls": [
    "Because k can be larger than n, always normalize with k % n. If n=0, do nothing.",
    "When k=0 or k is a multiple of n, the array does not change.",
    "The meaning of k flips depending on \"left rotation\" vs. \"right rotation\". Confirm the direction stated in the problem."
  ],
  "tags": [
    "Array",
    "Reverse",
    "In-place"
  ],
  "presets": [
    "Basic",
    "k larger than length",
    "k=0"
  ],
  "cases": [
    "Basic",
    "k larger than length",
    "k=0",
    "Single element"
  ],
  "complexityNote": "Each element moves by at most a constant number of swaps.",
  "bruteForceName": "Shift right one step at a time",
  "bruteForce": "Repeat the operation of taking the last element and inserting it at the front k times. This becomes slow when k is large.",
  "steps": {
    "k=3 を配列長 7 で割った余りに正規化する。実質 k=3。": "Normalize k=3 by the array length 7 using the remainder. Effective k=3.",
    "配列全体を反転する。": "Reverse the whole array.",
    "先頭 k=3 要素を反転して、回転後の前半を元の順に戻す。": "Reverse the first k=3 elements to restore the rotated front half to its original order.",
    "残りの後半を反転して、元の順に戻す。": "Reverse the remaining back half to restore it to its original order.",
    "完成。右に 3 回転した結果は [5, 6, 7, 1, 2, 3, 4]。": "Done. The result after 3 right rotations is [5, 6, 7, 1, 2, 3, 4].",
    "k=7 を配列長 5 で割った余りに正規化する。実質 k=2。": "Normalize k=7 by the array length 5 using the remainder. Effective k=2.",
    "先頭 k=2 要素を反転して、回転後の前半を元の順に戻す。": "Reverse the first k=2 elements to restore the rotated front half to its original order.",
    "完成。右に 2 回転した結果は [4, 5, 1, 2, 3]。": "Done. The result after 2 right rotations is [4, 5, 1, 2, 3].",
    "k=0 を配列長 3 で割った余りに正規化する。実質 k=0。": "Normalize k=0 by the array length 3 using the remainder. Effective k=0.",
    "k=0 なので前半の反転は不要。": "Since k=0, reversing the front half is not needed.",
    "完成。右に 0 回転した結果は [9, 8, 7]。": "Done. The result after 0 right rotations is [9, 8, 7].",
    "k=100 を配列長 1 で割った余りに正規化する。実質 k=0。": "Normalize k=100 by the array length 1 using the remainder. Effective k=0.",
    "完成。右に 0 回転した結果は [42]。": "Done. The result after 0 right rotations is [42]."
  },
  "details": {}
}
