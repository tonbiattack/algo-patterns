import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the segment-tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Segment Tree (Range Maximum)",
  "summary": "Build a tree by repeatedly splitting ranges in two, where each subtree holds the maximum of the range it is responsible for. This lets you answer range maximum queries in O(log n).",
  "pattern": "Let tree nodes own ranges",
  "problem": "You are given a list of numbers and a range `l;r`. Return the maximum value from the `l`-th to the `r`-th element (both ends inclusive). Values may change many times, so consider a way that avoids scanning from scratch every time.",
  "inputSpec": "\"array | left;right\" (example: 2, 7, 3, 9, 1 | 1;3). Indices are 0-based.",
  "outputSpec": "Return the maximum value contained in the range as is.",
  "constraints": [
    "Array length is 1 to 8",
    "Values are -20 to 20",
    "0 ≤ left ≤ right < array length"
  ],
  "applicability": [
    "Range maximum, minimum, or sum is queried many times",
    "Value updates and queries are mixed",
    "Range lengths vary"
  ],
  "counterexamples": [
    "Only 1 query → a plain scan is enough",
    "Only range sums with no updates → prefix sums",
    "Bulk range increments are the main operation → a segment tree with lazy propagation"
  ],
  "insight": "If you define a parent to hold the maximum of its two children, any range can be represented as the union of \"several nodes of the tree.\" Climbing up from the leaves, if the left end is a right child you take it and move one to the right, and if the right end is a left child you take it and move one to the left, so only O(log n) nodes are enough.",
  "pitfalls": [
    "Setting size to the \"number of elements\" causes index misalignment when it is not a power of two",
    "Mixing up whether range endpoints are inclusive or exclusive midway",
    "Forgetting that when the root is #1, the children are #2i and #2i+1"
  ],
  "tags": [
    "Segment Tree",
    "Range Query",
    "Data Structure",
    "Maximum"
  ],
  "presets": [
    "Middle",
    "Single element",
    "First two",
    "Right half"
  ],
  "cases": [
    "Middle",
    "Single element",
    "First two",
    "Right half"
  ],
  "complexityNote": "Building is O(n). A query takes as much as the height of the tree.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "葉の数が 5 以上になる最小の 2 の累乗 8 を決める。": "Choose 8, the smallest power of two whose number of leaves is at least 5.",
    "nums を葉（index 8 〜 12）に置く。": "Place nums in the leaves (index 8 to 12).",
    "親 #7 に子 2 つの最大値を入れる。": "Put the maximum of the two children into parent #7.",
    "親 #1 に子 2 つの最大値を入れる。": "Put the maximum of the two children into parent #1.",
    "すべての親を埋め終えた。根 #1 が全体の最大値を持つ。": "All parents have been filled. Root #1 holds the maximum of the whole range.",
    "左端が右の子。#9 を候補に入れて 1 つ右へ。": "The left end is a right child. Add #9 to candidates and move one to the right.",
    "1 つ上の階層へ移る（l=5, r=5）。": "Move up one level (l=5, r=5).",
    "左端が右の子。#5 を候補に入れて 1 つ右へ。": "The left end is a right child. Add #5 to candidates and move one to the right.",
    "1 つ上の階層へ移る（l=3, r=2）。": "Move up one level (l=3, r=2).",
    "範囲 [1, 3] の最大値は 9。": "The maximum of range [1, 3] is 9.",
    "葉の数が 1 以上になる最小の 2 の累乗 1 を決める。": "Choose 1, the smallest power of two whose number of leaves is at least 1.",
    "nums を葉（index 1 〜 1）に置く。": "Place nums in the leaves (index 1 to 1).",
    "左端が右の子。#1 を候補に入れて 1 つ右へ。": "The left end is a right child. Add #1 to candidates and move one to the right.",
    "1 つ上の階層へ移る（l=1, r=0）。": "Move up one level (l=1, r=0).",
    "範囲 [0, 0] の最大値は 5。": "The maximum of range [0, 0] is 5.",
    "葉の数が 3 以上になる最小の 2 の累乗 4 を決める。": "Choose 4, the smallest power of two whose number of leaves is at least 3.",
    "nums を葉（index 4 〜 6）に置く。": "Place nums in the leaves (index 4 to 6).",
    "親 #3 に子 2 つの最大値を入れる。": "Put the maximum of the two children into parent #3.",
    "1 つ上の階層へ移る（l=2, r=2）。": "Move up one level (l=2, r=2).",
    "右端が左の子。#2 を候補に入れて 1 つ左へ。": "The right end is a left child. Add #2 to candidates and move one to the left.",
    "範囲 [0, 1] の最大値は 4。": "The maximum of range [0, 1] is 4.",
    "右端が左の子。#12 を候補に入れて 1 つ左へ。": "The right end is a left child. Add #12 to candidates and move one to the left.",
    "範囲 [2, 4] の最大値は 9。": "The maximum of range [2, 4] is 9."
  },
  "details": {}
}
