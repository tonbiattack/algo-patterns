import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Union-Find lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Managing Connected Components with Union-Find",
  "summary": "Represent sets with a parent array, and make root lookups almost constant time with union by size and path compression.",
  "pattern": "Union-Find — disjoint sets",
  "problem": "We connect islands with bridges one by one. After adding each bridge, we want to know how many groups the whole set is split into.\n\nGiven a number of vertices n and a list of undirected edges, union edges in order and return the final number of connected components.",
  "inputSpec": "Enter in the format \"number of vertices | list of edges\". Edges are written as undirected like 0-1. Example: 5 | 0-1, 2-3, 1-2",
  "outputSpec": "Return the final number of connected components as an integer.",
  "constraints": [
    "1 ≤ n ≤ 12",
    "Vertices are integers from 0 to n-1",
    "Edges are undirected, no self-loops",
    "The same edge is not given twice"
  ],
  "applicability": [
    "You repeatedly do \"are they in the same group?\" checks and \"merge groups\" operations.",
    "Edge additions are the main operation and no deletions happen (offline union).",
    "You want to maintain the number of connected components or group sizes."
  ],
  "counterexamples": [
    "Edge deletions are also needed → basic Union-Find cannot handle this (a different dynamic connectivity method is needed).",
    "Shortest distance is needed → Union-Find manages reachability/groups and does not hold distances.",
    "If the graph is fixed and you only count components once, BFS is enough and the implementation is more straightforward."
  ],
  "insight": "Represent each set as a rooted tree, where parent[x] points to x itself if x is the root. find just climbs up to the root. Union by size attaches the smaller tree under the larger one, and path compression connects visited nodes directly to the root, making the tree almost flat and giving nearly O(1) amortized time.",
  "pitfalls": [
    "Always compare the roots of both sides before union. If the roots are the same, do nothing (do not decrease the component count).",
    "Without path compression, a skewed tree can degrade to O(n).",
    "When reattaching with union by size/rank, connect \"root to root\". Connecting non-root nodes breaks the tree."
  ],
  "tags": [
    "Union-Find",
    "Disjoint Set",
    "Connected components",
    "Path compression"
  ],
  "presets": [
    "Basic (2 components)",
    "All connected",
    "Has an isolated vertex"
  ],
  "cases": [
    "Basic (2 components)",
    "All connected",
    "Has an isolated vertex",
    "No edges"
  ],
  "complexityNote": "α is the inverse Ackermann function, practically almost constant.",
  "bruteForceName": "Recount connected components with BFS every time",
  "bruteForce": "Doing BFS over the whole graph every time an edge is added repeats the same search. Union-Find can maintain merges and checks in almost constant time.",
  "steps": {
    "各頂点を自分自身を親とする集合にする。成分数は頂点数 n。": "Make each vertex a set whose parent is itself. The component count is the number of vertices n.",
    "辺 0-1 を処理する。両端の根を調べる。": "Process edge 0-1. Look up the roots of both ends.",
    "a = 0 は自分が根（parent[0] = 0）。": "a = 0 is its own root (parent[0] = 0).",
    "b = 1 は自分が根（parent[1] = 1）。": "b = 1 is its own root (parent[1] = 1).",
    "根が異なる（0 と 1）。サイズが大きい方の根 0 に 1 をつなぐ（union by size）。成分数は 4。": "Roots differ (0 and 1). Attach 1 under the larger root 0 (union by size). The component count is 4.",
    "辺 2-3 を処理する。両端の根を調べる。": "Process edge 2-3. Look up the roots of both ends.",
    "a = 2 は自分が根（parent[2] = 2）。": "a = 2 is its own root (parent[2] = 2).",
    "b = 3 は自分が根（parent[3] = 3）。": "b = 3 is its own root (parent[3] = 3).",
    "根が異なる（2 と 3）。サイズが大きい方の根 2 に 3 をつなぐ（union by size）。成分数は 3。": "Roots differ (2 and 3). Attach 3 under the larger root 2 (union by size). The component count is 3.",
    "辺 1-2 を処理する。両端の根を調べる。": "Process edge 1-2. Look up the roots of both ends.",
    "a = 1 から根をたどると 1 -> 0。根は 0。": "Following the root from a = 1 gives 1 -> 0. The root is 0.",
    "b = 2 は自分が根（parent[2] = 2）。": "b = 2 is its own root (parent[2] = 2).",
    "根が異なる（0 と 2）。サイズが大きい方の根 0 に 2 をつなぐ（union by size）。成分数は 2。": "Roots differ (0 and 2). Attach 2 under the larger root 0 (union by size). The component count is 2.",
    "すべての辺を処理した。連結成分の数は 2。": "All edges have been processed. The number of connected components is 2.",
    "根が異なる（0 と 1）。サイズが大きい方の根 0 に 1 をつなぐ（union by size）。成分数は 3。": "Roots differ (0 and 1). Attach 1 under the larger root 0 (union by size). The component count is 3.",
    "a = 2 から根をたどると 2 -> 0。根は 0。": "Following the root from a = 2 gives 2 -> 0. The root is 0.",
    "根が異なる（0 と 3）。サイズが大きい方の根 0 に 3 をつなぐ（union by size）。成分数は 1。": "Roots differ (0 and 3). Attach 3 under the larger root 0 (union by size). The component count is 1.",
    "すべての辺を処理した。連結成分の数は 1。": "All edges have been processed. The number of connected components is 1.",
    "すべての辺を処理した。連結成分の数は 3。": "All edges have been processed. The number of connected components is 3."
  },
  "details": {}
}
