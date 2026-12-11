import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Invert Binary Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Invert Binary Tree",
  "summary": "Recursively swapping the left and right children at each node turns the whole tree into its mirror image.",
  "pattern": "Left-right swap",
  "problem": "You want to invert a binary tree like a mirror. Return the tree in which the left and right children of every node have been swapped.\n\nThe input is given as a level-order array.",
  "inputSpec": "Enter a level-order array. Use null for empty spots. Example: 4, 2, 7, 1, 3, 6, 9",
  "outputSpec": "Return the inverted tree in level order, separated by spaces. Omit extra trailing nulls.",
  "constraints": [
    "0 ≤ number of nodes ≤ 15",
    "Values are integers or null",
    "The root is not null"
  ],
  "applicability": [
    "You want to create the mirror image of a tree.",
    "Applying the same local operation (left-right swap) at each node solves the whole problem.",
    "As basic practice with recursion and DFS."
  ],
  "counterexamples": [
    "A general graph has no notion of \"left\" and \"right\".",
    "If you want a different transformation while preserving BST ordering, the invariant breaks (inverting breaks the BST property)."
  ],
  "insight": "Inverting a tree is repeating a local operation. If you swap the left and right of a node and also invert its left and right subtrees, the whole tree becomes a mirror image recursively. You only need to touch each node once.",
  "pitfalls": [
    "If you only swap the left and right children and forget to process the subtrees recursively, only one level is inverted (though if you \"swap first, then go to the children,\" the whole tree is naturally inverted).",
    "Do not forget the base case that stops at a null node.",
    "When handling child indices (2*i+1, 2*i+2) in an array representation, watch out for out-of-bounds access."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Recursion",
    "Binary Tree"
  ],
  "presets": [
    "Basic",
    "Small tree",
    "Skewed"
  ],
  "cases": [
    "Basic",
    "Small tree",
    "Skewed"
  ],
  "complexityNote": "n is the number of nodes, h is the height of the tree. The recursion stack grows to the height.",
  "bruteForceName": "Build a new tree",
  "bruteForce": "A method that traverses the original tree and builds a separate new tree with left and right swapped. It is easy to understand but uses extra memory.",
  "steps": {
    "根 4 から再帰的に左右を入れ替える。": "Starting at root 4, recursively swap left and right.",
    "ノード 4: 左(2) と 右(7) を交換する。": "Node 4: swap left (2) and right (7).",
    "交換後の木を確認する。": "Check the tree after the swap.",
    "ノード 7: 左(6) と 右(9) を交換する。": "Node 7: swap left (6) and right (9).",
    "ノード 9: 左(null) と 右(null) を交換する。": "Node 9: swap left (null) and right (null).",
    "ノード 6: 左(null) と 右(null) を交換する。": "Node 6: swap left (null) and right (null).",
    "ノード 2: 左(1) と 右(3) を交換する。": "Node 2: swap left (1) and right (3).",
    "ノード 3: 左(null) と 右(null) を交換する。": "Node 3: swap left (null) and right (null).",
    "ノード 1: 左(null) と 右(null) を交換する。": "Node 1: swap left (null) and right (null).",
    "全ノードの交換が完了。結果は「4 7 2 9 6 3 1」。": "All node swaps are complete. The result is \"4 7 2 9 6 3 1\".",
    "根 2 から再帰的に左右を入れ替える。": "Starting at root 2, recursively swap left and right.",
    "全ノードの交換が完了。結果は「2 3 1」。": "All node swaps are complete. The result is \"2 3 1\".",
    "根 1 から再帰的に左右を入れ替える。": "Starting at root 1, recursively swap left and right.",
    "ノード 1: 左(2) と 右(null) を交換する。": "Node 1: swap left (2) and right (null).",
    "ノード 2: 左(3) と 右(null) を交換する。": "Node 2: swap left (3) and right (null).",
    "全ノードの交換が完了。結果は「1 null 2 null null null 3」。": "All node swaps are complete. The result is \"1 null 2 null null null 3\".",
    "ノード 1: 左(null) と 右(2) を交換する。": "Node 1: swap left (null) and right (2).",
    "ノード 2: 左(null) と 右(null) を交換する。": "Node 2: swap left (null) and right (null).",
    "全ノードの交換が完了。結果は「1 2」。": "All node swaps are complete. The result is \"1 2\"."
  },
  "details": {}
}
