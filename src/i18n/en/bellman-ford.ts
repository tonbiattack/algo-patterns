import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Bellman-Ford lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Bellman-Ford Algorithm",
  "summary": "Repeatedly relax all edges to find shortest distances. It works even with negative weights and can also detect negative cycles.",
  "pattern": "Bellman-Ford — shortest paths with negative edges",
  "problem": "On a map where roads include \"shortcuts that give you a gain (negative weight)\", you want to know the minimum cost from the start to each location.\n\nYou are given a directed graph with vertices 0 to n-1 and a start vertex. Each edge is written as from-to:w (w can be negative). Return the shortest distance from the start to each vertex, and use -1 (∞) for unreachable vertices. Assume the input contains no negative cycle reachable from the start.",
  "inputSpec": "Format: \"start | list of edges\". Write an edge as \"from-to:weight\" like 0-1:4 (weight is from -20 to 20). Example: 0 | 0-1:4, 0-2:5, 1-2:-2",
  "outputSpec": "Return dist[0], dist[1], ... as a comma-separated list. Use ∞ for unreachable vertices.",
  "constraints": [
    "0 ≤ start, vertex index ≤ 6 (at most 7 vertices)",
    "0 to 12 edges, directed",
    "Weights are integers from -20 to 20",
    "No negative cycle reachable from the start exists"
  ],
  "applicability": [
    "Edges have negative weights, so Dijkstra's algorithm cannot be used.",
    "A shortest path uses at most V-1 edges, so V-1 rounds of relaxing all edges are enough.",
    "You also want to detect whether a negative cycle exists using the same mechanism (check with one extra round)."
  ],
  "counterexamples": [
    "If all weights are non-negative → Dijkstra's algorithm is faster.",
    "If there is a negative cycle reachable from the start → the shortest distance is undefined (it falls to -∞).",
    "If you need shortest distances between all pairs of vertices → Floyd-Warshall is more straightforward."
  ],
  "insight": "A shortest path never visits the same vertex twice, so it uses at most V-1 edges. Relaxing all edges once fixes the distance for \"one more edge\" of the correct shortest path. Repeating this V-1 times is enough, and it does not break even with negative edges.",
  "pitfalls": [
    "Do not relax from an unreachable vertex (∞). ∞ + a negative number creates a wrong distance.",
    "If an edge can still be updated after V-1 rounds, a negative cycle exists.",
    "Reading the edge direction backward gives a different graph. Keep the input's from -> to."
  ],
  "tags": [
    "Graph",
    "Shortest Path",
    "Bellman-Ford",
    "Negative Edges"
  ],
  "presets": [
    "With negative edge",
    "With unreachable vertex"
  ],
  "cases": [
    "With negative edge",
    "Detour via negative edge is better",
    "With unreachable vertex",
    "Start only"
  ],
  "complexityNote": "Each iteration checks every edge once.",
  "bruteForceName": "Enumerate all simple paths",
  "bruteForce": "With negative edges, Dijkstra's greedy choice breaks, but enumerating all paths blows up. Bellman-Ford keeps it in polynomial time by repeating relaxations.",
  "steps": {
    "dist を ∞ で初期化し、始点 0 を 0 にする。": "Initialize dist with ∞, and set start 0 to 0.",
    "反復 1 を開始。すべての辺を見て緩和を試みる。": "Start iteration 1. Look at all edges and try to relax them.",
    "辺 0->1 (重み 4): 候補は 0 + 4 = 4。": "Edge 0->1 (weight 4): candidate is 0 + 4 = 4.",
    "dist[1] を 4 に更新する。": "Update dist[1] to 4.",
    "辺 0->2 (重み 5): 候補は 0 + 5 = 5。": "Edge 0->2 (weight 5): candidate is 0 + 5 = 5.",
    "dist[2] を 5 に更新する。": "Update dist[2] to 5.",
    "辺 1->2 (重み -2): 候補は 4 + -2 = 2。": "Edge 1->2 (weight -2): candidate is 4 + -2 = 2.",
    "dist[2] を 2 に更新する。": "Update dist[2] to 2.",
    "辺 2->3 (重み 3): 候補は 2 + 3 = 5。": "Edge 2->3 (weight 3): candidate is 2 + 3 = 5.",
    "dist[3] を 5 に更新する。": "Update dist[3] to 5.",
    "反復 2 を開始。すべての辺を見て緩和を試みる。": "Start iteration 2. Look at all edges and try to relax them.",
    "dist[1] = 4 の方が良いので更新しない。": "dist[1] = 4 is better, so do not update.",
    "dist[2] = 2 の方が良いので更新しない。": "dist[2] = 2 is better, so do not update.",
    "dist[3] = 5 の方が良いので更新しない。": "dist[3] = 5 is better, so do not update.",
    "反復 2 で更新が無かった。ここで終了できる。": "There was no update in iteration 2. We can stop here.",
    "最終的な最短距離が確定した。": "The final shortest distances are confirmed.",
    "辺 0->1 (重み 2): 候補は 0 + 2 = 2。": "Edge 0->1 (weight 2): candidate is 0 + 2 = 2.",
    "dist[1] を 2 に更新する。": "Update dist[1] to 2.",
    "辺 2->3 (重み 1): 始点側が未到達なのでスキップ。": "Edge 2->3 (weight 1): skip because the source side is unreachable.",
    "dist[1] = 2 の方が良いので更新しない。": "dist[1] = 2 is better, so do not update.",
    "辺 0->1 (重み 1): 候補は 0 + 1 = 1。": "Edge 0->1 (weight 1): candidate is 0 + 1 = 1.",
    "dist[1] を 1 に更新する。": "Update dist[1] to 1.",
    "辺 1->2 (重み -3): 候補は 1 + -3 = -2。": "Edge 1->2 (weight -3): candidate is 1 + -3 = -2.",
    "dist[2] を -2 に更新する。": "Update dist[2] to -2.",
    "辺 0->2 (重み 1): 候補は 0 + 1 = 1。": "Edge 0->2 (weight 1): candidate is 0 + 1 = 1.",
    "dist[2] = -2 の方が良いので更新しない。": "dist[2] = -2 is better, so do not update.",
    "dist[1] = 1 の方が良いので更新しない。": "dist[1] = 1 is better, so do not update."
  },
  "details": {}
}
