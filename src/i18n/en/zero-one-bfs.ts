import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the 0-1 BFS lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Shortest Paths with 0-1 BFS",
  "summary": "When edge weights are only 0 or 1, you can distribute them to the front/back of a deque and get Dijkstra-like shortest distances in linear time.",
  "pattern": "0-1 BFS — Shortest paths with 0/1 weights",
  "problem": "You have a map where each passage is either a \"free road (weight 0)\" or a \"cost-1 road (weight 1)\". You want the minimum cost from the start to each location.\n\nVertices are numbered in order starting from 0, and for each undirected edge a weight of 0 or 1 is given. Return the list of shortest distances from the start to each vertex (use -1 if unreachable).",
  "inputSpec": "Format: \"start | edge list\". Write an edge as 0-1:0 in the form \"vertex-vertex:weight\" (weight is 0 or 1). Example: 0 | 0-1:0, 1-2:1, 0-2:1",
  "outputSpec": "Return dist[0], dist[1], ... in order, comma-separated. Use -1 for unreachable.",
  "constraints": [
    "0 ≤ start, vertex number ≤ 7 (at most 8 vertices)",
    "0–12 edges, undirected, no self-loops",
    "Each edge weight is 0 or 1",
    "Duplicate edges with the same (vertex pair, weight) are ignored"
  ],
  "applicability": [
    "Edge weights are only the two kinds 0 and 1, and you want shortest distances.",
    "A weight-0 edge does not increase distance, so a normal BFS queue breaks the order.",
    "You want to solve it in linear time, lighter than Dijkstra."
  ],
  "counterexamples": [
    "Weights include values of 2 or more → 0-1 BFS cannot be used. Dijkstra's algorithm is needed.",
    "There are negative weights → Bellman-Ford or similar is needed.",
    "All weights are the same → normal BFS is enough."
  ],
  "insight": "Moving along a weight-0 edge leaves the distance unchanged, and only a weight-1 edge adds +1. So if you use a deque that puts \"candidates with the same distance\" at the front and \"+1 candidates\" at the back, the dequeue order stays in increasing distance. You get the same result as Dijkstra without a priority queue.",
  "pitfalls": [
    "If you put a vertex found via weight 0 at the back, it will be processed after vertices with larger distance.",
    "Unconditionally updating a vertex that already has a shorter distance confirmed causes wasteful re-inserts.",
    "Do not initialize unreachable vertices to 0. Distinguish unreachable as -1."
  ],
  "tags": [
    "Graph",
    "Shortest Path",
    "0-1 BFS",
    "Deque"
  ],
  "presets": [
    "Basic (0 and 1 mixed)",
    "With unreachable"
  ],
  "cases": [
    "Basic",
    "Shortcut via 0 edge",
    "With unreachable",
    "Start only"
  ],
  "complexityNote": "Each vertex and each edge is processed only a constant number of times. Deque operations are O(1).",
  "bruteForceName": "Dijkstra's algorithm (priority queue)",
  "bruteForce": "Dijkstra is also correct, but when weights are limited to 0/1 you can drop the log factor with a deque.",
  "steps": {
    "dist を -1 で初期化し、始点 0 を距離 0 でデックに入れる。": "Initialize dist to -1 and push start 0 into the deque with distance 0.",
    "デック先頭 0 を取り出す（dist[0] = 0）。": "Pop the front 0 from the deque (dist[0] = 0).",
    "隣接 1（重み 0）を確認。候補距離は 0 + 0 = 0。": "Check adjacent 1 (weight 0). Candidate distance is 0 + 0 = 0.",
    "距離が改善。dist[1] = 0。重み 0 なのでデックの先頭に追加する。": "Distance improves. dist[1] = 0. Because weight is 0, add it to the front of the deque.",
    "dist[1] = 1 の方が良い（または同じ）ので更新しない。": "dist[1] = 1 is better (or equal), so do not update.",
    "隣接 2（重み 1）を確認。候補距離は 0 + 1 = 1。": "Check adjacent 2 (weight 1). Candidate distance is 0 + 1 = 1.",
    "距離が改善。dist[2] = 1。重み 1 なのでデックの末尾に追加する。": "Distance improves. dist[2] = 1. Because weight is 1, add it to the back of the deque.",
    "デック先頭 1 を取り出す（dist[1] = 0）。": "Pop the front 1 from the deque (dist[1] = 0).",
    "隣接 0（重み 0）を確認。候補距離は 0 + 0 = 0。": "Check adjacent 0 (weight 0). Candidate distance is 0 + 0 = 0.",
    "dist[0] = 0 の方が良い（または同じ）ので更新しない。": "dist[0] = 0 is better (or the same), so do not update.",
    "dist[2] = 1 の方が良い（または同じ）ので更新しない。": "dist[2] = 1 is better (or the same), so do not update.",
    "デック先頭 2 を取り出す（dist[2] = 1）。": "Pop the front 2 from the deque (dist[2] = 1).",
    "隣接 0（重み 1）を確認。候補距離は 1 + 1 = 2。": "Check adjacent 0 (weight 1). Candidate distance is 1 + 1 = 2.",
    "隣接 1（重み 1）を確認。候補距離は 1 + 1 = 2。": "Check adjacent 1 (weight 1). Candidate distance is 1 + 1 = 2.",
    "dist[1] = 0 の方が良い（または同じ）ので更新しない。": "dist[1] = 0 is better (or the same), so do not update.",
    "デックが空。始点 0 からの最短距離が確定した。": "The deque is empty. Shortest distances from start 0 are finalized.",
    "隣接 1（重み 1）を確認。候補距離は 0 + 1 = 1。": "Check adjacent 1 (weight 1). Candidate distance is 0 + 1 = 1.",
    "距離が改善。dist[1] = 1。重み 1 なのでデックの末尾に追加する。": "Distance improves. dist[1] = 1. Because weight is 1, add it to the back of the deque.",
    "デック先頭 1 を取り出す（dist[1] = 1）。": "Pop the front 1 from the deque (dist[1] = 1).",
    "隣接 2（重み 0）を確認。候補距離は 0 + 0 = 0。": "Check adjacent 2 (weight 0). Candidate distance is 0 + 0 = 0.",
    "距離が改善。dist[2] = 0。重み 0 なのでデックの先頭に追加する。": "Distance improves. dist[2] = 0. Because weight is 0, add it to the front of the deque.",
    "デック先頭 2 を取り出す（dist[2] = 0）。": "Pop the front 2 from the deque (dist[2] = 0).",
    "dist[1] = 1 の方が良い（または同じ）なので更新しない。": "dist[1] = 1 is better (or the same), so do not update.",
    "隣接 2（重み 1）を確認。候補距離は 1 + 1 = 2。": "Check adjacent 2 (weight 1). Candidate distance is 1 + 1 = 2.",
    "dist[2] = 0 の方が良い（または同じ）ので更新しない。": "dist[2] = 0 is better (or the same), so do not update."
  },
  "details": {}
}

