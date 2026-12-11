import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Clone Graph lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Clone Graph",
  "summary": "Traverse the graph with BFS/DFS while keeping a map from original nodes to copies, and make a deep copy of the graph.",
  "pattern": "Adjacency list mapping",
  "problem": "You are given a reference to one node of a connected undirected graph. Return a deep copy of the whole graph.\n\nHere the input is an adjacency list, and you build an adjacency list with the same structure.",
  "inputSpec": "Line 1 is the number of nodes n. Lines 2 onward give the neighbors of nodes 1..n, one line each, separated by spaces/commas (use an empty line or \"-\" for no neighbors). Example: \"4\\n2 4\\n1 3\\n2 4\\n1 3\"",
  "outputSpec": "Return each node's copied adjacency list in the form \"1:[2,4] 2:[1,3] ...\".",
  "constraints": [
    "1 ≤ n ≤ 6",
    "The graph is a connected undirected graph",
    "No self-loops"
  ],
  "applicability": [
    "You want to deep-copy a structure connected by references (a graph or linked objects).",
    "Cycles may exist, so you need a \"visited/already created\" map."
  ],
  "counterexamples": [
    "For a tree (no cycles), a simple recursive copy is often enough.",
    "If nodes have no identity beyond their value, the map key design changes."
  ],
  "insight": "Create the copy for each original node only once in a Map. Generate it only when it does not exist yet, register it in the Map first, and then fill in its neighbors recursively. This avoids infinite recursion even when there are cycle edges.",
  "pitfalls": [
    "If you recurse before registering the copy in the Map, a cycle causes an infinite loop.",
    "Putting the original node directly into neighbors is not a deep copy.",
    "Forgetting the unvisited check enqueues the same node many times."
  ],
  "tags": [
    "Graph",
    "BFS",
    "DFS",
    "Hash Map"
  ],
  "presets": [
    "Square",
    "Line",
    "Single node"
  ],
  "cases": [
    "Square",
    "Line",
    "Single node",
    "Triangle"
  ],
  "complexityNote": "Processes each node and each edge once, and keeps the map.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "ノード 1 から BFS でグラフを走査し、各ノードの隣接リストをコピーする。": "Traverse the graph with BFS starting from node 1, copying each node's adjacency list.",
    "ノード 1 を訪問済みにしてキューに入れる。": "Mark node 1 as visited and enqueue it.",
    "キューから 1 を取り出す。隣接 [2,4] を写す。": "Dequeue 1. Copy its neighbors [2,4].",
    "辺 1 -> 2 をコピー。2 は未訪問なのでキューへ。": "Copy edge 1 -> 2. Node 2 is unvisited, so enqueue it.",
    "辺 1 -> 4 をコピー。4 は未訪問なのでキューへ。": "Copy edge 1 -> 4. Node 4 is unvisited, so enqueue it.",
    "キューから 2 を取り出す。隣接 [1,3] を写す。": "Dequeue 2. Copy its neighbors [1,3].",
    "辺 2 -> 1 をコピー。1 は訪問済み。": "Copy edge 2 -> 1. Node 1 is already visited.",
    "辺 2 -> 3 をコピー。3 は未訪問なのでキューへ。": "Copy edge 2 -> 3. Node 3 is unvisited, so enqueue it.",
    "キューから 4 を取り出す。隣接 [1,3] を写す。": "Dequeue 4. Copy its neighbors [1,3].",
    "辺 4 -> 1 をコピー。1 は訪問済み。": "Copy edge 4 -> 1. Node 1 is already visited.",
    "辺 4 -> 3 をコピー。3 は訪問済み。": "Copy edge 4 -> 3. Node 3 is already visited.",
    "キューから 3 を取り出す。隣接 [2,4] を写す。": "Dequeue 3. Copy its neighbors [2,4].",
    "辺 3 -> 2 をコピー。2 は訪問済み。": "Copy edge 3 -> 2. Node 2 is already visited.",
    "辺 3 -> 4 をコピー。4 は訪問済み。": "Copy edge 3 -> 4. Node 4 is already visited.",
    "全ノードを走査した。コピー完成。": "All nodes have been traversed. The copy is complete.",
    "キューから 1 を取り出す。隣接 [2] を写す。": "Dequeue 1. Copy its neighbors [2].",
    "キューから 3 を取り出す。隣接 [2] を写す。": "Dequeue 3. Copy its neighbors [2].",
    "キューから 1 を取り出す。隣接 [] を写す。": "Dequeue 1. Copy its neighbors [].",
    "キューから 1 を取り出す。隣接 [2,3] を写す。": "Dequeue 1. Copy its neighbors [2,3].",
    "辺 1 -> 3 をコピー。3 は未訪問なのでキューへ。": "Copy edge 1 -> 3. Node 3 is unvisited, so enqueue it.",
    "辺 2 -> 3 をコピー。3 は訪問済み。": "Copy edge 2 -> 3. Node 3 is already visited.",
    "キューから 3 を取り出す。隣接 [1,2] を写す。": "Dequeue 3. Copy its neighbors [1,2].",
    "辺 3 -> 1 をコピー。1 は訪問済み。": "Copy edge 3 -> 1. Node 1 is already visited."
  },
  "details": {}
}
