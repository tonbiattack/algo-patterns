import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Floyd-Warshall lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Floyd-Warshall Algorithm",
  "summary": "Allow intermediate nodes k one by one from 0 upward, and update the distance table whenever a detour i→k→j is shorter, to obtain all-pairs shortest paths.",
  "pattern": "Floyd-Warshall — All-Pairs Shortest Paths",
  "problem": "We want a list of the shortest travel cost between every pair of locations.\n\nAn undirected graph with vertices 0 to n-1 is given as weighted edges. For every pair of vertices (i, j), compute the shortest distance and return the distance matrix. Use ∞ for unreachable pairs. Assume there is no negative cycle.",
  "inputSpec": "Format: \"number of vertices | edge list\". Write an edge as 0-1:3 meaning \"vertex-vertex:weight\" (weight is an integer from -20 to 20). Example: 4 | 0-1:3, 1-2:1, 2-3:2, 0-3:10",
  "outputSpec": "The dist matrix (dist[i][j]) with each row comma-separated and rows joined by \" | \". Use ∞ for unreachable.",
  "constraints": [
    "2 ≤ n ≤ 5",
    "0 to 12 edges, undirected, no self-loops",
    "Weights are integers from -20 to 20",
    "No negative cycle exists"
  ],
  "applicability": [
    "You need shortest distances for all vertex pairs.",
    "The number of vertices is small and O(V^3) is acceptable.",
    "Negative edge weights are allowed (as long as there is no negative cycle)."
  ],
  "counterexamples": [
    "If there is only one source, Dijkstra or Bellman-Ford is lighter.",
    "When the number of vertices is large (hundreds), O(V^3) is too heavy.",
    "If a negative cycle exists, shortest distances are not defined and this breaks as-is (detectable by a negative diagonal)."
  ],
  "insight": "If we think of dp[k][i][j] as \"the shortest distance when only vertices 0..k may be used as intermediates\", then using or not using k gives dp[k][i][j] = min(dp[k-1][i][j], dp[k-1][i][k] + dp[k-1][k][j]). The update is still correct when done in place on the same table, so only a 2D table is needed.",
  "pitfalls": [
    "Put the intermediate-node loop k on the outside. If it is inside, the result of \"allowing k\" does not propagate.",
    "Skip candidates that go through ∞ to avoid overflow/wrong updates from INF + INF.",
    "Insert undirected edges in both directions. Only one direction produces an incorrect asymmetric matrix."
  ],
  "tags": [
    "Graph",
    "Shortest Path",
    "All-Pairs",
    "DP"
  ],
  "presets": [
    "Basic (detour helps)",
    "Has disconnected nodes"
  ],
  "cases": [
    "Detour helps",
    "Has disconnected nodes",
    "Negative edge (no cycle)"
  ],
  "complexityNote": "A triple loop updates all pairs.",
  "bruteForceName": "Run Dijkstra/BFS repeatedly from each vertex",
  "bruteForce": "With no negative edges, running Dijkstra from each vertex can be faster in some cases, but the implementation is heavier and weak against negative edges. For small graphs, Floyd-Warshall is simple and reliable.",
  "steps": {
    "dist[i][i]=0、辺があればその重み、なければ ∞ で初期化する。": "Initialize with dist[i][i]=0, the edge weight if an edge exists, otherwise ∞.",
    "中継点 k = 0 を許可する（0 を経由してよい）。": "Allow intermediate node k = 0 (paths may go through 0).",
    "dist[1][3] を ∞ から 13 に更新（1→0→3）。": "Update dist[1][3] from ∞ to 13 (1→0→3).",
    "dist[3][1] を ∞ から 13 に更新（3→0→1）。": "Update dist[3][1] from ∞ to 13 (3→0→1).",
    "中継点 k = 1 を許可する（1 を経由してよい）。": "Allow intermediate node k = 1 (paths may go through 1).",
    "dist[0][2] を ∞ から 4 に更新（0→1→2）。": "Update dist[0][2] from ∞ to 4 (0→1→2).",
    "dist[2][0] を ∞ から 4 に更新（2→1→0）。": "Update dist[2][0] from ∞ to 4 (2→1→0).",
    "中継点 k = 2 を許可する（2 を経由してよい）。": "Allow intermediate node k = 2 (paths may go through 2).",
    "dist[0][3] を 10 から 6 に更新（0→2→3）。": "Update dist[0][3] from 10 to 6 (0→2→3).",
    "dist[1][3] を 13 から 3 に更新（1→2→3）。": "Update dist[1][3] from 13 to 3 (1→2→3).",
    "dist[3][0] を 10 から 6 に更新（3→2→0）。": "Update dist[3][0] from 10 to 6 (3→2→0).",
    "dist[3][1] を 13 から 3 に更新（3→2→1）。": "Update dist[3][1] from 13 to 3 (3→2→1).",
    "中継点 k = 3 を許可する（3 を経由してよい）。": "Allow intermediate node k = 3 (paths may go through 3).",
    "すべての中継点を試し終えた。全点対の最短距離が確定。": "All intermediate nodes have been tried. All-pairs shortest distances are finalized."
  },
  "details": {}
}
