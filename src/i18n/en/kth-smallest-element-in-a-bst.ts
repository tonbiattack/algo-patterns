import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the kth-smallest-element-in-a-bst lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Kth Smallest Element in a BST",
  "summary": "Inorder traversal of a BST visits values in ascending order. Count visits, and return the value when you reach the k-th one.",
  "pattern": "Count in inorder",
  "problem": "Given the root of a binary search tree (BST) and an integer k, return the k-th smallest value in the tree (1-indexed).\n\nIn a BST, left subtree values < self < right subtree values holds.",
  "inputSpec": "Input in the form \"tree | k\". The tree is a level-order array (use null for empty spots). Example: 3,1,4,null,2 | 1",
  "outputSpec": "Return the k-th smallest value as an integer.",
  "constraints": [
    "1 ≤ number of nodes ≤ 15",
    "1 ≤ k ≤ number of nodes",
    "Satisfies the BST property",
    "Values are distinct integers"
  ],
  "applicability": [
    "You want the k-th smallest element from a BST.",
    "You can use the property that inorder traversal becomes ascending order.",
    "You want to stop the search as soon as you reach k."
  ],
  "counterexamples": [
    "For a general binary tree that is not a BST, inorder is not ascending (sorting is needed).",
    "For the k-th largest element, count in the order right → self → left.",
    "If insertions and deletions are frequent, consider an order-statistics tree."
  ],
  "insight": "Because a BST inorder traversal goes \"left subtree (smaller) → self → right subtree (larger)\", the visit order is itself sorted ascending. You do not need to put all elements into an array; the moment the visit count becomes k the answer is fixed, and you can cut off the rest of the search.",
  "pitfalls": [
    "Using inorder on a tree that is not a BST does not produce ascending order.",
    "k is 1-indexed (the first visit is the 1st).",
    "If the answer is found in the left subtree, return immediately without going right (early exit)."
  ],
  "tags": [
    "BST",
    "Inorder",
    "DFS",
    "Binary Tree"
  ],
  "presets": [
    "Basic",
    "Right-leaning"
  ],
  "cases": [
    "Basic",
    "3rd",
    "Root is the answer"
  ],
  "complexityNote": "h is the height of the tree. You descend and visit up to the k-th element. For a balanced BST this is O(log n + k).",
  "bruteForceName": "Collect all nodes into an array and sort",
  "bruteForce": "You can collect all values and sort to get the k-th, but that does not use the BST's ordering. With inorder, you can stop after k elements.",
  "steps": {
    "BST の中間順（左→自分→右）は昇順になる。1 番目を数える。": "BST inorder (left → self → right) becomes ascending. Count the 1st.",
    "ノード 3 に入る。まず左部分木へ。": "Enter node 3. Go to the left subtree first.",
    "ノード 1 に入る。まず左部分木へ。": "Enter node 1. Go to the left subtree first.",
    "ノード 1 を訪問。count=1。k 番目に到達。": "Visit node 1. count=1. Reached the k-th.",
    "1 番目に小さい値は 1。": "The 1st smallest value is 1.",
    "BST の中間順（左→自分→右）は昇順になる。3 番目を数える。": "BST inorder (left → self → right) becomes ascending. Count the 3rd.",
    "ノード 5 に入る。まず左部分木へ。": "Enter node 5. Go to the left subtree first.",
    "ノード 2 に入る。まず左部分木へ。": "Enter node 2. Go to the left subtree first.",
    "ノード 1 を訪問。count=1。まだ k に届かない。": "Visit node 1. count=1. Not yet at k.",
    "ノード 1 の右部分木へ進む。": "Move to the right subtree of node 1.",
    "ノード 1 の部分木を探索し終えた。": "Finished exploring the subtree of node 1.",
    "ノード 2 を訪問。count=2。まだ k に届かない。": "Visit node 2. count=2. Not yet at k.",
    "ノード 2 の右部分木へ進む。": "Move to the right subtree of node 2.",
    "ノード 2 の部分木を探索し終えた。": "Finished exploring the subtree of node 2.",
    "ノード 3 を訪問。count=3。k 番目に到達。": "Visit node 3. count=3. Reached the k-th.",
    "3 番目に小さい値は 3。": "The 3rd smallest value is 3.",
    "BST の中間順（左→自分→右）は昇順になる。2 番目を数える。": "BST inorder (left → self → right) becomes ascending. Count the 2nd.",
    "ノード 2 を訪問。count=2。k 番目に到達。": "Visit node 2. count=2. Reached the k-th.",
    "2 番目に小さい値は 2。": "The 2nd smallest value is 2."
  },
  "details": {}
}
