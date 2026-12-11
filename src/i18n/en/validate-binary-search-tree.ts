import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Validate Binary Search Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Validate Binary Search Tree",
  "summary": "Propagate the allowed value range (min, max) from parent to each node, and use DFS to check that every node is within its range.",
  "pattern": "Min/max bound propagation",
  "problem": "Given a binary tree, determine whether it is a valid binary search tree (BST).\n\nA valid BST is a tree where, for every node, \"all values in the left subtree < the node's value < all values in the right subtree\" holds.",
  "inputSpec": "Enter the level-order array. Use null for empty spots. Example: 2, 1, 3",
  "outputSpec": "Return 'true' if it is a valid BST, otherwise 'false'.",
  "constraints": [
    "Number of nodes is 1–15",
    "Values are integers",
    "The root is not null"
  ],
  "applicability": [
    "You want to verify that a BST is valid.",
    "A local parent-child comparison is not enough; constraints from ancestors are needed.",
    "You can write a preorder DFS that passes min/max bounds to each node."
  ],
  "counterexamples": [
    "Checking only 'left < parent < right' between parent and child misses cases that violate an ancestor's constraint deeper in the tree.",
    "How duplicate values are handled depends on the problem definition (here, strict inequality < is required)."
  ],
  "insight": "The BST condition is not just 'the left child is smaller than the parent'. A left child inside the right subtree must not become larger than an ancestor far above. So give each node an allowed range (min, max): when going left, update the upper bound to node.val; when going right, update the lower bound to node.val. If any node is outside its range, it is invalid.",
  "pitfalls": [
    "Judging only by parent-child ordering and missing an ancestor's constraint (a classic bug).",
    "Comparing bounds with <= and wrongly allowing duplicate values (a strict BST requires <).",
    "Initializing min/max narrower than the actual value domain (start with something like ±∞)."
  ],
  "tags": [
    "Tree",
    "DFS",
    "BST",
    "Binary tree"
  ],
  "presets": [
    "Valid BST",
    "Invalid (ancestor constraint violated)",
    "Valid (deeper)"
  ],
  "cases": [
    "Valid",
    "Ancestor constraint violated",
    "Valid (deeper)"
  ],
  "complexityNote": "n is the number of nodes, h is the height. Each node is visited once.",
  "bruteForceName": "Check whether the inorder traversal is strictly increasing",
  "bruteForce": "You could collect values with an inorder traversal and check whether they are strictly increasing. The min/max DFS can decide incrementally without holding an array.",
  "steps": {
    "根から DFS し、各ノードに許される範囲 (min, max) を渡す。範囲外なら BST ではない。": "DFS from the root, passing the allowed range (min, max) to each node. If any node is outside its range, it is not a BST.",
    "ノード 2 を検査。許される範囲は (-∞, +∞)。": "Inspect node 2. The allowed range is (-∞, +∞).",
    "2 は範囲内。左部分木には上限 2、右部分木には下限 2 を伝える。": "2 is within range. Pass upper bound 2 to the left subtree and lower bound 2 to the right subtree.",
    "ノード 1 を検査。許される範囲は (-∞, 2)。": "Inspect node 1. The allowed range is (-∞, 2).",
    "1 は範囲内。左部分木には上限 1、右部分木には下限 1 を伝える。": "1 is within range. Pass upper bound 1 to the left subtree and lower bound 1 to the right subtree.",
    "ノード 1: 左右とも OK。この部分木は BST 条件を満たす。": "Node 1: both left and right are OK. This subtree satisfies the BST condition.",
    "ノード 3 を検査。許される範囲は (2, +∞)。": "Inspect node 3. The allowed range is (2, +∞).",
    "3 は範囲内。左部分木には上限 3、右部分木には下限 3 を伝える。": "3 is within range. Pass upper bound 3 to the left subtree and lower bound 3 to the right subtree.",
    "ノード 3: 左右とも OK。この部分木は BST 条件を満たす。": "Node 3: both left and right are OK. This subtree satisfies the BST condition.",
    "ノード 2: 左右とも OK。この部分木は BST 条件を満たす。": "Node 2: both left and right are OK. This subtree satisfies the BST condition.",
    "すべてのノードが範囲内。BST は有効。": "All nodes are within range. The BST is valid.",
    "ノード 5 を検査。許される範囲は (-∞, +∞)。": "Inspect node 5. The allowed range is (-∞, +∞).",
    "5 は範囲内。左部分木には上限 5、右部分木には下限 5 を伝える。": "5 is within range. Pass upper bound 5 to the left subtree and lower bound 5 to the right subtree.",
    "ノード 1 を検査。許される範囲は (-∞, 5)。": "Inspect node 1. The allowed range is (-∞, 5).",
    "ノード 4 を検査。許される範囲は (5, +∞)。": "Inspect node 4. The allowed range is (5, +∞).",
    "4 は範囲 (5, +∞) の外。BST 条件違反。": "4 is outside the range (5, +∞). BST condition violated.",
    "ノード 5: 右部分木が BST 条件違反だった。": "Node 5: the right subtree violated the BST condition.",
    "範囲外のノードがあり、BST は無効。": "There is a node outside its range, so the BST is invalid.",
    "ノード 8 を検査。許される範囲は (-∞, +∞)。": "Inspect node 8. The allowed range is (-∞, +∞).",
    "8 は範囲内。左部分木には上限 8、右部分木には下限 8 を伝える。": "8 is within range. Pass upper bound 8 to the left subtree and lower bound 8 to the right subtree.",
    "ノード 3 を検査。許される範囲は (-∞, 8)。": "Inspect node 3. The allowed range is (-∞, 8).",
    "ノード 1 を検査。許される範囲は (-∞, 3)。": "Inspect node 1. The allowed range is (-∞, 3).",
    "ノード 6 を検査。許される範囲は (3, 8)。": "Inspect node 6. The allowed range is (3, 8).",
    "6 は範囲内。左部分木には上限 6、右部分木には下限 6 を伝える。": "6 is within range. Pass upper bound 6 to the left subtree and lower bound 6 to the right subtree.",
    "ノード 6: 左右とも OK。この部分木は BST 条件を満たす。": "Node 6: both left and right are OK. This subtree satisfies the BST condition.",
    "ノード 10 を検査。許される範囲は (8, +∞)。": "Inspect node 10. The allowed range is (8, +∞).",
    "10 は範囲内。左部分木には上限 10、右部分木には下限 10 を伝える。": "10 is within range. Pass upper bound 10 to the left subtree and lower bound 10 to the right subtree.",
    "ノード 14 を検査。許される範囲は (10, +∞)。": "Inspect node 14. The allowed range is (10, +∞).",
    "14 は範囲内。左部分木には上限 14、右部分木には下限 14 を伝える。": "14 is within range. Pass upper bound 14 to the left subtree and lower bound 14 to the right subtree.",
    "ノード 14: 左右とも OK。この部分木は BST 条件を満たす。": "Node 14: both left and right are OK. This subtree satisfies the BST condition.",
    "ノード 10: 左右とも OK。この部分木は BST 条件を満たす。": "Node 10: both left and right are OK. This subtree satisfies the BST condition.",
    "ノード 8: 左右とも OK。この部分木は BST 条件を満たす。": "Node 8: both left and right are OK. This subtree satisfies the BST condition."
  },
  "details": {}
}
