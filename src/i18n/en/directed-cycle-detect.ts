import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the directed cycle detection lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Cycle Detection in a Directed Graph",
  "summary": "DFS with 3 colors (unvisited, visiting, done); a back edge to a visiting vertex means a cycle.",
  "pattern": "Directed cycle detection — 3-color DFS",
  "problem": "Task dependencies are given as a directed graph. We want to know whether the dependencies go around in a circle so we cannot proceed (a cycle).\n\nGiven vertices and a list of directed edges, return true if there is a cycle, otherwise false.",
  "inputSpec": "Enter directed edges separated by commas. Format is A->B. Vertices are single letters A–F. Example: A->B, B->C, C->A",
  "outputSpec": "true if there is a cycle, otherwise false.",
  "constraints": [
    "1 ≤ number of vertices ≤ 8",
    "Vertices are A–F",
    "No self-loops in the input",
    "Duplicate edges are ignored"
  ],
  "applicability": [
    "You only want to know whether a directed graph has a cycle.",
    "You want to check that dependencies are not contradictory (whether it is a DAG).",
    "The graph is small enough to traverse with recursive DFS."
  ],
  "counterexamples": [
    "Cycle detection in an undirected graph must treat the edge back to the parent separately, so the 3-color test is a bit different.",
    "If you want to reconstruct the cycle itself (the path), you need to keep a parent array and walk back.",
    "If you only need reachability, plain DFS/BFS is enough."
  ],
  "insight": "Marking vertices in the current DFS as \"visiting (gray)\" means an edge back to a gray vertex is a back edge to the path we are currently following. A back edge exists if and only if a directed cycle exists. An edge to a done (black) vertex is a revisit via another path, so it is not a cycle.",
  "pitfalls": [
    "Using the same test as for undirected graphs (\"visited means a cycle\") gives false positives on directed graphs.",
    "If you do not start DFS from unvisited vertices too, you will miss cycles in disconnected components.",
    "Forgetting to set the color back to 2 (done) makes another path be mistaken for a cycle."
  ],
  "tags": [
    "Graph",
    "DFS",
    "Cycle",
    "Directed graph"
  ],
  "presets": [
    "Has a cycle",
    "No cycle (DAG)"
  ],
  "cases": [
    "Has a cycle",
    "No cycle (DAG)",
    "Disconnected with a cycle",
    "Single vertex"
  ],
  "complexityNote": "Each vertex and each edge is examined at most once.",
  "bruteForceName": "Enumerate all paths and look for a repeated vertex",
  "bruteForce": "Enumerating all paths causes combinatorial explosion. 3-color DFS decides it in a single pass.",
  "steps": {
    "隣接リストを作る。有向辺 u->v は u から v への一方通行。": "Build the adjacency list. A directed edge u->v is one-way from u to v.",
    "各頂点の色を 0（未訪問）に初期化する。1=訪問中、2=確定。": "Initialize the color of each vertex to 0 (unvisited). 1 = visiting, 2 = done.",
    "未訪問の頂点 A から DFS を始める。": "Start DFS from unvisited vertex A.",
    "頂点 A に入る。色を 1（訪問中）にする。": "Enter vertex A. Set its color to 1 (visiting).",
    "A から B への辺を調べる。B の色は 未訪問。": "Check the edge A -> B. B's color is unvisited.",
    "B は未訪問なので DFS で奥へ進む。": "B is unvisited, so go deeper with DFS.",
    "頂点 B に入る。色を 1（訪問中）にする。": "Enter vertex B. Set its color to 1 (visiting).",
    "B から C への辺を調べる。C の色は 未訪問。": "Check the edge B -> C. C's color is unvisited.",
    "C は未訪問なので DFS で奥へ進む。": "C is unvisited, so go deeper with DFS.",
    "頂点 C に入る。色を 1（訪問中）にする。": "Enter vertex C. Set its color to 1 (visiting).",
    "C から A への辺を調べる。A の色は 訪問中。": "Check the edge C -> A. A's color is visiting.",
    "A は訪問中（後退辺）。C->A で閉路が見つかった。": "A is visiting (a back edge). A cycle was found via C->A.",
    "閉路が見つかったので true を返す。": "A cycle was found, so return true.",
    "B から D への辺を調べる。D の色は 未訪問。": "Check the edge B -> D. D's color is unvisited.",
    "D は未訪問なので DFS で奥へ進む。": "D is unvisited, so go deeper with DFS.",
    "頂点 D に入る。色を 1（訪問中）にする。": "Enter vertex D. Set its color to 1 (visiting).",
    "D の探索が終わった。色を 2（確定）にする。": "Finished exploring D. Set its color to 2 (done).",
    "B に戻って残りの辺を調べる。": "Return to B and check the remaining edges.",
    "B の探索が終わった。色を 2（確定）にする。": "Finished exploring B. Set its color to 2 (done).",
    "A に戻って残りの辺を調べる。": "Return to A and check the remaining edges.",
    "A から C への辺を調べる。C の色は 未訪問。": "Check the edge A -> C. C's color is unvisited.",
    "C から D への辺を調べる。D の色は 確定。": "Check the edge C -> D. D's color is done.",
    "C の探索が終わった。色を 2（確定）にする。": "Finished exploring C. Set its color to 2 (done).",
    "A の探索が終わった。色を 2（確定）にする。": "Finished exploring A. Set its color to 2 (done).",
    "閉路は見つからなかったので false を返す。": "No cycle was found, so return false.",
    "未訪問の頂点 C から DFS を始める。": "Start DFS from unvisited vertex C.",
    "C から D への辺を調べる。D の色は 未訪問。": "Check the edge C -> D. D's color is unvisited.",
    "D から C への辺を調べる。C の色は 訪問中。": "Check the edge D -> C. C's color is visiting.",
    "C は訪問中（後退辺）。D->C で閉路が見つかった。": "C is visiting (a back edge). A cycle was found via D->C."
  },
  "details": {}
}
