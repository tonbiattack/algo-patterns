import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Balanced Binary Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Determine Whether a Binary Tree Is Balanced",
  "summary": "Check for each node whether the height difference of left and right subtrees is at most 1; if unbalanced, return -1 and propagate early.",
  "pattern": "Height difference",
  "problem": "You want to determine whether a binary tree is height-balanced. A binary tree is balanced if for every node, the heights of its left and right subtrees differ by no more than 1.\n\nThe binary tree is given as a level-order array. Return true if balanced, otherwise false.",
  "inputSpec": "Input a level-order array. Empty spots are null. Example: 3, 9, 20, null, null, 15, 7",
  "outputSpec": "Return true or false.",
  "constraints": [
    "0 ≤ number of nodes ≤ 15",
    "Values are integers or null",
    "The root is not null"
  ],
  "applicability": [
    "You want to check the height difference of left and right subtrees at each node.",
    "You want to return subtree heights and stop early by returning -1 when unbalanced.",
    "A typical DFS pattern that returns a value and uses a sentinel for early exit."
  ],
  "counterexamples": [
    "If the balance condition is not “difference <= 1”, you must change the test.",
    "If the metric is different (e.g. weight balance) rather than height, this method does not apply as-is."
  ],
  "insight": "A naive approach recomputes heights at each node and may revisit the same subtree many times, giving O(n^2). Instead, a DFS that returns height and returns -1 when the difference exceeds 1 visits each node once and propagates unbalance early.",
  "pitfalls": [
    "Do not forget to take the absolute value of the height difference (the left side may be taller).",
    "If you receive -1, propagate it immediately instead of doing unnecessary work.",
    "Define the height of an empty node as 0."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Recursion",
    "Balanced Binary Tree"
  ],
  "presets": [
    "Balanced",
    "Unbalanced",
    "Single node"
  ],
  "cases": [
    "Balanced",
    "Unbalanced",
    "Single node"
  ],
  "complexityNote": "n is the number of nodes, h is the height of the tree. Each node is visited at most once.",
  "bruteForceName": "Recompute heights at every node each time",
  "bruteForce": "Computing left and right subtree heights separately at every node visits the same nodes repeatedly. A single DFS that returns heights is enough.",
  "steps": {
    "各ノードで高さを返す。不均衡なら -1 を返して早期に伝播する。": "Return height at each node. If unbalanced, return -1 and propagate early.",
    "ノード 3 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 3.",
    "ノード 9 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 9.",
    "ノード 9: |0-0|=0 <= 1。高さ 1 を返す。": "Node 9: |0-0|=0 <= 1. Return height 1.",
    "ノード 20 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 20.",
    "ノード 15 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 15.",
    "ノード 15: |0-0|=0 <= 1。高さ 1 を返す。": "Node 15: |0-0|=0 <= 1. Return height 1.",
    "ノード 7 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 7.",
    "ノード 7: |0-0|=0 <= 1。高さ 1 を返す。": "Node 7: |0-0|=0 <= 1. Return height 1.",
    "ノード 20: |1-1|=0 <= 1。高さ 2 を返す。": "Node 20: |1-1|=0 <= 1. Return height 2.",
    "ノード 3: |1-2|=1 <= 1。高さ 3 を返す。": "Node 3: |1-2|=1 <= 1. Return height 3.",
    "根まで -1 にならなかったので balanced = true。": "No -1 reached the root, so balanced = true.",
    "ノード 1 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 1.",
    "ノード 2 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 2.",
    "ノード 4 の左右の高さを調べる。": "Check the heights of the left and right subtrees of node 4.",
    "ノード 4: |0-0|=0 <= 1。高さ 1 を返す。": "Node 4: |0-0|=0 <= 1. Return height 1.",
    "ノード 3: |1-1|=0 <= 1。高さ 2 を返す。": "Node 3: |1-1|=0 <= 1. Return height 2.",
    "ノード 3: |0-0|=0 <= 1。高さ 1 を返す。": "Node 3: |0-0|=0 <= 1. Return height 1.",
    "ノード 2: |2-1|=1 <= 1。高さ 3 を返す。": "Node 2: |2-1|=1 <= 1. Return height 3.",
    "ノード 2: |0-0|=0 <= 1。高さ 1 を返す。": "Node 2: |0-0|=0 <= 1. Return height 1.",
    "ノード 1: |3-1|=2 > 1 なので不均衡。-1 を返す。": "Node 1: |3-1|=2 > 1, so unbalanced. Return -1.",
    "不均衡が見つかったので balanced = false。": "Unbalance found, so balanced = false.",
    "ノード 1: |0-0|=0 <= 1。高さ 1 を返す。": "Node 1: |0-0|=0 <= 1. Return height 1."
  },
  "details": {}
}