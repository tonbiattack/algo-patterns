import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Articulation Points lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Articulation Point Detection",
  "summary": "Use a DFS tree and lowlink values to find articulation points (vertices whose removal increases the number of connected components).",
  "pattern": "Articulation Points — lowlink",
  "problem": "In an undirected graph, find all vertices whose removal increases the number of connected components (articulation points). Given vertex names and a list of undirected edges, return the articulation point names as an array in lexicographic order.",
  "inputSpec": "Enter undirected edges as a comma-separated list. The format is A-B. Vertex names are alphanumeric strings of 1 to a few characters. Example: A-B, B-C, C-A, B-D",
  "outputSpec": "Return the array of articulation points as a JSON string. Example: [\"B\"]",
  "constraints": [
    "1 ≤ number of vertices ≤ 8",
    "0 ≤ number of edges ≤ 16",
    "Edges are undirected and have no self-loops",
    "Duplicate edges are ignored"
  ],
  "applicability": [
    "You want to find single points of failure in a network.",
    "You want to identify vertices that are critical to connectivity in an undirected graph.",
    "You want to judge vertex importance from parent-child relations in a DFS tree."
  ],
  "counterexamples": [
    "If you want single points of failure among edges, that is bridge detection.",
    "Dominators or strong connectivity in directed graphs need different definitions and algorithms.",
    "If vertices or edges change dynamically, static DFS cannot keep up."
  ],
  "insight": "In a DFS tree, a non-root vertex u is an articulation point when some child v has a subtree that cannot reach above u (low[v] >= disc[u]). The root is an articulation point only when it has 2 or more DFS-tree children.",
  "pitfalls": [
    "The condition differs for the root and non-root (root: number of children, non-root: low[v] >= disc[u]).",
    "The bridge condition is low[v] > disc[u], but the articulation-point condition is low[v] >= disc[u]. The presence of equality differs.",
    "Do not treat the undirected edge to the parent as a back edge. For a disconnected graph, run DFS from each component."
  ],
  "tags": [
    "Graph",
    "Articulation Point",
    "lowlink",
    "DFS",
    "Undirected Graph"
  ],
  "presets": [
    "Basic (1 articulation point)",
    "No bridge (cycle)"
  ],
  "cases": [
    "Basic (1 articulation point)",
    "Cycle (no articulation point)",
    "Straight line (middle nodes are articulation points)",
    "Disconnected (per component)"
  ],
  "complexityNote": "Each vertex and each edge is visited only a constant number of times.",
  "bruteForceName": "Remove vertices one by one and check connectivity",
  "bruteForce": "For each vertex, run BFS/DFS on the graph with it removed and see whether the number of connected components increases. A full traversal is needed per vertex.",
  "steps": {
    "隣接リストを作る。disc/low を未設定にし、時刻 timer = 0 から始める。": "Build the adjacency list. Leave disc/low unset and start at time timer = 0.",
    "未訪問の頂点 A から DFS を始める（非連結成分の入口）。": "Start DFS from unvisited vertex A (entry of a disconnected component).",
    "頂点 A を訪問する。disc/low = 0 を記録する。": "Visit vertex A. Record disc/low = 0.",
    "A - B: B は未訪問。木辺として DFS する（子の数 = 1）。": "A - B: B is unvisited. DFS as a tree edge (child count = 1).",
    "頂点 B を訪問する。disc/low = 1 を記録する。": "Visit vertex B. Record disc/low = 1.",
    "B - A は親への辺なので飛ばす。": "B - A is an edge to the parent, so skip it.",
    "B - C: C は未訪問。木辺として DFS する（子の数 = 1）。": "B - C: C is unvisited. DFS as a tree edge (child count = 1).",
    "頂点 C を訪問する。disc/low = 2 を記録する。": "Visit vertex C. Record disc/low = 2.",
    "C - A: A は訪問済みの後退辺。low[C] = min(low[C], disc[A]) = 0。": "C - A: A is a visited back edge. low[C] = min(low[C], disc[A]) = 0.",
    "C - B は親への辺なので飛ばす。": "C - B is an edge to the parent, so skip it.",
    "C から戻った。low[B] = min(low[B], low[C]) = 0。": "Returned from C. low[B] = min(low[B], low[C]) = 0.",
    "C の部分木は B より上へも戻れる（low[C]=0, disc[B]=1）。この辺では B を関節点と確定しない。": "C's subtree can also reach above B (low[C]=0, disc[B]=1). Do not confirm B as an articulation point on this edge.",
    "B - D: D は未訪問。木辺として DFS する（子の数 = 2）。": "B - D: D is unvisited. DFS as a tree edge (child count = 2).",
    "頂点 D を訪問する。disc/low = 3 を記録する。": "Visit vertex D. Record disc/low = 3.",
    "D - B は親への辺なので飛ばす。": "D - B is an edge to the parent, so skip it.",
    "D から戻った。low[B] = min(low[B], low[D]) = 0。": "Returned from D. low[B] = min(low[B], low[D]) = 0.",
    "low[D] (3) >= disc[B] (1)。D の部分木は B より上へ戻れないので B は関節点。": "low[D] (3) >= disc[B] (1). D's subtree cannot reach above B, so B is an articulation point.",
    "B から戻った。low[A] = min(low[A], low[B]) = 0。": "Returned from B. low[A] = min(low[A], low[B]) = 0.",
    "B の部分木は A より上へも戻れる（low[B]=0, disc[A]=0）。この辺では A を関節点と確定しない。": "B's subtree can also reach above A (low[B]=0, disc[A]=0). Do not confirm A as an articulation point on this edge.",
    "A - C: C は訪問済みの後退辺。low[A] = min(low[A], disc[C]) = 0。": "A - C: C is a visited back edge. low[A] = min(low[A], disc[C]) = 0.",
    "全頂点を訪問した。関節点は 1 個: [\"B\"]": "All vertices visited. Articulation points: 1: [\"B\"]",
    "全頂点を訪問した。関節点は 0 個: []": "All vertices visited. Articulation points: 0: []",
    "C - D: D は未訪問。木辺として DFS する（子の数 = 1）。": "C - D: D is unvisited. DFS as a tree edge (child count = 1).",
    "D - C は親への辺なので飛ばす。": "D - C is an edge to the parent, so skip it.",
    "D から戻った。low[C] = min(low[C], low[D]) = 2。": "Returned from D. low[C] = min(low[C], low[D]) = 2.",
    "low[D] (3) >= disc[C] (2)。D の部分木は C より上へ戻れないので C は関節点。": "low[D] (3) >= disc[C] (2). D's subtree cannot reach above C, so C is an articulation point.",
    "C から戻った。low[B] = min(low[B], low[C]) = 1。": "Returned from C. low[B] = min(low[B], low[C]) = 1.",
    "low[C] (2) >= disc[B] (1)。C の部分木は B より上へ戻れないので B は関節点。": "low[C] (2) >= disc[B] (1). C's subtree cannot reach above B, so B is an articulation point.",
    "B の部分木は A より上へも戻れる（low[B]=1, disc[A]=0）。この辺では A を関節点と確定しない。": "B's subtree can also reach above A (low[B]=1, disc[A]=0). Do not confirm A as an articulation point on this edge.",
    "全頂点を訪問した。関節点は 2 個: [\"B\",\"C\"]": "All vertices visited. Articulation points: 2: [\"B\",\"C\"]",
    "未訪問の頂点 D から DFS を始める（非連結成分の入口）。": "Start DFS from unvisited vertex D (entry of a disconnected component).",
    "D - E: E は未訪問。木辺として DFS する（子の数 = 1）。": "D - E: E is unvisited. DFS as a tree edge (child count = 1).",
    "頂点 E を訪問する。disc/low = 4 を記録する。": "Visit vertex E. Record disc/low = 4.",
    "E - D は親への辺なので飛ばす。": "E - D is an edge to the parent, so skip it.",
    "E から戻った。low[D] = min(low[D], low[E]) = 3。": "Returned from E. low[D] = min(low[D], low[E]) = 3.",
    "E の部分木は D より上へも戻れる（low[E]=4, disc[D]=3）。この辺では D を関節点と確定しない。": "E's subtree can also reach above D (low[E]=4, disc[D]=3). Do not confirm D as an articulation point on this edge."
  },
  "details": {}
}
