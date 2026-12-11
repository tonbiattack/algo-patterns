import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the bipartite check lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Bipartite Graph Check",
  "summary": "Color adjacent vertices with alternating colors by BFS; if two adjacent vertices get the same color, the graph is not bipartite.",
  "pattern": "Bipartite Check — BFS 2-Coloring",
  "problem": "We want to determine whether the vertices of an undirected graph can be split into 2 groups so that every edge connects vertices in different groups. You are given vertex names and a list of undirected edges. Return true if the graph is bipartite, otherwise false.",
  "inputSpec": "Enter undirected edges separated by commas. Format is A-B. Vertex names are 1 to a few alphanumeric characters. Example: A-B, B-C, C-D, D-A",
  "outputSpec": "true if the graph is bipartite, otherwise false.",
  "constraints": [
    "1 ≤ number of vertices ≤ 10",
    "0 ≤ number of edges ≤ 20",
    "Edges are undirected, no self-loops",
    "Duplicate edges are ignored"
  ],
  "applicability": [
    "You want to split vertices into 2 camps and make every adjacency cross between them.",
    "You want to check for an odd-length cycle (bipartite ⇔ no odd cycle).",
    "The graph may be disconnected, and you can judge each component separately."
  ],
  "counterexamples": [
    "Problems that require 3 or more colors are not covered by a bipartite check.",
    "For a directed graph, bipartiteness depends on how you undirect it and on the problem setting.",
    "If the constraints are only on vertices (e.g., which may be in the same group) rather than edges, a different model is needed."
  ],
  "insight": "Once you fix the color of one vertex, its neighbors are forced to the opposite color, their neighbors to the original color, and so on. Propagate this constraint with BFS; if no conflict ever occurs, a 2-coloring holds.",
  "pitfalls": [
    "For a disconnected graph, you must start BFS from every uncolored component.",
    "Only color and enqueue a neighbor when it is uncolored. Re-enqueuing an already visited vertex causes an infinite loop or wasted work.",
    "A self-loop means the graph is immediately not bipartite (excluded by this lesson's input constraints)."
  ],
  "tags": [
    "Graph",
    "Bipartite Graph",
    "BFS",
    "Coloring",
    "Undirected Graph"
  ],
  "presets": [
    "Basic (even cycle, bipartite)",
    "Odd cycle (not bipartite)"
  ],
  "cases": [
    "Even cycle, bipartite",
    "Odd cycle, not bipartite",
    "Disconnected (one component has an odd cycle)",
    "No edges (trivially bipartite)"
  ],
  "complexityNote": "Each vertex and each edge is processed only a constant number of times.",
  "bruteForceName": "Try all 2-color assignments",
  "bruteForce": "Try every assignment of each vertex to one of 2 colors and check whether both ends of every edge have different colors. This grows exponentially with the number of vertices.",
  "steps": {
    "隣接リストを作り、全頂点の色を 0（未着色）にする。": "Build an adjacency list and set every vertex's color to 0 (uncolored).",
    "未着色の頂点 A を色 1（赤）で塗り、キューに入れて BFS を始める。": "Color uncolored vertex A with color 1 (red), put it in the queue, and start BFS.",
    "キューから A（色 1）を取り出し、隣接頂点を確認する。": "Take A (color 1) from the queue and check its adjacent vertices.",
    "B は未着色。A と違う色 -1 を塗ってキューへ追加する。": "B is uncolored. Color it with -1, different from A, and add it to the queue.",
    "D は未着色。A と違う色 -1 を塗ってキューへ追加する。": "D is uncolored. Color it with -1, different from A, and add it to the queue.",
    "キューから B（色 -1）を取り出し、隣接頂点を確認する。": "Take B (color -1) from the queue and check its adjacent vertices.",
    "A は反対色 1 ですでに整合している。問題なし。": "A is already the opposite color 1 and consistent. No problem.",
    "C は未着色。B と違う色 1 を塗ってキューへ追加する。": "C is uncolored. Color it with 1, different from B, and add it to the queue.",
    "キューから D（色 -1）を取り出し、隣接頂点を確認する。": "Take D (color -1) from the queue and check its adjacent vertices.",
    "C は反対色 1 ですでに整合している。問題なし。": "C is already the opposite color 1 and consistent. No problem.",
    "キューから C（色 1）を取り出し、隣接頂点を確認する。": "Take C (color 1) from the queue and check its adjacent vertices.",
    "B は反対色 -1 ですでに整合している。問題なし。": "B is already the opposite color -1 and consistent. No problem.",
    "D は反対色 -1 ですでに整合している。問題なし。": "D is already the opposite color -1 and consistent. No problem.",
    "すべての辺で隣どうしの色が異なった。二部グラフである。": "Adjacent vertices had different colors on every edge. The graph is bipartite.",
    "C は未着色。A と違う色 -1 を塗ってキューへ追加する。": "C is uncolored. Color it with -1, different from A, and add it to the queue.",
    "C はすでに B と同じ色 -1。隣どうしが同色になったので二部グラフではない。": "C is already the same color -1 as B. Adjacent vertices became the same color, so the graph is not bipartite.",
    "色の衝突が見つかった。二部グラフではない。": "A color conflict was found. The graph is not bipartite.",
    "未着色の頂点 C を色 1（赤）で塗り、キューに入れて BFS を始める。": "Color uncolored vertex C with color 1 (red), put it in the queue, and start BFS.",
    "D は未着色。C と違う色 -1 を塗ってキューへ追加する。": "D is uncolored. Color it with -1, different from C, and add it to the queue.",
    "E は未着色。C と違う色 -1 を塗ってキューへ追加する。": "E is uncolored. Color it with -1, different from C, and add it to the queue.",
    "E はすでに D と同じ色 -1。隣どうしが同色になったので二部グラフではない。": "E is already the same color -1 as D. Adjacent vertices became the same color, so the graph is not bipartite."
  },
  "details": {}
}
