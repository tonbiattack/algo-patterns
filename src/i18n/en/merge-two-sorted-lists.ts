import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Merge Two Sorted Lists lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Merge Two Sorted Lists",
  "summary": "Place a dummy/tail, compare the two fronts and attach the smaller one. When one is exhausted, attach the rest in one go.",
  "pattern": "Dummy-node merge",
  "problem": "You are given two sorted singly linked lists. Merge them into one sorted list and return it.\n\nDo not create new nodes; merge by rewiring the next pointers of existing nodes.",
  "inputSpec": "Format: \"List A | List B\". Each list is a comma-separated sequence of integers. Example: 1, 2, 4 | 1, 3, 4",
  "outputSpec": "Return the merged values separated by spaces. Example: 1 1 2 3 4 4",
  "constraints": [
    "0 ≤ length of each list ≤ 10",
    "Each list is in ascending order",
    "Values are integers"
  ],
  "applicability": [
    "You want to combine two sorted sequences into one sorted sequence.",
    "Comparing only the two fronts determines which element comes next (same as the merge step of merge sort)."
  ],
  "counterexamples": [
    "If the two lists are not sorted, you need to sort them first or use a different method.",
    "For merging k lists, using a heap (priority queue) is more natural."
  ],
  "insight": "Since both are in ascending order, the smaller of the two remaining fronts is the minimum of the whole rest. Repeating this keeps the whole result sorted. Placing a dummy node makes the implementation \"treat the head the same as any other node,\" reducing edge cases.",
  "pitfalls": [
    "Without a dummy node, handling the very first element becomes a special branch and is easy to get wrong.",
    "Using <= for the comparison makes it stable (when values are equal, prefer A).",
    "When one side is exhausted, the rest is already sorted, so attach it directly without looping."
  ],
  "tags": [
    "Linked List",
    "Merge",
    "Dummy Node",
    "Two Pointers"
  ],
  "presets": [
    "Basic",
    "One empty",
    "Interleaved"
  ],
  "cases": [
    "Basic",
    "One empty",
    "Both empty",
    "Interleaved"
  ],
  "complexityNote": "Each node is rewired only once. Only the dummy node is extra.",
  "bruteForceName": "Concatenate everything and sort again",
  "bruteForce": "Concatenate the two lists and then sort. Simple, but it does not use the fact that they are already sorted.",
  "steps": {
    "ダミーノードを用意し、tail を dummy に置く。i=0, j=0 から小さい方をつなぐ。": "Prepare a dummy node and set tail to dummy. Starting from i=0, j=0, attach the smaller one.",
    "A[0]=1 <= B[0]=1。A のノードを tail.next につなぎ、i と tail を進める。": "A[0]=1 <= B[0]=1. Attach A's node to tail.next, and advance i and tail.",
    "A[1]=2 > B[0]=1。B のノードを tail.next につなぎ、j と tail を進める。": "A[1]=2 > B[0]=1. Attach B's node to tail.next, and advance j and tail.",
    "A[1]=2 <= B[1]=3。A のノードを tail.next につなぎ、i と tail を進める。": "A[1]=2 <= B[1]=3. Attach A's node to tail.next, and advance i and tail.",
    "A[2]=4 > B[1]=3。B のノードを tail.next につなぎ、j と tail を進める。": "A[2]=4 > B[1]=3. Attach B's node to tail.next, and advance j and tail.",
    "A[2]=4 <= B[2]=4。A のノードを tail.next につなぎ、i と tail を進める。": "A[2]=4 <= B[2]=4. Attach A's node to tail.next, and advance i and tail.",
    "A が尽きた。B の残り [4] をそのまま tail.next につなぐ。": "A is exhausted. Attach B's remainder [4] directly to tail.next.",
    "併合完了。dummy.next が先頭。結果は「1 1 2 3 4 4」。": "Merge complete. dummy.next is the head. Result: \"1 1 2 3 4 4\".",
    "B が尽きた。A の残り [1, 2, 3] をそのまま tail.next につなぐ。": "B is exhausted. Attach A's remainder [1, 2, 3] directly to tail.next.",
    "併合完了。dummy.next が先頭。結果は「1 2 3」。": "Merge complete. dummy.next is the head. Result: \"1 2 3\".",
    "A[0]=1 <= B[0]=2。A のノードを tail.next につなぎ、i と tail を進める。": "A[0]=1 <= B[0]=2. Attach A's node to tail.next, and advance i and tail.",
    "A[1]=3 > B[0]=2。B のノードを tail.next につなぎ、j と tail を進める。": "A[1]=3 > B[0]=2. Attach B's node to tail.next, and advance j and tail.",
    "A[1]=3 <= B[1]=4。A のノードを tail.next につなぎ、i と tail を進める。": "A[1]=3 <= B[1]=4. Attach A's node to tail.next, and advance i and tail.",
    "A[2]=5 > B[1]=4。B のノードを tail.next につなぎ、j と tail を進める。": "A[2]=5 > B[1]=4. Attach B's node to tail.next, and advance j and tail.",
    "A[2]=5 <= B[2]=6。A のノードを tail.next につなぎ、i と tail を進める。": "A[2]=5 <= B[2]=6. Attach A's node to tail.next, and advance i and tail.",
    "A が尽きた。B の残り [6] をそのまま tail.next につなぐ。": "A is exhausted. Attach B's remainder [6] directly to tail.next.",
    "併合完了。dummy.next が先頭。結果は「1 2 3 4 5 6」。": "Merge complete. dummy.next is the head. Result: \"1 2 3 4 5 6\".",
    "併合完了。dummy.next が先頭。結果は「(空)」。": "Merge complete. dummy.next is the head. Result: \"(empty)\"."
  },
  "details": {}
}
