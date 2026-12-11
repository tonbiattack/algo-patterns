import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Finding the Diameter of a Tree",
  summary:
    "Take the farthest point A from any vertex, then BFS again from A; the farthest distance obtained is the diameter of the tree.",
  pattern: "Tree diameter — Two BFS passes",
  problem:
    "A road network forms a tree (a connected graph with no cycles). When traveling between the two farthest locations, how many roads do you pass through?\n\nYou are given the number of vertices n and a list of undirected edges. Vertices are represented by integers from 0 to n-1. Return the diameter of the tree (the number of edges on the longest path).",
  inputSpec:
    "Enter in the format \"number of vertices | edge list\". Edges are written as undirected like 0-1. Example: 5 | 0-1, 1-2, 2-3, 2-4",
  outputSpec: "Return the tree diameter (number of edges) as an integer.",
  constraints: [
    "1 ≤ n ≤ 10",
    "Vertices are 0 to n-1",
    "There are n-1 edges forming a tree (connected, no cycles)",
    "No self-loops or duplicate edges",
  ],
  applicability: [
    "You want the longest path in a tree (a connected undirected graph with no cycles).",
    "All edge weights are the same (1), and distance is measured by edge count.",
    "Building a full all-pairs distance table is unnecessary, but you want to avoid naive all-pairs exploration.",
  ],
  counterexamples: [
    "For a general graph (with cycles), two BFS passes do not work. The longest-path problem is hard in general.",
    "If edges have weights, you need Dijkstra or tree DP instead of BFS.",
    "For a disconnected graph, the definition of \"diameter\" becomes per component. This lesson handles only connected trees.",
  ],
  insight:
    "In a tree, if you run BFS from any vertex, the farthest vertex A is always an endpoint of a diameter. Then run BFS from A; the distance to the farthest vertex B is the diameter. Because a tree has no cycles and paths are unique, these two searches are enough.",
  pitfalls: [
    "The start of the first BFS can be anywhere, but be careful in inputs where 0 may not exist (this lesson uses 0 to n-1).",
    "Do not confuse the number of edges with the number of vertices. A diameter of 3 means passing through 3 edges.",
    "The order of adjacency lists does not affect the result, but sort them for a clearer trace.",
  ],
  tags: ["Tree", "BFS", "Diameter", "Graph"],
  presets: ["Basic", "Straight line", "Single vertex"],
  cases: ["Basic", "Straight line", "Star", "Single vertex"],
  complexityNote:
    "Just two BFS passes. Since it is a tree, the number of edges is n-1.",
  bruteForceName: "Check distances for all vertex pairs",
  bruteForce:
    "Run BFS from each vertex, take the farthest distance, and use the maximum as the answer. In a tree, two BFS passes are enough, so this does extra work.",
  steps: {
    "隣接リストを作る。木は無向で連結なので辺は n-1 本。":
      "Build an adjacency list. Since the tree is undirected and connected, there are n-1 edges.",
    "頂点 0 から 1 回目の BFS を始める。dist[0] = 0。":
      "Start the first BFS from vertex 0. dist[0] = 0.",
    "キューから 0 を取り出す。dist[0] = 0。":
      "Pop 0 from the queue. dist[0] = 0.",
    "1 は未訪問。dist[1] = 0 + 1 = 1 にしてキューへ追加。":
      "1 is unvisited. Set dist[1] = 0 + 1 = 1 and add it to the queue.",
    "キューから 1 を取り出す。dist[1] = 1。":
      "Pop 1 from the queue. dist[1] = 1.",
    "2 は未訪問。dist[2] = 1 + 1 = 2 にしてキューへ追加。":
      "2 is unvisited. Set dist[2] = 1 + 1 = 2 and add it to the queue.",
    "キューから 2 を取り出す。dist[2] = 2。":
      "Pop 2 from the queue. dist[2] = 2.",
    "3 は未訪問。dist[3] = 2 + 1 = 3 にしてキューへ追加。":
      "3 is unvisited. Set dist[3] = 2 + 1 = 3 and add it to the queue.",
    "4 は未訪問。dist[4] = 2 + 1 = 3 にしてキューへ追加。":
      "4 is unvisited. Set dist[4] = 2 + 1 = 3 and add it to the queue.",
    "キューから 3 を取り出す。dist[3] = 3。":
      "Pop 3 from the queue. dist[3] = 3.",
    "キューから 4 を取り出す。dist[4] = 3。":
      "Pop 4 from the queue. dist[4] = 3.",
    "1 回目 BFS が終わった。最遠点 A は 3（距離 3）。":
      "The first BFS is finished. The farthest point A is 3 (distance 3).",
    "頂点 A = 3 から 2 回目の BFS を始める。dist[3] = 0。":
      "Start the second BFS from vertex A = 3. dist[3] = 0.",
    "キューから 3 を取り出す。dist[3] = 0。":
      "Pop 3 from the queue. dist[3] = 0.",
    "2 は未訪問。dist[2] = 0 + 1 = 1 にしてキューへ追加。":
      "2 is unvisited. Set dist[2] = 0 + 1 = 1 and add it to the queue.",
    "キューから 2 を取り出す。dist[2] = 1。":
      "Pop 2 from the queue. dist[2] = 1.",
    "1 は未訪問。dist[1] = 1 + 1 = 2 にしてキューへ追加。":
      "1 is unvisited. Set dist[1] = 1 + 1 = 2 and add it to the queue.",
    "4 は未訪問。dist[4] = 1 + 1 = 2 にしてキューへ追加。":
      "4 is unvisited. Set dist[4] = 1 + 1 = 2 and add it to the queue.",
    "キューから 1 を取り出す。dist[1] = 2。":
      "Pop 1 from the queue. dist[1] = 2.",
    "0 は未訪問。dist[0] = 2 + 1 = 3 にしてキューへ追加。":
      "0 is unvisited. Set dist[0] = 2 + 1 = 3 and add it to the queue.",
    "キューから 4 を取り出す。dist[4] = 2。":
      "Pop 4 from the queue. dist[4] = 2.",
    "キューから 0 を取り出す。dist[0] = 3。":
      "Pop 0 from the queue. dist[0] = 3.",
    "2 回目 BFS が終わった。最遠点 B は 0。直径（辺の本数）は 3。":
      "The second BFS is finished. The farthest point B is 0. The diameter (number of edges) is 3.",
    "答えは 3。木の直径は A-B 間の最短経路の辺数。":
      "The answer is 3. The tree diameter is the number of edges on the shortest path between A and B.",
    "4 は未訪問。dist[4] = 3 + 1 = 4 にしてキューへ追加。":
      "4 is unvisited. Set dist[4] = 3 + 1 = 4 and add it to the queue.",
    "キューから 4 を取り出す。dist[4] = 4。":
      "Pop 4 from the queue. dist[4] = 4.",
    "1 回目 BFS が終わった。最遠点 A は 4（距離 4）。":
      "The first BFS is finished. The farthest point A is 4 (distance 4).",
    "頂点 A = 4 から 2 回目の BFS を始める。dist[4] = 0。":
      "Start the second BFS from vertex A = 4. dist[4] = 0.",
    "キューから 4 を取り出す。dist[4] = 0。":
      "Pop 4 from the queue. dist[4] = 0.",
    "3 は未訪問。dist[3] = 0 + 1 = 1 にしてキューへ追加。":
      "3 is unvisited. Set dist[3] = 0 + 1 = 1 and add it to the queue.",
    "キューから 3 を取り出す。dist[3] = 1。":
      "Pop 3 from the queue. dist[3] = 1.",
    "1 は未訪問。dist[1] = 2 + 1 = 3 にしてキューへ追加。":
      "1 is unvisited. Set dist[1] = 2 + 1 = 3 and add it to the queue.",
    "キューから 1 を取り出す。dist[1] = 3。":
      "Pop 1 from the queue. dist[1] = 3.",
    "0 は未訪問。dist[0] = 3 + 1 = 4 にしてキューへ追加。":
      "0 is unvisited. Set dist[0] = 3 + 1 = 4 and add it to the queue.",
    "キューから 0 を取り出す。dist[0] = 4。":
      "Pop 0 from the queue. dist[0] = 4.",
    "2 回目 BFS が終わった。最遠点 B は 0。直径（辺の本数）は 4。":
      "The second BFS is finished. The farthest point B is 0. The diameter (number of edges) is 4.",
    "答えは 4。木の直径は A-B 間の最短経路の辺数。":
      "The answer is 4. The tree diameter is the number of edges on the shortest path between A and B.",
    "1 回目 BFS が終わった。最遠点 A は 0（距離 0）。":
      "The first BFS is finished. The farthest point A is 0 (distance 0).",
    "頂点 A = 0 から 2 回目の BFS を始める。dist[0] = 0。":
      "Start the second BFS from vertex A = 0. dist[0] = 0.",
    "2 回目 BFS が終わった。最遠点 B は 0。直径（辺の本数）は 0。":
      "The second BFS is finished. The farthest point B is 0. The diameter (number of edges) is 0.",
    "答えは 0。木の直径は A-B 間の最短経路の辺数。":
      "The answer is 0. The tree diameter is the number of edges on the shortest path between A and B.",
    "4 は未訪問。dist[4] = 0 + 1 = 1 にしてキューへ追加。":
      "4 is unvisited. Set dist[4] = 0 + 1 = 1 and add it to the queue.",
    "キューから 4 を取り出す。dist[4] = 1。":
      "Pop 4 from the queue. dist[4] = 1.",
    "1 回目 BFS が終わった。最遠点 A は 1（距離 1）。":
      "The first BFS is finished. The farthest point A is 1 (distance 1).",
    "頂点 A = 1 から 2 回目の BFS を始める。dist[1] = 0。":
      "Start the second BFS from vertex A = 1. dist[1] = 0.",
    "キューから 1 を取り出す。dist[1] = 0。":
      "Pop 1 from the queue. dist[1] = 0.",
    "0 は未訪問。dist[0] = 0 + 1 = 1 にしてキューへ追加。":
      "0 is unvisited. Set dist[0] = 0 + 1 = 1 and add it to the queue.",
    "キューから 0 を取り出す。dist[0] = 1。":
      "Pop 0 from the queue. dist[0] = 1.",
    "3 は未訪問。dist[3] = 1 + 1 = 2 にしてキューへ追加。":
      "3 is unvisited. Set dist[3] = 1 + 1 = 2 and add it to the queue.",
    "キューから 3 を取り出す。dist[3] = 2。":
      "Pop 3 from the queue. dist[3] = 2.",
    "2 回目 BFS が終わった。最遠点 B は 2。直径（辺の本数）は 2。":
      "The second BFS is finished. The farthest point B is 2. The diameter (number of edges) is 2.",
    "答えは 2。木の直径は A-B 間の最短経路の辺数。":
      "The answer is 2. The tree diameter is the number of edges on the shortest path between A and B.",
  },
  details: {},
};

