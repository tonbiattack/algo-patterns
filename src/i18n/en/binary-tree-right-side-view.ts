import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Binary Tree Right Side View lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Binary Tree Right Side View",
  "summary": "BFS the binary tree level by level and take the last node of each level to get the sequence of values visible from the right side.",
  "pattern": "BFS — rightmost node of each level",
  "problem": "Given a binary tree, return the values of the nodes visible when viewed from the right side, in order from top to bottom.\n\nVisible from the right side means the rightmost node at each depth.",
  "inputSpec": "Input a level-order array. Use null for empty spots. Example: 1, 2, 3, null, 5, null, 4",
  "outputSpec": "Return the values visible from the right side in top-to-bottom order, separated by spaces. Example: 1 3 4",
  "constraints": [
    "0 ≤ number of nodes ≤ 15",
    "Values are integers or null",
    "The root is not null"
  ],
  "applicability": [
    "You want to take one representative per depth (rightmost or leftmost).",
    "A BFS that processes the tree level by level is natural to write.",
    "The \"visible\" node is determined as exactly one per depth."
  ],
  "counterexamples": [
    "If you want the leftmost instead of the rightmost, take the first node of each level (Left Side View).",
    "It can also be solved with DFS, but BFS is more straightforward for managing level order."
  ],
  "insight": "The node visible from the right side is \"the rightmost node at each depth\". If you process nodes at the same depth from left to right with BFS, the last node seen in that level is the rightmost one. As long as you split the levels correctly, you just pick one node per level to get the answer.",
  "pitfalls": [
    "If you only follow the rightmost branch of the tree, you miss cases where a deep left branch is visible from the right.",
    "Do not confuse the level-order array index with \"rightmost\" (the BFS processing order is the reference).",
    "Do not push null nodes into the queue."
  ],
  "tags": [
    "Tree",
    "BFS",
    "Queue",
    "Binary Tree"
  ],
  "presets": [
    "Basic",
    "Deep left",
    "Straight line"
  ],
  "cases": [
    "Basic",
    "Deep left",
    "Single node"
  ],
  "complexityNote": "Each node is visited once. The queue holds one level at a time.",
  "bruteForceName": "DFS that records the node with the maximum x coordinate at each depth",
  "bruteForce": "It can also be solved by DFS that updates the last right-side node visited at each depth. BFS makes the meaning of levels more intuitive.",
  "steps": {
    "根から BFS で層ごとに走査する。右側から見えるのは各層の最後のノード。": "Traverse level by level from the root with BFS. The node visible from the right side is the last node of each level.",
    "層 0 には 1 個のノードがある: [1]。": "Level 0 has 1 node: [1].",
    "ノード 1 を見る。この層の最後なので右側から見える。": "Look at node 1. It is the last of this level, so it is visible from the right side.",
    "結果に 1 を追加する。": "Append 1 to the result.",
    "層 1 には 2 個のノードがある: [2, 3]。": "Level 1 has 2 nodes: [2, 3].",
    "ノード 2 を見る。まだこの層に後続がある。": "Look at node 2. There are still more nodes in this level.",
    "ノード 3 を見る。この層の最後なので右側から見える。": "Look at node 3. It is the last of this level, so it is visible from the right side.",
    "結果に 3 を追加する。": "Append 3 to the result.",
    "層 2 には 2 個のノードがある: [5, 4]。": "Level 2 has 2 nodes: [5, 4].",
    "ノード 5 を見る。まだこの層に後続がある。": "Look at node 5. There are still more nodes in this level.",
    "ノード 4 を見る。この層の最後なので右側から見える。": "Look at node 4. It is the last of this level, so it is visible from the right side.",
    "結果に 4 を追加する。": "Append 4 to the result.",
    "全層を処理した。右側から見える値は [1, 3, 4]。": "All levels have been processed. The values visible from the right side are [1, 3, 4].",
    "層 2 には 1 個のノードがある: [4]。": "Level 2 has 1 node: [4].",
    "層 1 には 1 個のノードがある: [2]。": "Level 1 has 1 node: [2].",
    "ノード 2 を見る。この層の最後なので右側から見える。": "Look at node 2. It is the last of this level, so it is visible from the right side.",
    "結果に 2 を追加する。": "Append 2 to the result.",
    "全層を処理した。右側から見える値は [1, 2]。": "All levels have been processed. The values visible from the right side are [1, 2].",
    "全層を処理した。右側から見える値は [1]。": "All levels have been processed. The values visible from the right side are [1]."
  },
  "details": {}
}
