import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Reverse Linked List lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Reverse a Linked List",
  "summary": "Using three pointers prev/curr/next, reverse links one node at a time in a single pass by redirecting each node’s next to the previous one.",
  "pattern": "Three-pointer reversal",
  "problem": "You are given the head of a singly linked list. Reverse the direction of all links and return the new head.\n\nThink of it as rewiring each node’s next pointer, not just reordering values.",
  "inputSpec": "List node values separated by spaces or commas. Example: 1, 2, 3, 4, 5",
  "outputSpec": "Return the values after reversal separated by spaces. Example: 5 4 3 2 1",
  "constraints": [
    "0 ≤ number of nodes ≤ 10",
    "Values are integers"
  ],
  "applicability": [
    "You want to reverse the direction of a singly linked list.",
    "You want to rewire in place with O(1) extra memory.",
    "You can remember the previous node while traversing."
  ],
  "counterexamples": [
    "If you need random access, an array is a better fit.",
    "For a doubly linked list you must rewire both prev and next (the idea is the same)."
  ],
  "insight": "A singly linked list can only move forward, so to reverse it you must save next before you overwrite curr.next, point curr.next to prev, then advance the three pointers one step at a time. When curr becomes null, prev is the new head.",
  "pitfalls": [
    "If you rewrite curr.next before saving next, you lose the rest of the list.",
    "The initial value of prev is null (the tail after reversal points to null).",
    "Return prev after the loop, not curr."
  ],
  "tags": [
    "Linked List",
    "Pointers",
    "Reversal"
  ],
  "presets": [
    "Basic",
    "Two elements",
    "One element"
  ],
  "cases": [
    "Basic",
    "Two elements",
    "One element",
    "Empty"
  ],
  "complexityNote": "Each node is visited once and only three pointers are used.",
  "bruteForceName": "Copy to an array and rebuild in reverse order",
  "bruteForce": "Collect values into an array and build a new list in reverse. Easy but uses O(n) extra memory.",
  "steps": {
    "prev=null, curr=head から開始する。各ノードの next を前に向け替えていく。": "Start with prev=null, curr=head. Redirect each node’s next to the previous one step by step.",
    "next = curr.next（2）を退避する。リンクを切る前に覚えておく。": "Save next = curr.next (2). Remember it before cutting the link.",
    "curr.next を prev（null）に向ける。1 の矢印が反転した。": "Point curr.next to prev (null). The arrow from 1 is reversed.",
    "prev を curr に、curr を next に進める。次のノードへ。": "Advance prev to curr and curr to next. Move to the next node.",
    "next = curr.next（3）を退避する。リンクを切る前に覚えておく。": "Save next = curr.next (3). Remember it before cutting the link.",
    "curr.next を prev（1）に向ける。2 の矢印が反転した。": "Point curr.next to prev (1). The arrow from 2 is reversed.",
    "next = curr.next（4）を退避する。リンクを切る前に覚えておく。": "Save next = curr.next (4). Remember it before cutting the link.",
    "curr.next を prev（2）に向ける。3 の矢印が反転した。": "Point curr.next to prev (2). The arrow from 3 is reversed.",
    "next = curr.next（5）を退避する。リンクを切る前に覚えておく。": "Save next = curr.next (5). Remember it before cutting the link.",
    "curr.next を prev（3）に向ける。4 の矢印が反転した。": "Point curr.next to prev (3). The arrow from 4 is reversed.",
    "next = curr.next（null）を退避する。リンクを切る前に覚えておく。": "Save next = curr.next (null). Remember it before cutting the link.",
    "curr.next を prev（4）に向ける。5 の矢印が反転した。": "Point curr.next to prev (4). The arrow from 5 is reversed.",
    "curr が null になった。prev が新しい先頭。反転結果は「5 4 3 2 1」。": "curr became null. prev is the new head. Reversed result is “5 4 3 2 1”.",
    "curr が null になった。prev が新しい先頭。反転結果は「2 1」。": "curr became null. prev is the new head. Reversed result is “2 1”.",
    "curr.next を prev（null）に向ける。42 の矢印が反転した。": "Point curr.next to prev (null). The arrow from 42 is reversed.",
    "curr が null になった。prev が新しい先頭。反転結果は「42」。": "curr became null. prev is the new head. Reversed result is “42”.",
    "curr が null になった。prev が新しい先頭。反転結果は「」。": "curr became null. prev is the new head. Reversed result is “”."
  },
  "details": {}
}