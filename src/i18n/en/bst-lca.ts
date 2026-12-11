import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the BST LCA lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Lowest Common Ancestor of a Binary Search Tree",
  "summary": "If both are smaller go left, if both are larger go right; the node where they split is the lowest common ancestor.",
  "pattern": "Descent by value comparison — BST split point",
  "problem": "Given the root of a binary search tree and two values p and q that exist in the tree, find the deepest node that has both p and q as descendants (the lowest common ancestor).\n\nThe input is the BST given as a level-order array and p, q separated by \"|\".",
  "inputSpec": "Write the BST level-order array, then a \"|\" separator, then p, q. Use null for empty spots. Example: 6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 8",
  "outputSpec": "Return the value of the lowest common ancestor (e.g. 6).",
  "constraints": [
    "1 ≤ number of nodes ≤ 15",
    "Values are unique integers",
    "p ≠ q, and p and q exist in the tree"
  ],
  "applicability": [
    "The target is a binary search tree, and the ancestor can be decided by value comparison alone.",
    "You want to know the positional relationship of two nodes (their split point) in O(h).",
    "You want to descend without using extra memory relative to the tree height h."
  ],
  "counterexamples": [
    "In a general binary tree the left/right ordering is not guaranteed, so this descent cannot be used (follow parents or compare root-to-node paths instead).",
    "Even in a BST, duplicate values break the \"smaller/larger\" decision."
  ],
  "insight": "In a BST, values smaller than a node are always in its left subtree, and larger values are always in its right subtree. If p and q are on the same side, both are inside that subtree and the LCA is lower. The node where they split is the first common ancestor.",
  "pitfalls": [
    "If p or q is equal to the node itself, treat it as a split (do not descend further).",
    "Mistaking \"both are smaller\" for \"either is smaller\" makes you descend too far and lose sight of the larger value.",
    "Applying this to a non-BST can return a node that is not a common ancestor."
  ],
  "tags": [
    "Tree",
    "Binary Search Tree",
    "BST",
    "LCA"
  ],
  "presets": [
    "Basic",
    "Close ancestor",
    "Small tree"
  ],
  "cases": [
    "Basic",
    "Close ancestor",
    "Small tree"
  ],
  "complexityNote": "h is the height of the tree. Each level does just one comparison and uses no extra memory.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "根 6 から探索を始める。p = 2, q = 8。": "Start the search at root 6. p = 2, q = 8.",
    "p = 2 と q = 8 が 6 の左右に分かれた（または一方が 6）。6 が最小共通祖先。": "p = 2 and q = 8 split to the left and right of 6 (or one is 6). 6 is the lowest common ancestor.",
    "根 6 から探索を始める。p = 2, q = 4。": "Start the search at root 6. p = 2, q = 4.",
    "p = 2 も q = 4 も 6 より小さい。左の子 2 へ進む。": "Both p = 2 and q = 4 are smaller than 6. Move to the left child 2.",
    "p = 2 と q = 4 が 2 の左右に分かれた（または一方が 2）。2 が最小共通祖先。": "p = 2 and q = 4 split to the left and right of 2 (or one is 2). 2 is the lowest common ancestor.",
    "根 2 から探索を始める。p = 1, q = 3。": "Start the search at root 2. p = 1, q = 3.",
    "p = 1 と q = 3 が 2 の左右に分かれた（または一方が 2）。2 が最小共通祖先。": "p = 1 and q = 3 split to the left and right of 2 (or one is 2). 2 is the lowest common ancestor."
  },
  "details": {}
}
