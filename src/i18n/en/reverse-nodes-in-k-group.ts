import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Reverse Nodes in k-Group lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Reverse Nodes in k-Group",
  "summary": "Split the list into groups of k from the start, and reverse a group only when its length is exactly k, then reconnect it.",
  "pattern": "Reverse in k-groups",
  "problem": "Given a linked list (represented here as an array), split the nodes into groups of k from the start and reverse each group.\n\nLeave any remainder at the end with fewer than k elements as is. Return the list after reversal.",
  "inputSpec": "Enter in the form \"list | k\". Example: 1 2 3 4 5 | 2",
  "outputSpec": "Return the reversed sequence of integers separated by spaces. Example: 2 1 4 3 5",
  "constraints": [
    "0 ≤ number of nodes ≤ 12",
    "1 ≤ k ≤ 12",
    "Values are integers"
  ],
  "applicability": [
    "You want to repeat a local reversal for every fixed length k.",
    "There is a condition that the remainder at the end is not processed.",
    "You want to understand the array version of a linked-list problem that rewires pointers."
  ],
  "counterexamples": [
    "If k = 1, nothing changes.",
    "If the spec requires reversing the remainder at the end as well, the condition for the remainder changes.",
    "If you only need to reverse the whole list, you do not need to manage segments."
  ],
  "insight": "The key point is to \"reverse only segments of length k\". Check whether k elements can be counted from the start, and reverse only the segments that pass this check using pointers at both ends. Repeat the same procedure for each segment.",
  "pitfalls": [
    "Reversing when the remainder is fewer than k violates the spec.",
    "In a linked-list implementation, you must reconnect the nodes before and after the reversed segment (the tail of the previous group and the head of the next group).",
    "Do not forget to advance the start position of the segment by k each time."
  ],
  "tags": [
    "List",
    "Reversal",
    "Pointers"
  ],
  "presets": [
    "Basic (k=2)",
    "k=3",
    "No remainder"
  ],
  "cases": [
    "k=2",
    "k=3",
    "No remainder"
  ],
  "complexityNote": "Each element is touched at most a constant number of times. In the array representation, the extra memory is constant.",
  "bruteForceName": "Build a new array",
  "bruteForce": "A method that cuts out groups of k, reverses them, and appends them to a separate array. It is easy to understand, but uses extra memory.",
  "steps": {
    "k=2。リスト長は 5。先頭から k 個ずつ区間を確認する。": "k = 2. List length is 5. Check groups of k from the start.",
    "区間 [0, 1] は 2 個あるので反転対象。": "The range [0, 1] has 2 elements, so it is a reversal target.",
    "l=0, r=1 を交換する。": "Swap l = 0 and r = 1.",
    "交換後: [2 1]。内側へ進む。": "After swapping: [2 1]. Move inward.",
    "区間 [0, 1] の反転が完了。": "Reversal of the range [0, 1] is complete.",
    "区間 [2, 3] は 2 個あるので反転対象。": "The range [2, 3] has 2 elements, so it is a reversal target.",
    "l=2, r=3 を交換する。": "Swap l = 2 and r = 3.",
    "交換後: [4 3]。内側へ進む。": "After swapping: [4 3]. Move inward.",
    "区間 [2, 3] の反転が完了。": "Reversal of the range [2, 3] is complete.",
    "残り 1 個 (< k) は反転しない。": "The remaining 1 element (< k) is not reversed.",
    "完了。結果は「2 1 4 3 5」。": "Done. The result is \"2 1 4 3 5\".",
    "k=3。リスト長は 5。先頭から k 個ずつ区間を確認する。": "k = 3. List length is 5. Check groups of k from the start.",
    "区間 [0, 2] は 3 個あるので反転対象。": "The range [0, 2] has 3 elements, so it is a reversal target.",
    "l=0, r=2 を交換する。": "Swap l = 0 and r = 2.",
    "交換後: [3 2 1]。内側へ進む。": "After swapping: [3 2 1]. Move inward.",
    "区間 [0, 2] の反転が完了。": "Reversal of the range [0, 2] is complete.",
    "残り 2 個 (< k) は反転しない。": "The remaining 2 elements (< k) are not reversed.",
    "完了。結果は「3 2 1 4 5」。": "Done. The result is \"3 2 1 4 5\".",
    "k=2。リスト長は 4。先頭から k 個ずつ区間を確認する。": "k = 2. List length is 4. Check groups of k from the start.",
    "完了。結果は「2 1 4 3」。": "Done. The result is \"2 1 4 3\"."
  },
  "details": {}
}
