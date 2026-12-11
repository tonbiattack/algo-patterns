import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Bridges lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Bridge Detection",
  "summary": "Use DFS visit times disc and lowlink to find edges (bridges) whose removal increases the number of connected components.",
  "pattern": "Bridge detection — lowlink",
  "problem": "In an undirected graph, find all edges (bridges) whose removal increases the number of connected components. You are given vertex names and a list of undirected edges. Return the bridges as an array of [u, v] (in lexicographic order), and sort the whole list in lexicographic order as well.",
  "inputSpec": "Enter undirected edges as a comma-separated list. The format is A-B. Vertex names are 1 to a few alphanumeric characters. Example: A-B, B-C, C-A, B-D",
  "outputSpec": "Return the array of bridges as a JSON string. Example: [[\"B\",\"D\"]]",
  "constraints": [
    "1 ≤ number of vertices ≤ 8",
    "0 ≤ number of edges ≤ 16",
    "Edges are undirected and have no self-loops",
    "Duplicate edges are ignored"
  ],
  "applicability": [
    "You want to find links that are single points of failure in a network.",
    "You want to identify weakly connected parts of an undirected graph.",
    "You want to judge the importance of an edge from the relationship between the DFS tree and back edges."
  ],
  "counterexamples": [
    "If you want to know single points of failure among vertices, it becomes the articulation point problem.",
    "For directed graphs, the definition and detection of bridges differ, so this undirected version cannot be used as is.",
    "If edges are added or removed dynamically, a static lowlink DFS cannot keep up."
  ],
  "insight": "Consider an edge u-v in the DFS tree (where u is the parent). If there is no back edge from v's subtree that goes above u, then removing u-v disconnects the v side. This can be detected by low[v] > disc[u].",
  "pitfalls": [
    "Treating the undirected edge to the parent as a back edge causes false positives. Always skip the parent.",
    "When updating low with a back edge, refer to disc[visited node] (for a tree edge to a child, use low[child]).",
    "For a disconnected graph, start DFS from each unvisited vertex of every connected component."
  ],
  "tags": [
    "Graph",
    "Bridge",
    "lowlink",
    "DFS",
    "Undirected graph"
  ],
  "presets": [
    "Basic (1 bridge)",
    "No bridges (cycle)"
  ],
  "cases": [
    "Basic (1 bridge)",
    "No bridges (cycle)",
    "Straight line (all bridges)",
    "Disconnected (isolated vertex)"
  ],
  "complexityNote": "Visits each vertex and each edge only a constant number of times.",
  "bruteForceName": "Remove each edge and check connectivity",
  "bruteForce": "For each edge, run BFS/DFS on the graph without it and see whether the number of connected components changes. A full search is needed for every edge, which is wasteful.",
  "steps": {
    "隣接リストを作る。disc/low を未設定にし、時刻 timer = 0 から始める。": "Build the adjacency list. Leave disc/low unset, and start from time timer = 0.",
    "未訪問の頂点 A から DFS を始める（非連結成分の入口）。": "Start DFS from unvisited vertex A (the entry of a connected component).",
    "頂点 A を訪問する。disc/low = 0 を記録する。": "Visit vertex A. Record disc/low = 0.",
    "A - B: B は未訪問。木辺として DFS する。": "A - B: B is unvisited. DFS it as a tree edge.",
    "頂点 B を訪問する。disc/low = 1 を記録する。": "Visit vertex B. Record disc/low = 1.",
    "B - A は親への辺なので飛ばす。": "B - A is the edge to the parent, so skip it.",
    "B - C: C は未訪問。木辺として DFS する。": "B - C: C is unvisited. DFS it as a tree edge.",
    "頂点 C を訪問する。disc/low = 2 を記録する。": "Visit vertex C. Record disc/low = 2.",
    "C - A: A は訪問済みの後退辺。low[C] = min(low[C], disc[A]) = 0。": "C - A: A is a visited back edge. low[C] = min(low[C], disc[A]) = 0.",
    "C - B は親への辺なので飛ばす。": "C - B is the edge to the parent, so skip it.",
    "C から戻った。low[B] = min(low[B], low[C]) = 0。": "Returned from C. low[B] = min(low[B], low[C]) = 0.",
    "low[C] (0) <= disc[B] (1) なので B-C は橋ではない（別経路がある）。": "low[C] (0) <= disc[B] (1), so B-C is not a bridge (there is another route).",
    "B - D: D は未訪問。木辺として DFS する。": "B - D: D is unvisited. DFS it as a tree edge.",
    "頂点 D を訪問する。disc/low = 3 を記録する。": "Visit vertex D. Record disc/low = 3.",
    "D - B は親への辺なので飛ばす。": "D - B is the edge to the parent, so skip it.",
    "D から戻った。low[B] = min(low[B], low[D]) = 0。": "Returned from D. low[B] = min(low[B], low[D]) = 0.",
    "low[D] (3) > disc[B] (1) なので B-D は橋。取り除くと連結が壊れる。": "low[D] (3) > disc[B] (1), so B-D is a bridge. Removing it breaks connectivity.",
    "B から戻った。low[A] = min(low[A], low[B]) = 0。": "Returned from B. low[A] = min(low[A], low[B]) = 0.",
    "low[B] (0) <= disc[A] (0) なので A-B は橋ではない（別経路がある）。": "low[B] (0) <= disc[A] (0), so A-B is not a bridge (there is another route).",
    "A - C: C は訪問済みの後退辺。low[A] = min(low[A], disc[C]) = 0。": "A - C: C is a visited back edge. low[A] = min(low[A], disc[C]) = 0.",
    "全頂点を訪問した。橋は 1 本: [[\"B\",\"D\"]]": "Visited all vertices. There is 1 bridge: [[\"B\",\"D\"]]",
    "全頂点を訪問した。橋は 0 本: []": "Visited all vertices. There are 0 bridges: []",
    "C - D: D は未訪問。木辺として DFS する。": "C - D: D is unvisited. DFS it as a tree edge.",
    "D - C は親への辺なので飛ばす。": "D - C is the edge to the parent, so skip it.",
    "D から戻った。low[C] = min(low[C], low[D]) = 2。": "Returned from D. low[C] = min(low[C], low[D]) = 2.",
    "low[D] (3) > disc[C] (2) なので C-D は橋。取り除くと連結が壊れる。": "low[D] (3) > disc[C] (2), so C-D is a bridge. Removing it breaks connectivity.",
    "C から戻った。low[B] = min(low[B], low[C]) = 1。": "Returned from C. low[B] = min(low[B], low[C]) = 1.",
    "low[C] (2) > disc[B] (1) なので B-C は橋。取り除くと連結が壊れる。": "low[C] (2) > disc[B] (1), so B-C is a bridge. Removing it breaks connectivity.",
    "low[B] (1) > disc[A] (0) なので A-B は橋。取り除くと連結が壊れる。": "low[B] (1) > disc[A] (0), so A-B is a bridge. Removing it breaks connectivity.",
    "全頂点を訪問した。橋は 3 本: [[\"A\",\"B\"],[\"B\",\"C\"],[\"C\",\"D\"]]": "Visited all vertices. There are 3 bridges: [[\"A\",\"B\"],[\"B\",\"C\"],[\"C\",\"D\"]]",
    "未訪問の頂点 C から DFS を始める（非連結成分の入口）。": "Start DFS from unvisited vertex C (the entry of a connected component).",
    "全頂点を訪問した。橋は 2 本: [[\"A\",\"B\"],[\"C\",\"D\"]]": "Visited all vertices. There are 2 bridges: [[\"A\",\"B\"],[\"C\",\"D\"]]"
  },
  "details": {}
}
