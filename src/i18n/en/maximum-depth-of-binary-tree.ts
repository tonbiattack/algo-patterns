import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Maximum Depth of Binary Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find the Maximum Depth of a Binary Tree",
  "summary": "The depth of each node is 1 + max(depth of left subtree, depth of right subtree). Compute it recursively with an empty node as 0.",
  "pattern": "Recursive depth",
  "problem": "You want the number of nodes from the root of a binary tree to its farthest leaf (the maximum depth).\n\nThe binary tree is given as a level-order array. Return the maximum depth. A leaf is a node with no children.",
  "inputSpec": "Input a level-order array. Use null for empty spots. Example: 3, 9, 20, null, null, 15, 7",
  "outputSpec": "Return the maximum depth as an integer. Example: 3",
  "constraints": [
    "0 ≤ number of nodes ≤ 15",
    "Values are integers or null",
    "The root is not null"
  ],
  "applicability": [
    "You want the height/depth of a tree.",
    "The result for a node is determined by the results of its subtrees (left/right depth).",
    "A typical case of aggregating information through the return value of recursion."
  ],
  "counterexamples": [
    "If you want the shortest path (the leaf closest to the root), BFS may find it sooner.",
    "If the metric is something other than depth, such as the number of nodes, match the definition."
  ],
  "insight": "The maximum depth of the root is 1 plus the larger of the depths of the left and right subtrees. By defining the depth of an empty node as 0, a leaf also computes naturally as 1 + max(0,0) = 1.",
  "pitfalls": [
    "Forgetting the base case that an empty node has depth 0 causes infinite recursion.",
    "Whether a leaf is counted as depth 0 or 1 shifts the definition (this problem counts the root as 1).",
    "For a deep tree, watch the recursion stack limit (not an issue with this lesson's constraints)."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Recursion",
    "Binary Tree"
  ],
  "presets": [
    "Basic",
    "Skewed",
    "Single node"
  ],
  "cases": [
    "Basic",
    "Skewed",
    "Single node"
  ],
  "complexityNote": "n is the number of nodes, h is the height of the tree. Each node is visited once.",
  "bruteForceName": "List every root-to-leaf path and take the maximum length",
  "bruteForce": "You could count each path to a leaf separately, but DFS is enough by visiting each node only once.",
  "steps": {
    "根から再帰的に深さを求める。空ノードの深さは 0。": "Compute the depth recursively from the root. The depth of an empty node is 0.",
    "ノード 3 に入る。左右の深さを求める。": "Enter node 3. Compute the depths of its left and right.",
    "ノード 9 に入る。左右の深さを求める。": "Enter node 9. Compute the depths of its left and right.",
    "ノード 9: 1 + max(0, 0) = 1。": "Node 9: 1 + max(0, 0) = 1.",
    "ノード 20 に入る。左右の深さを求める。": "Enter node 20. Compute the depths of its left and right.",
    "ノード 15 に入る。左右の深さを求める。": "Enter node 15. Compute the depths of its left and right.",
    "ノード 15: 1 + max(0, 0) = 1。": "Node 15: 1 + max(0, 0) = 1.",
    "ノード 7 に入る。左右の深さを求める。": "Enter node 7. Compute the depths of its left and right.",
    "ノード 7: 1 + max(0, 0) = 1。": "Node 7: 1 + max(0, 0) = 1.",
    "ノード 20: 1 + max(1, 1) = 2。": "Node 20: 1 + max(1, 1) = 2.",
    "ノード 3: 1 + max(1, 2) = 3。": "Node 3: 1 + max(1, 2) = 3.",
    "根の深さが答え。最大深さは 3。": "The root's depth is the answer. The maximum depth is 3.",
    "ノード 1 に入る。左右の深さを求める。": "Enter node 1. Compute the depths of its left and right.",
    "ノード 2 に入る。左右の深さを求める。": "Enter node 2. Compute the depths of its left and right.",
    "ノード 3: 1 + max(0, 0) = 1。": "Node 3: 1 + max(0, 0) = 1.",
    "ノード 2: 1 + max(1, 0) = 2。": "Node 2: 1 + max(1, 0) = 2.",
    "ノード 1: 1 + max(2, 0) = 3。": "Node 1: 1 + max(2, 0) = 3.",
    "ノード 42 に入る。左右の深さを求める。": "Enter node 42. Compute the depths of its left and right.",
    "ノード 42: 1 + max(0, 0) = 1。": "Node 42: 1 + max(0, 0) = 1.",
    "根の深さが答え。最大深さは 1。": "The root's depth is the answer. The maximum depth is 1."
  },
  "details": {}
}
