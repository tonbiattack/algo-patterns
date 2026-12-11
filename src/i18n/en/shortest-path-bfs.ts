import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Shortest Path in an Unweighted Graph lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Shortest Distance in an Unweighted Graph",
  "summary": "When every edge has the same weight, the order BFS reaches nodes is the shortest number of steps.",
  "pattern": "BFS — Shortest path (unweighted)",
  "problem": "You are given a map of stations and routes, and every route has the same travel cost of 1. You want to know the minimum number of routes needed to reach each station from a starting station.\n\nYou are given a start point s and a list of undirected edges. Assume vertices exist from 0 up to the largest number that appears. Return a list of shortest distances (number of edges) from s to each vertex. For unreachable vertices, return -1.",
  "inputSpec": "Enter the input in the form \"start | edge list\". Edges are written as undirected pairs like 0-1. Example: 0 | 0-1, 0-2, 1-3, 2-3",
  "outputSpec": "Return dist[0], dist[1], ... as a comma-separated list. Use -1 for unreachable vertices.",
  "constraints": [
    "0 ≤ start ≤ 11",
    "Vertices are integers starting at 0",
    "Edges are undirected, unweighted, and have no self-loops",
    "The same edge is not given twice"
  ],
  "applicability": [
    "All edge weights are the same (or 1), and you want the shortest number of steps.",
    "There is a single start point and you need distances to all vertices.",
    "The graph may be undirected or directed (this lesson uses an undirected graph)."
  ],
  "counterexamples": [
    "Edge weights differ → BFS does not give the shortest path. Use Dijkstra's algorithm or similar.",
    "There are negative weights → Dijkstra's algorithm also cannot be used; Bellman-Ford or similar is needed.",
    "You want to reconstruct the path itself (the vertex sequence) → keep a prev array in addition to the distance array."
  ],
  "insight": "Because BFS uses a queue, it processes all vertices at distance k from the start before processing vertices at distance k+1. When every weight is 1, the first time you reach a vertex at distance k+1 is the shortest, and arriving later by another route cannot be shorter. So it is enough to \"set the distance and push to the queue only when the vertex is unreached\".",
  "pitfalls": [
    "If you use dist == -1 to check whether a vertex is visited, do not forget to set the start's dist to 0 before pushing it into the queue.",
    "Overwriting a distance breaks shortest-path correctness. Only confirm it when the vertex is unreached.",
    "Filling unreachable vertices with 0 or a large number makes the meaning ambiguous. Distinguish unreachable vertices with -1."
  ],
  "tags": [
    "Graph",
    "BFS",
    "Shortest path",
    "Distance array"
  ],
  "presets": [
    "Basic",
    "With unreachable",
    "Straight line"
  ],
  "cases": [
    "Basic",
    "With unreachable",
    "Straight line",
    "Start only"
  ],
  "complexityNote": "Each vertex enters the queue only once, and each edge is checked at most twice.",
  "bruteForceName": "Explore all paths and take the minimum",
  "bruteForce": "Enumerating all simple paths causes a combinatorial explosion. For unweighted graphs, BFS guarantees shortest paths in linear time.",
  "steps": {
    "dist を -1 で初期化し、始点 0 の距離を 0 にする。始点をキューに入れる。": "Initialize dist with -1 and set the distance of start 0 to 0. Push the start into the queue.",
    "キューの先頭 0 を取り出す。dist[0] = 0。": "Dequeue the front element 0. dist[0] = 0.",
    "隣接 1 は未到達。dist[1] = dist[0] + 1 = 1 に確定し、キューへ追加する。": "Neighbor 1 is unreached. Confirm dist[1] = dist[0] + 1 = 1 and add it to the queue.",
    "隣接 2 は未到達。dist[2] = dist[0] + 1 = 1 に確定し、キューへ追加する。": "Neighbor 2 is unreached. Confirm dist[2] = dist[0] + 1 = 1 and add it to the queue.",
    "キューの先頭 1 を取り出す。dist[1] = 1。": "Dequeue the front element 1. dist[1] = 1.",
    "隣接 0 は到達済み（dist[0] = 0）。BFS では最初に着いた距離が最短なので更新しない。": "Neighbor 0 is already reached (dist[0] = 0). In BFS the first distance reached is the shortest, so do not update it.",
    "隣接 3 は未到達。dist[3] = dist[1] + 1 = 2 に確定し、キューへ追加する。": "Neighbor 3 is unreached. Confirm dist[3] = dist[1] + 1 = 2 and add it to the queue.",
    "キューの先頭 2 を取り出す。dist[2] = 1。": "Dequeue the front element 2. dist[2] = 1.",
    "隣接 3 は到達済み（dist[3] = 2）。BFS では最初に着いた距離が最短なので更新しない。": "Neighbor 3 is already reached (dist[3] = 2). In BFS the first distance reached is the shortest, so do not update it.",
    "キューの先頭 3 を取り出す。dist[3] = 2。": "Dequeue the front element 3. dist[3] = 2.",
    "隣接 1 は到達済み（dist[1] = 1）。BFS では最初に着いた距離が最短なので更新しない。": "Neighbor 1 is already reached (dist[1] = 1). In BFS the first distance reached is the shortest, so do not update it.",
    "隣接 2 は到達済み（dist[2] = 1）。BFS では最初に着いた距離が最短なので更新しない。": "Neighbor 2 is already reached (dist[2] = 1). In BFS the first distance reached is the shortest, so do not update it.",
    "キューが空になった。始点 0 から各頂点への最短距離が確定した。": "The queue is empty. The shortest distances from start 0 to each vertex are confirmed.",
    "隣接 2 は未到達。dist[2] = dist[1] + 1 = 2 に確定し、キューへ追加する。": "Neighbor 2 is unreached. Confirm dist[2] = dist[1] + 1 = 2 and add it to the queue.",
    "キューの先頭 2 を取り出す。dist[2] = 2。": "Dequeue the front element 2. dist[2] = 2.",
    "隣接 3 は未到達。dist[3] = dist[2] + 1 = 3 に確定し、キューへ追加する。": "Neighbor 3 is unreached. Confirm dist[3] = dist[2] + 1 = 3 and add it to the queue.",
    "キューの先頭 3 を取り出す。dist[3] = 3。": "Dequeue the front element 3. dist[3] = 3.",
    "隣接 2 は到達済み（dist[2] = 2）。BFS では最初に着いた距離が最短なので更新しない。": "Neighbor 2 is already reached (dist[2] = 2). In BFS the first distance reached is the shortest, so do not update it."
  },
  "details": {}
}
