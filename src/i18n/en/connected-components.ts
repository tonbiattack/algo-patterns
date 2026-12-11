import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Connected Components lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Count Connected Components",
  "summary": "Repeat BFS (or DFS) from unvisited vertices, counting each reachable cluster as one connected component.",
  "pattern": "BFS / DFS — Connected components",
  "problem": "You have a map of islands and bridges. You want to count each group of islands that can reach each other via bridges as one group.\n\nGiven a number of vertices n and a list of undirected edges. Vertices are represented by integers from 0 to n-1. Return how many groups of vertices that can reach each other (connected components) there are.",
  "inputSpec": "Enter in the format \"number of vertices | edge list\". Write edges as undirected like 0-1. If there are no edges, the right side can be left empty. Example: 5 | 0-1, 1-2, 3-4",
  "outputSpec": "Return the number of connected components as an integer.",
  "constraints": [
    "1 ≤ n ≤ 12",
    "Vertices are integers from 0 to n-1",
    "Edges are undirected, no self-loops",
    "The same edge is not given twice"
  ],
  "applicability": [
    "You want to count \"connected clusters\" in an undirected graph.",
    "You need to check reachability for all vertices.",
    "Edges have no weights; only whether they can be traversed matters."
  ],
  "counterexamples": [
    "Need shortest path length → if edges are unweighted use BFS distance; if weighted, use Dijkstra or similar.",
    "Want strongly connected components in a directed graph → simple BFS is not enough; Kosaraju or Tarjan is needed.",
    "Edges are added/removed dynamically → consider Union-Find (when there are no deletions) instead of re-running BFS each time."
  ],
  "insight": "One BFS visits every vertex reachable from the start. So repeating \"start BFS from a vertex not yet visited\" means the number of times BFS was started is exactly the number of connected components. Each vertex and each edge is touched at most a constant number of times, so there is no waste overall.",
  "pitfalls": [
    "If you check visited only when dequeuing, not when enqueuing, the same vertex is pushed onto the queue many times and becomes slow.",
    "An isolated vertex (a vertex with no edges at all) must also be counted as one connected component.",
    "If the order of the adjacency list is undefined, the trace will wobble. Keep it sorted by vertex number."
  ],
  "tags": [
    "Graph",
    "BFS",
    "DFS",
    "Connected Components",
    "Undirected Graph"
  ],
  "presets": [
    "Basic (2 components)",
    "With isolated vertex",
    "All connected"
  ],
  "cases": [
    "Basic (2 components)",
    "With isolated vertex",
    "All connected",
    "No edges"
  ],
  "complexityNote": "V is the number of vertices, E is the number of edges. Each vertex and each edge is processed only a constant number of times.",
  "bruteForceName": "Check reachability for each vertex pair",
  "bruteForce": "If you confirm reachability with BFS/DFS for every vertex pair each time, you repeat the same reachability search many times and waste a lot.",
  "steps": {
    "隣接リストを作り、visited を全て false にする。成分数は 0。": "Build the adjacency list and set visited to false for all. The component count is 0.",
    "未訪問の頂点 0 を見つけた。新しい連結成分 1 として BFS を開始する。": "Found unvisited vertex 0. Start BFS as new connected component 1.",
    "キューの先頭 0 を取り出す。隣接頂点を確認する。": "Dequeue the front 0. Check adjacent vertices.",
    "隣接頂点 1 は未訪問。訪問済みにしてキューへ追加する。": "Adjacent vertex 1 is unvisited. Mark it visited and add it to the queue.",
    "キューの先頭 1 を取り出す。隣接頂点を確認する。": "Dequeue the front 1. Check adjacent vertices.",
    "隣接頂点 0 は訪問済みなので何もしない。": "Adjacent vertex 0 is already visited, so do nothing.",
    "隣接頂点 2 は未訪問。訪問済みにしてキューへ追加する。": "Adjacent vertex 2 is unvisited. Mark it visited and add it to the queue.",
    "キューの先頭 2 を取り出す。隣接頂点を確認する。": "Dequeue the front 2. Check adjacent vertices.",
    "隣接頂点 1 は訪問済みなので何もしない。": "Adjacent vertex 1 is already visited, so do nothing.",
    "キューが空になった。成分 1 の探索が終わった。": "The queue became empty. Exploration of component 1 is finished.",
    "頂点 1 は訪問済みなので飛ばす。": "Vertex 1 is already visited, so skip it.",
    "頂点 2 は訪問済みなので飛ばす。": "Vertex 2 is already visited, so skip it.",
    "未訪問の頂点 3 を見つけた。新しい連結成分 2 として BFS を開始する。": "Found unvisited vertex 3. Start BFS as new connected component 2.",
    "キューの先頭 3 を取り出す。隣接頂点を確認する。": "Dequeue the front 3. Check adjacent vertices.",
    "隣接頂点 4 は未訪問。訪問済みにしてキューへ追加する。": "Adjacent vertex 4 is unvisited. Mark it visited and add it to the queue.",
    "キューの先頭 4 を取り出す。隣接頂点を確認する。": "Dequeue the front 4. Check adjacent vertices.",
    "隣接頂点 3 は訪問済みなので何もしない。": "Adjacent vertex 3 is already visited, so do nothing.",
    "キューが空になった。成分 2 の探索が終わった。": "The queue became empty. Exploration of component 2 is finished.",
    "頂点 4 は訪問済みなので飛ばす。": "Vertex 4 is already visited, so skip it.",
    "すべての頂点を確認した。連結成分の数は 2。": "Checked all vertices. The number of connected components is 2.",
    "未訪問の頂点 1 を見つけた。新しい連結成分 2 として BFS を開始する。": "Found unvisited vertex 1. Start BFS as new connected component 2.",
    "未訪問の頂点 3 を見つけた。新しい連結成分 3 として BFS を開始する。": "Found unvisited vertex 3. Start BFS as new connected component 3.",
    "キューが空になった。成分 3 の探索が終わった。": "The queue became empty. Exploration of component 3 is finished.",
    "すべての頂点を確認した。連結成分の数は 3。": "Checked all vertices. The number of connected components is 3.",
    "隣接頂点 3 は未訪問。訪問済みにしてキューへ追加する。": "Adjacent vertex 3 is unvisited. Mark it visited and add it to the queue.",
    "隣接頂点 2 は訪問済みなので何もしない。": "Adjacent vertex 2 is already visited, so do nothing.",
    "頂点 3 は訪問済みなので飛ばす。": "Vertex 3 is already visited, so skip it.",
    "すべての頂点を確認した。連結成分の数は 1。": "Checked all vertices. The number of connected components is 1.",
    "未訪問の頂点 2 を見つけた。新しい連結成分 3 として BFS を開始する。": "Found unvisited vertex 2. Start BFS as new connected component 3."
  },
  "details": {}
}
