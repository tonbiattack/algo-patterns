import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Kruskal lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Minimum Spanning Tree (Kruskal)",
  "summary": "Look at edges in ascending order of weight and adopt only edges that do not create a cycle; this connects all vertices with minimum total weight.",
  "pattern": "Greedy + Union-Find",
  "problem": "Cities are numbered `0` to `n-1`, and candidate roads between cities with construction costs are given. We want to choose roads so that all cities are connected (even indirectly) while minimizing the total construction cost. Return the minimum total. If they cannot be connected, return \"disconnected\".",
  "inputSpec": "\"number of vertices | list of edges\". An edge is written as `city-city:weight`, comma-separated (example: 4 | 0-1:1, 1-2:2, 2-3:4).",
  "outputSpec": "The total weight of the selected roads. \"非連結\" when all cities cannot be connected.",
  "constraints": [
    "Number of vertices is 1–8",
    "0–16 edges. Weights are integers 1–20",
    "No self-loops and no duplicate edges in the input",
    "Vertices are numbered in order starting from 0"
  ],
  "applicability": [
    "Edge candidates are finite and their weights are known.",
    "You want to make the whole graph a single connected component.",
    "Weights are non-negative (Kruskal also works with negative edges, but this problem restricts them to 1 or more)."
  ],
  "counterexamples": [
    "Want the shortest path between just two points → Dijkstra.",
    "Want to determine the order of directed dependencies → topological sort.",
    "Need to traverse every road (Eulerian path) → Eulerian path."
  ],
  "insight": "Looking at edges from smallest weight upward, you may adopt an edge as long as it does not form a cycle. This greedy choice has no regret over previous choices (a matroid property), so it ends up as a minimum spanning tree. Union-Find determines \"whether it forms a cycle\" in almost constant time.",
  "pitfalls": [
    "If you don't count the adopted edges and run to the end, you cannot tell whether it is connected.",
    "Forgetting path compression makes it slow when there are many vertices.",
    "Proceeding in the input order of edges instead of \"ascending order of weight\"."
  ],
  "tags": [
    "Minimum spanning tree",
    "Greedy",
    "Union-Find",
    "Graph"
  ],
  "presets": [
    "Triangle",
    "Disconnected",
    "Scattered weights",
    "1 vertex"
  ],
  "cases": [
    "Basic (4 vertices)",
    "1 vertex",
    "Cannot connect",
    "Reversed weight order"
  ],
  "complexityNote": "Edge sorting dominates. Union-Find is almost O(1) with path compression and union by size.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "各頂点を別々の集合にし、辺を重みの小さい順に並べる。": "Put each vertex in its own set and sort edges in ascending order of weight.",
    "辺 0-1（重み 1）を見る。": "Look at edge 0-1 (weight 1).",
    "根が違う（0 と 1）。辺を採用して 2 つの集合をまとめる。合計 1。": "Roots differ (0 and 1). Adopt the edge and merge the two sets. Total 1.",
    "辺 1-2（重み 2）を見る。": "Look at edge 1-2 (weight 2).",
    "根が違う（0 と 2）。辺を採用して 2 つの集合をまとめる。合計 3。": "Roots differ (0 and 2). Adopt the edge and merge the two sets. Total 3.",
    "辺 0-2（重み 3）を見る。": "Look at edge 0-2 (weight 3).",
    "根が同じ（0）。この辺を足すと閉路になるので捨てる。": "Same root (0). Adding this edge would form a cycle, so discard it.",
    "辺 2-3（重み 4）を見る。": "Look at edge 2-3 (weight 4).",
    "根が違う（0 と 3）。辺を採用して 2 つの集合をまとめる。合計 7。": "Roots differ (0 and 3). Adopt the edge and merge the two sets. Total 7.",
    "全域木が完成。採用した 3 本の重みの合計は 7。": "The spanning tree is complete. The total weight of the 3 adopted edges is 7.",
    "全域木が完成。採用した 2 本の重みの合計は 3。": "The spanning tree is complete. The total weight of the 2 adopted edges is 3.",
    "辺を使い切っても 3 頂点がつながらない。最小全域木は作れない。": "Even after using all edges, 3 vertices are not connected. A minimum spanning tree cannot be built.",
    "辺 0-3（重み 1）を見る。": "Look at edge 0-3 (weight 1).",
    "根が違う（0 と 3）。辺を採用して 2 つの集合をまとめる。合計 1。": "Roots differ (0 and 3). Adopt the edge and merge the two sets. Total 1.",
    "辺 0-1（重み 2）を見る。": "Look at edge 0-1 (weight 2).",
    "根が違う（0 と 1）。辺を採用して 2 つの集合をまとめる。合計 3。": "Roots differ (0 and 1). Adopt the edge and merge the two sets. Total 3.",
    "根が違う（0 と 2）。辺を採用して 2 つの集合をまとめる。合計 5。": "Roots differ (0 and 2). Adopt the edge and merge the two sets. Total 5.",
    "辺 3-4（重み 2）を見る。": "Look at edge 3-4 (weight 2).",
    "根が違う（0 と 4）。辺を採用して 2 つの集合をまとめる。合計 7。": "Roots differ (0 and 4). Adopt the edge and merge the two sets. Total 7.",
    "全域木が完成。採用した 4 本の重みの合計は 7。": "The spanning tree is complete. The total weight of the 4 adopted edges is 7.",
    "全域木が完成。採用した 0 本の重みの合計は 0。": "The spanning tree is complete. The total weight of the 0 adopted edges is 0.",
    "辺 1-2（重み 1）を見る。": "Look at edge 1-2 (weight 1).",
    "根が違う（1 と 2）。辺を採用して 2 つの集合をまとめる。合計 1。": "Roots differ (1 and 2). Adopt the edge and merge the two sets. Total 1.",
    "辺 2-3（重み 2）を見る。": "Look at edge 2-3 (weight 2).",
    "根が違う（1 と 3）。辺を採用して 2 つの集合をまとめる。合計 3。": "Roots differ (1 and 3). Adopt the edge and merge the two sets. Total 3.",
    "辺 0-3（重み 3）を見る。": "Look at edge 0-3 (weight 3).",
    "根が違う（0 と 1）。辺を採用して 2 つの集合をまとめる。合計 6。": "Roots differ (0 and 1). Adopt the edge and merge the two sets. Total 6.",
    "全域木が完成。採用した 3 本の重みの合計は 6。": "The spanning tree is complete. The total weight of the 3 adopted edges is 6."
  },
  "details": {}
}

