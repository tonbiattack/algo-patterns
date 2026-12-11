import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Fixing Shortest Paths in a Weighted Graph",
  summary:
    "Fix the unsettled vertex with the smallest distance, then relax edges going out from it. A fixed vertex is never relaxed again.",
  pattern: "Dijkstra — Pick the smallest unsettled",
  problem:
    "You are given an undirected graph with positive weights and a start vertex. Find the shortest distance from the start to every vertex. Unreachable vertices are ∞. Vertices are single letters, and edges are written in the form \"A-B:4\".",
  inputSpec: "Edge list | start (example: A-B:4, A-C:2, B-C:1 | A)",
  outputSpec:
    "Each vertex's shortest distance as \"vertex: distance\", in order of first appearance",
  constraints: [
    "2 to 6 vertices, 1 to 8 edges",
    "Weights are integers from 1 to 20",
    "Edges are undirected. No self-loops and no duplicate edges",
    "The start is a vertex that appears in the edges",
  ],
  applicability: [
    "All edge weights are non-negative (0 is also allowed)",
    "You can say \"the next vertex to fix is the unsettled one with the smallest distance\"",
    "Once a vertex is fixed, its shortest distance never changes from later updates",
  ],
  counterexamples: [
    "If there are negative weights, a fixed distance can become shorter later (Bellman–Ford or similar is needed)",
    "If you want the path with the fewest edges, ignore weights and use BFS",
    "If you need shortest distances between all pairs, running Dijkstra from each vertex is less straightforward than Floyd–Warshall",
  ],
  insight:
    "Pick the unsettled vertex u with the smallest distance. Because there are no negative edges, no path through u to another vertex can be shorter. So u's distance can be fixed on the spot, and after that you only need to look at edges going out from u.",
  pitfalls: [
    "When choosing the \"smallest unsettled\" vertex, leaving fixed vertices as candidates causes a loop where distances never shrink",
    "An update compares \"current distance + edge weight\" with \"the neighbor's distance\". Forgetting to add the current distance leaves only the edge weight",
    "If you initialize unreachable vertices to 0 or -1, you cannot distinguish them from real shortest distances. Leave them as ∞",
    "This visual version scans vertices linearly to pick the minimum (O(V²)). A heap-based implementation is O((V+E) log V)",
  ],
  tags: ["Shortest Path", "Greedy", "Weighted Graph"],
  presets: ["Triangle shortcut", "Straight line", "Different start"],
  cases: ["Basic", "One edge", "Shortcut", "Straight line", "Different start"],
  complexityNote:
    "With a binary heap, O((V+E) log V). For dense graphs, O(V²) is also practical.",
  bruteForceName: "Enumerate all paths and pick the shortest",
  bruteForce:
    "The number of simple paths explodes depending on the graph shape. The same destination vertex gets recomputed over and over.",
  steps: {
    "すべての頂点の距離を ∞ で用意する":
      "Prepare distances of ∞ for all vertices",
    "A の距離を ∞ にする": "Set A's distance to ∞",
    "B の距離を ∞ にする": "Set B's distance to ∞",
    "C の距離を ∞ にする": "Set C's distance to ∞",
    "D の距離を ∞ にする": "Set D's distance to ∞",
    "始点 A だけ 0": "Only start vertex A is 0",
    "確定済みの集合は空": "The fixed set is empty",
    "未確定が 4 個残っている": "4 unsettled vertices remain",
    "候補をまだ選んでいない": "No candidate has been chosen yet",
    "A は距離 0。今の候補より小さい":
      "A has distance 0. Smaller than the current candidate",
    "A を最小として選ぶ（距離 0）": "Choose A as the minimum (distance 0)",
    "A を確定済みにする": "Mark A as fixed",
    "A から B へ: 0 + 4 = 4": "From A to B: 0 + 4 = 4",
    "dist[B] を 4 に更新": "Update dist[B] to 4",
    "A から C へ: 0 + 2 = 2": "From A to C: 0 + 2 = 2",
    "dist[C] を 2 に更新": "Update dist[C] to 2",
    "未確定が 3 個残っている": "3 unsettled vertices remain",
    "B は距離 4。今の候補より小さい":
      "B has distance 4. Smaller than the current candidate",
    "C は距離 2。今の候補より小さい":
      "C has distance 2. Smaller than the current candidate",
    "C を最小として選ぶ（距離 2）": "Choose C as the minimum (distance 2)",
    "C を確定済みにする": "Mark C as fixed",
    "C から A へ: 2 + 2 = 4": "From C to A: 2 + 2 = 4",
    "dist[A] は 0 のまま": "dist[A] stays 0",
    "C から B へ: 2 + 1 = 3": "From C to B: 2 + 1 = 3",
    "dist[B] を 3 に更新": "Update dist[B] to 3",
    "C から D へ: 2 + 8 = 10": "From C to D: 2 + 8 = 10",
    "dist[D] を 10 に更新": "Update dist[D] to 10",
    "未確定が 2 個残っている": "2 unsettled vertices remain",
    "B は距離 3。今の候補より小さい":
      "B has distance 3. Smaller than the current candidate",
    "B を最小として選ぶ（距離 3）": "Choose B as the minimum (distance 3)",
    "B を確定済みにする": "Mark B as fixed",
    "B から A へ: 3 + 4 = 7": "From B to A: 3 + 4 = 7",
    "B から C へ: 3 + 1 = 4": "From B to C: 3 + 1 = 4",
    "dist[C] は 2 のまま": "dist[C] stays 2",
    "B から D へ: 3 + 5 = 8": "From B to D: 3 + 5 = 8",
    "dist[D] を 8 に更新": "Update dist[D] to 8",
    "未確定が 1 個残っている": "1 unsettled vertex remains",
    "D は距離 8。今の候補より小さい":
      "D has distance 8. Smaller than the current candidate",
    "D を最小として選ぶ（距離 8）": "Choose D as the minimum (distance 8)",
    "D を確定済みにする": "Mark D as fixed",
    "D から C へ: 8 + 8 = 16": "From D to C: 8 + 8 = 16",
    "D から B へ: 8 + 5 = 13": "From D to B: 8 + 5 = 13",
    "dist[B] は 3 のまま": "dist[B] stays 3",
    "確定した距離を返す": "Return the fixed distances",
    "A から B へ: 0 + 10 = 10": "From A to B: 0 + 10 = 10",
    "dist[B] を 10 に更新": "Update dist[B] to 10",
    "A から C へ: 0 + 1 = 1": "From A to C: 0 + 1 = 1",
    "dist[C] を 1 に更新": "Update dist[C] to 1",
    "B は距離 10。今の候補より小さい":
      "B has distance 10. Smaller than the current candidate",
    "C は距離 1。今の候補より小さい":
      "C has distance 1. Smaller than the current candidate",
    "C を最小として選ぶ（距離 1）": "Choose C as the minimum (distance 1)",
    "C から A へ: 1 + 1 = 2": "From C to A: 1 + 1 = 2",
    "C から B へ: 1 + 2 = 3": "From C to B: 1 + 2 = 3",
    "B から A へ: 3 + 10 = 13": "From B to A: 3 + 10 = 13",
    "B から C へ: 3 + 2 = 5": "From B to C: 3 + 2 = 5",
    "dist[C] は 1 のまま": "dist[C] stays 1",
    "A から B へ: 0 + 1 = 1": "From A to B: 0 + 1 = 1",
    "dist[B] を 1 に更新": "Update dist[B] to 1",
    "A から C へ: 0 + 5 = 5": "From A to C: 0 + 5 = 5",
    "dist[C] を 5 に更新": "Update dist[C] to 5",
    "B は距離 1。今の候補より小さい":
      "B has distance 1. Smaller than the current candidate",
    "B を最小として選ぶ（距離 1）": "Choose B as the minimum (distance 1)",
    "B から A へ: 1 + 1 = 2": "From B to A: 1 + 1 = 2",
    "B から C へ: 1 + 1 = 2": "From B to C: 1 + 1 = 2",
    "dist[B] は 1 のまま": "dist[B] stays 1",
    "C から A へ: 2 + 5 = 7": "From C to A: 2 + 5 = 7",
    "始点 C だけ 0": "Only start vertex C is 0",
    "A は距離 ∞。今の候補より小さい":
      "A has distance ∞. Smaller than the current candidate",
    "C は距離 0。今の候補より小さい":
      "C has distance 0. Smaller than the current candidate",
    "C を最小として選ぶ（距離 0）": "Choose C as the minimum (distance 0)",
    "C から A へ: 0 + 2 = 2": "From C to A: 0 + 2 = 2",
    "dist[A] を 2 に更新": "Update dist[A] to 2",
    "C から B へ: 0 + 1 = 1": "From C to B: 0 + 1 = 1",
    "A は距離 2。今の候補より小さい":
      "A has distance 2. Smaller than the current candidate",
    "B から A へ: 1 + 4 = 5": "From B to A: 1 + 4 = 5",
    "dist[A] は 2 のまま": "dist[A] stays 2",
    "dist[C] は 0 のまま": "dist[C] stays 0",
    "A を最小として選ぶ（距離 2）": "Choose A as the minimum (distance 2)",
    "A から B へ: 2 + 4 = 6": "From A to B: 2 + 4 = 6",
    "A から C へ: 2 + 2 = 4": "From A to C: 2 + 2 = 4",
    "A から B へ: 0 + 7 = 7": "From A to B: 0 + 7 = 7",
    "dist[B] を 7 に更新": "Update dist[B] to 7",
    "B は距離 7。今の候補より小さい":
      "B has distance 7. Smaller than the current candidate",
    "B を最小として選ぶ（距離 7）": "Choose B as the minimum (distance 7)",
    "B から A へ: 7 + 7 = 14": "From B to A: 7 + 7 = 14",
    "始点 B だけ 0": "Only start vertex B is 0",
    "B は距離 0。今の候補より小さい":
      "B has distance 0. Smaller than the current candidate",
    "B を最小として選ぶ（距離 0）": "Choose B as the minimum (distance 0)",
    "B から A へ: 0 + 2 = 2": "From B to A: 0 + 2 = 2",
    "A から B へ: 2 + 2 = 4": "From A to B: 2 + 2 = 4",
    "dist[B] は 0 のまま": "dist[B] stays 0",
  },
  details: {},
};

