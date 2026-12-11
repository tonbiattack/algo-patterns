import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Construct Binary Tree from Preorder and Inorder Traversal lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Construct Binary Tree from Preorder and Inorder Traversal",
  "summary": "The front of preorder is the root, and the root's position in inorder is the boundary between left and right subtrees. Narrow the range and build recursively.",
  "pattern": "Split by root position",
  "problem": "Given the preorder and inorder traversal results of a binary tree. Reconstruct the original binary tree.\n\nPreorder visits in \"root → left → right\" order, and inorder visits in \"left → root → right\" order. All values are unique.",
  "inputSpec": "Input in 2 lines. Line 1: preorder, line 2: inorder (comma-separated). Example:\n3,9,20,15,7\n9,3,15,20,7",
  "outputSpec": "Return the reconstructed tree as a level-order array (including nulls). Example: 3,9,20,null,null,15,7",
  "constraints": [
    "1 ≤ number of nodes ≤ 15",
    "Values are unique integers",
    "preorder and inorder contain the same set of elements"
  ],
  "applicability": [
    "You want to uniquely reconstruct a tree from preorder and inorder.",
    "Once the root is decided, the left/right element sets can be split.",
    "You can reduce subtrees to the same-shaped problem by divide and conquer."
  ],
  "counterexamples": [
    "If values have duplicates, the split position is not uniquely determined.",
    "Preorder alone, or inorder alone, generally does not determine the tree uniquely.",
    "If you only have BST preorder, there is a different reconstruction method."
  ],
  "insight": "The front of preorder is the root of the current subtree. In inorder, left of the root is the left subtree and right of it is the right subtree, so you can bisect the array at the root's position. If you keep a Map from inorder value to index, the split is O(1). Consuming preorder from the left once per node places all nodes.",
  "pitfalls": [
    "Build the left subtree first (preorder is ordered as root → left → right).",
    "If you linearly search for the root index in inorder every time, it becomes O(n^2). Use a Map to make it O(1).",
    "The empty range (left > right) is the base case."
  ],
  "tags": [
    "Binary Tree",
    "Recursion",
    "Divide and Conquer",
    "Array"
  ],
  "presets": [
    "Basic",
    "Straight line"
  ],
  "cases": [
    "Basic",
    "Single",
    "Left-skewed"
  ],
  "complexityNote": "Process each node once and keep an index Map. The recursion stack is O(h).",
  "bruteForceName": "Linearly search inorder to split each time",
  "bruteForce": "Searching for the root position every time is O(n^2) in the worst case. Precomputing a value→index Map makes it O(n).",
  "steps": {
    "preorder の先頭は常に（部分木の）根。inorder で根の位置を探すと左右に分割できる。": "The front of preorder is always the root (of the subtree). Finding the root's position in inorder lets you split left and right.",
    "preorder[0]=3 を根にする。inorder の位置は 1（範囲 0..4）。": "Make preorder[0]=3 the root. Its position in inorder is 1 (range 0..4).",
    "左側 [0..0] を左部分木として再帰構築する。": "Recursively build the left side [0..0] as the left subtree.",
    "preorder[1]=9 を根にする。inorder の位置は 0（範囲 0..0）。": "Make preorder[1]=9 the root. Its position in inorder is 0 (range 0..0).",
    "左側 [0..-1] を左部分木として再帰構築する。": "Recursively build the left side [0..-1] as the left subtree.",
    "右側 [1..0] を右部分木として再帰構築する。": "Recursively build the right side [1..0] as the right subtree.",
    "右側 [2..4] を右部分木として再帰構築する。": "Recursively build the right side [2..4] as the right subtree.",
    "preorder[2]=20 を根にする。inorder の位置は 3（範囲 2..4）。": "Make preorder[2]=20 the root. Its position in inorder is 3 (range 2..4).",
    "左側 [2..2] を左部分木として再帰構築する。": "Recursively build the left side [2..2] as the left subtree.",
    "preorder[3]=15 を根にする。inorder の位置は 2（範囲 2..2）。": "Make preorder[3]=15 the root. Its position in inorder is 2 (range 2..2).",
    "左側 [2..1] を左部分木として再帰構築する。": "Recursively build the left side [2..1] as the left subtree.",
    "右側 [3..2] を右部分木として再帰構築する。": "Recursively build the right side [3..2] as the right subtree.",
    "右側 [4..4] を右部分木として再帰構築する。": "Recursively build the right side [4..4] as the right subtree.",
    "preorder[4]=7 を根にする。inorder の位置は 4（範囲 4..4）。": "Make preorder[4]=7 the root. Its position in inorder is 4 (range 4..4).",
    "左側 [4..3] を左部分木として再帰構築する。": "Recursively build the left side [4..3] as the left subtree.",
    "右側 [5..4] を右部分木として再帰構築する。": "Recursively build the right side [5..4] as the right subtree.",
    "構築完了。レベル順は [3,9,20,null,null,15,7]。": "Construction complete. Level order is [3,9,20,null,null,15,7].",
    "preorder[0]=1 を根にする。inorder の位置は 2（範囲 0..2）。": "Make preorder[0]=1 the root. Its position in inorder is 2 (range 0..2).",
    "左側 [0..1] を左部分木として再帰構築する。": "Recursively build the left side [0..1] as the left subtree.",
    "preorder[1]=2 を根にする。inorder の位置は 1（範囲 0..1）。": "Make preorder[1]=2 the root. Its position in inorder is 1 (range 0..1).",
    "preorder[2]=3 を根にする。inorder の位置は 0（範囲 0..0）。": "Make preorder[2]=3 the root. Its position in inorder is 0 (range 0..0).",
    "右側 [2..1] を右部分木として再帰構築する。": "Recursively build the right side [2..1] as the right subtree.",
    "構築完了。レベル順は [1,2,null,3]。": "Construction complete. Level order is [1,2,null,3].",
    "preorder[0]=1 を根にする。inorder の位置は 0（範囲 0..0）。": "Make preorder[0]=1 the root. Its position in inorder is 0 (range 0..0).",
    "構築完了。レベル順は [1]。": "Construction complete. Level order is [1]."
  },
  "details": {}
}
