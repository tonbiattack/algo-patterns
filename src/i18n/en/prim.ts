import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Prim's Algorithm lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Prim's Algorithm (Minimum Spanning Tree)",
  "summary": "Build a minimum spanning tree by repeatedly adding the minimum-weight edge that goes out of the confirmed tree and taking in one vertex at a time.",
  "pattern": "Prim's Algorithm — MST (add the minimum cut edge)",
  "problem": "You want to connect all locations with cables. There are many ways to connect them, but you want to minimize the total cable length.\n\nYou are given the number of vertices n and undirected weighted edges. Return the total weight of a minimum spanning tree, i.e. a choice of edges that connects all vertices with the minimum total weight. If the graph is disconnected, a spanning tree cannot be built.",
  "inputSpec": "Use the form \"number of vertices | edge list\". Edges are written as \"vertex-vertex:weight\" like 0-1:3 (weights are 1-99). Example: 4 | 0-1:1, 1-2:2, 2-3:3, 0-3:4",
  "outputSpec": "Return the total weight of the minimum spanning tree (integer). If disconnected, return \"disconnected:<total of the reached part>\".",
  "constraints": [
    "1 ≤ n ≤ 7",
    "0-12 edges, undirected, no self-loops",
    "Weights are integers from 1 to 99"
  ],
  "applicability": [
    "You want to connect all vertices of an undirected connected graph at minimum cost.",
    "It is enough to repeatedly choose the minimum edge going out to a vertex not yet in the tree (cut property).",
    "Even for dense graphs with many edges, an array implementation is straightforward."
  ],
  "counterexamples": [
    "If the graph is disconnected → a spanning tree does not exist (it becomes a forest). Check connectivity first.",
    "For a minimum arborescence in a directed graph → Prim's algorithm cannot be used as-is.",
    "An MST is still defined even with negative edge weights, but this lesson assumes positive weights."
  ],
  "insight": "If you consider a \"cut\" that separates the tree built so far from the remaining vertices, the lightest edge crossing the cut can always be included in some MST (the cut property). Prim's algorithm is a greedy method that grows the tree by choosing this lightest edge every time, and its correctness is guaranteed.",
  "pitfalls": [
    "Choosing the \"globally lightest edge\" each time is Kruskal's algorithm. Prim's algorithm is limited to \"edges leaving the tree\".",
    "Do not add a vertex that is already in the MST again (that would create a cycle).",
    "If the graph is disconnected, key of an unvisited vertex remains ∞. Detect that case."
  ],
  "tags": [
    "Graph",
    "Minimum Spanning Tree",
    "Prim",
    "Greedy"
  ],
  "presets": [
    "Basic",
    "Disconnected"
  ],
  "cases": [
    "Basic",
    "Straight line",
    "Disconnected",
    "Single vertex"
  ],
  "complexityNote": "With a binary heap and adjacency list, O((V+E) log V).",
  "bruteForceName": "Enumerate all spanning trees and choose the minimum",
  "bruteForce": "The number of spanning tree candidates grows combinatorially. By the cut property, we can choose greedily.",
  "steps": {
    "key[0]=0、他は ∞。MST にまだ誰も入っていない。": "key[0]=0, others are ∞. No one is in the MST yet.",
    "未確定の中で key が最小の頂点 0（key=0）を MST に加える。": "Add vertex 0 (key=0), which has the smallest key among undecided vertices, to the MST.",
    "隣接 1 を確認（辺重み 1）。現在の key[1] = ∞。": "Check neighbor 1 (edge weight 1). Current key[1] = ∞.",
    "key[1] を 1 に更新し、親を 0 にする。": "Update key[1] to 1 and set its parent to 0.",
    "隣接 3 を確認（辺重み 4）。現在の key[3] = ∞。": "Check neighbor 3 (edge weight 4). Current key[3] = ∞.",
    "key[3] を 4 に更新し、親を 0 にする。": "Update key[3] to 4 and set its parent to 0.",
    "隣接 2 を確認（辺重み 4）。現在の key[2] = ∞。": "Check neighbor 2 (edge weight 4). Current key[2] = ∞.",
    "key[2] を 4 に更新し、親を 0 にする。": "Update key[2] to 4 and set its parent to 0.",
    "未確定の中で key が最小の頂点 1（key=1）を MST に加える。": "Add vertex 1 (key=1), which has the smallest key among undecided vertices, to the MST.",
    "隣接 2 を確認（辺重み 2）。現在の key[2] = 4。": "Check neighbor 2 (edge weight 2). Current key[2] = 4.",
    "key[2] を 2 に更新し、親を 1 にする。": "Update key[2] to 2 and set its parent to 1.",
    "未確定の中で key が最小の頂点 2（key=2）を MST に加える。": "Add vertex 2 (key=2), which has the smallest key among undecided vertices, to the MST.",
    "隣接 3 を確認（辺重み 3）。現在の key[3] = 4。": "Check neighbor 3 (edge weight 3). Current key[3] = 4.",
    "key[3] を 3 に更新し、親を 2 にする。": "Update key[3] to 3 and set its parent to 2.",
    "未確定の中で key が最小の頂点 3（key=3）を MST に加える。": "Add vertex 3 (key=3), which has the smallest key among undecided vertices, to the MST.",
    "全頂点が MST に入った。合計重みは 6。": "All vertices are in the MST. The total weight is 6.",
    "隣接 1 を確認（辺重み 2）。現在の key[1] = ∞。": "Check neighbor 1 (edge weight 2). Current key[1] = ∞.",
    "key[1] を 2 に更新し、親を 0 にする。": "Update key[1] to 2 and set its parent to 0.",
    "未確定の中で key が最小の頂点 1（key=2）を MST に加える。": "Add vertex 1 (key=2), which has the smallest key among undecided vertices, to the MST.",
    "MST に入れられる未訪問頂点が残っていない（グラフが非連結）。ここで終了。": "No unvisited vertex that can be added to the MST remains (the graph is disconnected). Stop here.",
    "非連結のため全域木は作れない。到達した部分の合計重みは 2。": "Because the graph is disconnected, a spanning tree cannot be built. The total weight of the reached part is 2.",
    "隣接 1 を確認（辺重み 5）。現在の key[1] = ∞。": "Check neighbor 1 (edge weight 5). Current key[1] = ∞.",
    "key[1] を 5 に更新し、親を 0 にする。": "Update key[1] to 5 and set its parent to 0.",
    "未確定の中で key が最小の頂点 1（key=5）を MST に加える。": "Add vertex 1 (key=5), which has the smallest key among undecided vertices, to the MST.",
    "隣接 2 を確認（辺重み 2）。現在の key[2] = ∞。": "Check neighbor 2 (edge weight 2). Current key[2] = ∞.",
    "全頂点が MST に入った。合計重みは 7。": "All vertices are in the MST. The total weight is 7.",
    "全頂点が MST に入った。合計重みは 0。": "All vertices are in the MST. The total weight is 0."
  },
  "details": {}
}
