import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Binary Tree Maximum Path Sum lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Binary Tree Maximum Path Sum",
  "summary": "Update the answer with the path sum that peaks at each node, and return to the parent only the gain from one side. Discard negative gains.",
  "pattern": "One-sided maximum gain",
  "problem": "A path in a binary tree is a sequence of nodes connecting adjacent parent-child pairs, and the same node cannot be visited twice (it does not have to pass through the root).\n\nFind the maximum sum of values along any path (the maximum path sum).",
  "inputSpec": "Input a level-order array. Use null for empty spots. Example: -10,9,20,null,null,15,7",
  "outputSpec": "Return the maximum path sum as an integer.",
  "constraints": [
    "1 ≤ number of nodes ≤ 15",
    "Values are integers in -1000 to 1000"
  ],
  "applicability": [
    "You want the maximum sum of a path on a tree (it does not have to pass through the root).",
    "You can make a path that uses a node as the \"turning point (peak)\" a candidate for all answers.",
    "A DFS where the value returned to the parent and the value used to update the answer are different."
  ],
  "counterexamples": [
    "If the path is limited to a straight line from root to leaf, a simpler DFS is enough.",
    "If a node can be visited any number of times, it's a different problem (this problem allows at most once).",
    "Longest path in a general graph with edge weights has different difficulty."
  ],
  "insight": "If you treat each node as the highest point (peak) of a path, the path through it is \"gain coming up from the left + self + gain coming up from the right\". But you can only return one side to the parent because you cannot branch. A negative gain means \"don't take it\" is better, so clamp to 0. Making every node a peak candidate leaves no misses.",
  "pitfalls": [
    "Returning both left and right to the parent makes the path branch (violates the path definition).",
    "In a tree with only negative values, \"choose nothing\" (0) is invalid. A single node can be the answer.",
    "The initial value of best is -∞ (to handle the all-negative case)."
  ],
  "tags": [
    "Binary Tree",
    "DFS",
    "Recursion",
    "Path"
  ],
  "presets": [
    "Basic",
    "All negative"
  ],
  "cases": [
    "Basic",
    "Single",
    "All negative"
  ],
  "complexityNote": "Visit each node once. The recursion stack is height h.",
  "bruteForceName": "Enumerate paths between all node pairs",
  "bruteForce": "Computing the path between any two nodes each time causes a lot of duplication. DFS can aggregate gains into a single traversal.",
  "steps": {
    "各ノードで「このノードを通るパスの最大」と「親に返せる片側利得」を計算する。": "At each node, compute \"the maximum path passing through this node\" and \"the one-sided gain that can be returned to the parent\".",
    "ノード -10 に入る。左右の利得を求める。": "Enter node -10. Compute left and right gains.",
    "ノード 9 に入る。左右の利得を求める。": "Enter node 9. Compute left and right gains.",
    "ノード 9 を頂点に通るパス: 9 + 0 + 0 = 9。best=9。": "Path passing through node 9 as the peak: 9 + 0 + 0 = 9. best=9.",
    "親に返す片側利得は 9 + max(0, 0) = 9（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is 9 + max(0, 0) = 9 (only one side can be lifted upward).",
    "ノード 20 に入る。左右の利得を求める。": "Enter node 20. Compute left and right gains.",
    "ノード 15 に入る。左右の利得を求める。": "Enter node 15. Compute left and right gains.",
    "ノード 15 を頂点に通るパス: 15 + 0 + 0 = 15。best=15。": "Path passing through node 15 as the peak: 15 + 0 + 0 = 15. best=15.",
    "親に返す片側利得は 15 + max(0, 0) = 15（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is 15 + max(0, 0) = 15 (only one side can be lifted upward).",
    "ノード 7 に入る。左右の利得を求める。": "Enter node 7. Compute left and right gains.",
    "ノード 7 を頂点に通るパス: 7 + 0 + 0 = 7。best=15。": "Path passing through node 7 as the peak: 7 + 0 + 0 = 7. best=15.",
    "親に返す片側利得は 7 + max(0, 0) = 7（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is 7 + max(0, 0) = 7 (only one side can be lifted upward).",
    "ノード 20 を頂点に通るパス: 20 + 15 + 7 = 42。best=42。": "Path passing through node 20 as the peak: 20 + 15 + 7 = 42. best=42.",
    "親に返す片側利得は 20 + max(15, 7) = 35（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is 20 + max(15, 7) = 35 (only one side can be lifted upward).",
    "ノード -10 を頂点に通るパス: -10 + 9 + 35 = 34。best=42。": "Path passing through node -10 as the peak: -10 + 9 + 35 = 34. best=42.",
    "親に返す片側利得は -10 + max(9, 35) = 25（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is -10 + max(9, 35) = 25 (only one side can be lifted upward).",
    "全ノードを調べた。最大パス和は 42。": "Checked all nodes. The maximum path sum is 42.",
    "ノード -3 に入る。左右の利得を求める。": "Enter node -3. Compute left and right gains.",
    "ノード -2 に入る。左右の利得を求める。": "Enter node -2. Compute left and right gains.",
    "ノード -2 を頂点に通るパス: -2 + 0 + 0 = -2。best=-2。": "Path passing through node -2 as the peak: -2 + 0 + 0 = -2. best=-2.",
    "親に返す片側利得は -2 + max(0, 0) = -2（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is -2 + max(0, 0) = -2 (only one side can be lifted upward).",
    "ノード -1 に入る。左右の利得を求める。": "Enter node -1. Compute left and right gains.",
    "ノード -1 を頂点に通るパス: -1 + 0 + 0 = -1。best=-1。": "Path passing through node -1 as the peak: -1 + 0 + 0 = -1. best=-1.",
    "親に返す片側利得は -1 + max(0, 0) = -1（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is -1 + max(0, 0) = -1 (only one side can be lifted upward).",
    "ノード -3 を頂点に通るパス: -3 + 0 + 0 = -3。best=-1。": "Path passing through node -3 as the peak: -3 + 0 + 0 = -3. best=-1.",
    "親に返す片側利得は -3 + max(0, 0) = -3（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is -3 + max(0, 0) = -3 (only one side can be lifted upward).",
    "全ノードを調べた。最大パス和は -1。": "Checked all nodes. The maximum path sum is -1.",
    "ノード 5 に入る。左右の利得を求める。": "Enter node 5. Compute left and right gains.",
    "ノード 5 を頂点に通るパス: 5 + 0 + 0 = 5。best=5。": "Path passing through node 5 as the peak: 5 + 0 + 0 = 5. best=5.",
    "親に返す片側利得は 5 + max(0, 0) = 5（片側しか上に持ち上げられない）。": "The one-sided gain to return to the parent is 5 + max(0, 0) = 5 (only one side can be lifted upward).",
    "全ノードを調べた。最大パス和は 5。": "Checked all nodes. The maximum path sum is 5."
  },
  "details": {}
}
