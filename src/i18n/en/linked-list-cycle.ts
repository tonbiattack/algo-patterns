import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Linked List Cycle lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Detect a Cycle in a Linked List",
  "summary": "Advance slow by one step and fast by two. If there is a cycle they will meet at some point; if not, fast reaches the end.",
  "pattern": "Floyd’s cycle-finding algorithm",
  "problem": "You are given the head of a singly linked list. Determine whether the list contains a cycle (some node’s next points to a node seen earlier).\n\nYou want to determine this with O(1) extra memory.",
  "inputSpec": "In the form \"value list | cyclePos\". cyclePos is the index (0-based) that the tail points to. If there is no cycle, omit it or use -1. Example: 3, 2, 0, -4 | 1",
  "outputSpec": "Return \"true\" if there is a cycle, otherwise \"false\".",
  "constraints": [
    "1 ≤ number of nodes ≤ 12",
    "cyclePos is -1 or a valid index",
    "Values are integers"
  ],
  "applicability": [
    "You want to know whether a linked structure has a cycle with O(1) extra memory.",
    "You can use the property that a fast and a slow pointer will eventually meet."
  ],
  "counterexamples": [
    "If you also want the start position of the cycle, after they meet you need another step (reset one to head and advance both at the same speed).",
    "If a visited set is allowed, you can also detect a cycle with a HashSet, but that uses O(n) extra memory."
  ],
  "insight": "fast closes the gap to slow by one step at a time (relative speed 1 inside a cycle). If there is a cycle, they must meet within a finite number of steps. If there is no cycle, fast reaches null first. The same idea as a faster runner on a track catching up to a slower runner.",
  "pitfalls": [
    "Before advancing two steps, confirm that both fast.next and fast.next.next are not null.",
    "An empty list or a single element with no self-loop has no cycle.",
    "Do the equality check after advancing (do not treat the initial same position as a match)."
  ],
  "tags": [
    "Linked List",
    "Floyd",
    "Two Pointers",
    "Cycle Detection"
  ],
  "presets": [
    "With cycle",
    "Without cycle",
    "Tail points to head"
  ],
  "cases": [
    "With cycle",
    "Without cycle",
    "Tail points to head",
    "Single element (no cycle)"
  ],
  "complexityNote": "Uses only two pointers (slow/fast). If there is a cycle, they meet in at most n steps.",
  "bruteForceName": "Record visited nodes",
  "bruteForce": "Put visited node references into a Set and report a cycle on a revisit. Easy to understand but uses memory.",
  "steps": {
    "slow=head, fast=head から開始。cyclePos=1。": "Start with slow=head, fast=head. cyclePos=1.",
    "slow を1歩、fast を2歩進める。slow=2, fast=0。": "Move slow by 1 step, fast by 2 steps. slow=2, fast=0.",
    "slow を1歩、fast を2歩進める。slow=0, fast=2。": "Move slow by 1 step, fast by 2 steps. slow=0, fast=2.",
    "slow を1歩、fast を2歩進める。slow=-4, fast=-4。": "Move slow by 1 step, fast by 2 steps. slow=-4, fast=-4.",
    "slow と fast が index 3（値 -4）で一致。循環がある。": "slow and fast meet at index 3 (value -4). There is a cycle.",
    "slow=head, fast=head から開始。cyclePos=なし。": "Start with slow=head, fast=head. No cyclePos.",
    "slow を1歩、fast を2歩進める。slow=2, fast=3。": "Move slow by 1 step, fast by 2 steps. slow=2, fast=3.",
    "fast.next.next が null。終端に到達したので循環はない。": "fast.next.next is null. Reached the end, so there is no cycle.",
    "slow=head, fast=head から開始。cyclePos=0。": "Start with slow=head, fast=head. cyclePos=0.",
    "slow を1歩、fast を2歩進める。slow=2, fast=1。": "Move slow by 1 step, fast by 2 steps. slow=2, fast=1.",
    "slow を1歩、fast を2歩進める。slow=1, fast=1。": "Move slow by 1 step, fast by 2 steps. slow=1, fast=1.",
    "slow と fast が index 0（値 1）で一致。循環がある。": "slow and fast meet at index 0 (value 1). There is a cycle.",
    "fast.next が null。終端に到達したので循環はない。": "fast.next is null. Reached the end, so there is no cycle."
  },
  "details": {}
}