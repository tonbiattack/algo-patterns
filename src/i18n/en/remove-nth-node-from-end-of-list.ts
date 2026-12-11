import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the remove-nth-node-from-end-of-list lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Remove Nth Node From End of List",
  "summary": "Advance fast n steps ahead, then move fast and slow together; when fast reaches the end, the node after slow is the one to remove.",
  "pattern": "Two-pointer gap",
  "problem": "Return the result of removing the n-th element from the end of a linked list (represented here as an array).\n\nAim to solve it in a single pass. If you advance fast n nodes first and then move it together with slow, when fast reaches the end, the node after slow is the removal target.",
  "inputSpec": "Format: \"list | n\". The list is comma/space-separated, and n is the position to remove counted from the end (1-based). Example: 1,2,3,4,5 | 2",
  "outputSpec": "Return the list after removal, comma-separated. If empty, return an empty string.",
  "constraints": [
    "Number of elements is 1-10",
    "n is at least 1 and at most the number of elements",
    "Values are integers"
  ],
  "applicability": [
    "You want to find a position measured from the back, such as the k-th from the end, in a single pass.",
    "A problem where you can fix the gap between two pointers and move them together."
  ],
  "counterexamples": [
    "If you just need random access, index arithmetic on an array is enough.",
    "If the removal position is known from the front, the gap technique is unnecessary."
  ],
  "insight": "Advancing fast by n keeps the gap between fast and slow always at n. The moment fast reaches just past the end (null), slow points to the \"(n+1)-th from the end\". That means slow.next is the removal target. Removing the head can also be handled in the same framework as the case where fast becomes null from the start.",
  "pitfalls": [
    "Forgetting the special case of removing the head (n == length).",
    "The number of steps to advance fast by n is prone to off-by-one errors.",
    "Do not confuse \"1st from the end\" with the last element."
  ],
  "tags": [
    "linked-list",
    "two-pointers"
  ],
  "presets": [
    "Basic",
    "Remove head",
    "Remove tail"
  ],
  "cases": [
    "Basic",
    "Remove head",
    "Remove tail",
    "1 element"
  ],
  "complexityNote": "N is the number of elements. Only 2 pointers are used.",
  "bruteForceName": "Count the length, then scan twice",
  "bruteForce": "Count the length L in the first pass, then move to the (L-n)-th element in the second pass. The complexity is the same, but it takes 2 passes.",
  "steps": {
    "fast と slow を先頭に置く。末尾から 2 番目を消すため、まず fast を 2 進める。": "Place fast and slow at the head. To remove the 2nd from the end, first advance fast by 2.",
    "fast を 1 歩進める（1/2）。fast=1。": "Advance fast by 1 step (1/2). fast=1.",
    "fast を 2 歩進める（2/2）。fast=2。": "Advance fast by 2 steps (2/2). fast=2.",
    "fast と slow を同時に進める。fast が末尾の先に着いたとき、slow の次が削除対象。": "Move fast and slow together. When fast reaches just past the end, the node after slow is the removal target.",
    "fast=3, slow=1 に進める。まだ fast は末尾ではない。": "Advance to fast=3, slow=1. fast is not at the end yet.",
    "fast=4, slow=2 に進める。まだ fast は末尾ではない。": "Advance to fast=4, slow=2. fast is not at the end yet.",
    "fast が末尾に到達。slow の次 (index 3, 値 4) が末尾から 2 番目。": "fast reached the end. The node after slow (index 3, value 4) is the 2nd from the end.",
    "slow.next を slow.next.next につなぎ替えて削除。結果: [1, 2, 3, 5]。": "Relink slow.next to slow.next.next to remove it. Result: [1, 2, 3, 5].",
    "fast と slow を先頭に置く。末尾から 3 番目を消すため、まず fast を 3 進める。": "Place fast and slow at the head. To remove the 3rd from the end, first advance fast by 3.",
    "fast を 1 歩進める（1/3）。fast=1。": "Advance fast by 1 step (1/3). fast=1.",
    "fast を 2 歩進める（2/3）。fast=2。": "Advance fast by 2 steps (2/3). fast=2.",
    "fast を 3 歩進める（3/3）。fast=null。": "Advance fast by 3 steps (3/3). fast=null.",
    "fast がすでに null。間隔が n なので先頭（1）が削除対象。": "fast is already null. The gap is n, so the head (1) is the removal target.",
    "先頭を取り除いた結果: [2, 3]。": "Result after removing the head: [2, 3].",
    "fast と slow を先頭に置く。末尾から 1 番目を消すため、まず fast を 1 進める。": "Place fast and slow at the head. To remove the 1st from the end, first advance fast by 1.",
    "fast を 1 歩進める（1/1）。fast=1。": "Advance fast by 1 step (1/1). fast=1.",
    "fast=2, slow=1 に進める。まだ fast は末尾ではない。": "Advance to fast=2, slow=1. fast is not at the end yet.",
    "fast=3, slow=2 に進める。まだ fast は末尾ではない。": "Advance to fast=3, slow=2. fast is not at the end yet.",
    "fast が末尾に到達。slow の次 (index 3, 値 40) が末尾から 1 番目。": "fast reached the end. The node after slow (index 3, value 40) is the 1st from the end.",
    "slow.next を slow.next.next につなぎ替えて削除。結果: [10, 20, 30]。": "Relink slow.next to slow.next.next to remove it. Result: [10, 20, 30].",
    "fast を 1 歩進める（1/1）。fast=null。": "Advance fast by 1 step (1/1). fast=null.",
    "fast がすでに null。間隔が n なので先頭（7）が削除対象。": "fast is already null. The gap is n, so the head (7) is the removal target.",
    "先頭を取り除いた結果: []。": "Result after removing the head: []."
  },
  "details": {
    "fast が末尾の先（null）に到達した。": "fast reached just past the end (null)."
  }
}
