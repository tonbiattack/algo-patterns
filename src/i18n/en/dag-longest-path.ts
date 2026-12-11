import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the DAG longest path lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Longest Path in a DAG",
  "summary": "In a directed acyclic graph (DAG), relaxing edges in topological order computes the longest path by DP.",
  "pattern": "DAG Longest Path — Topological DP",
  "problem": "Each edge in a directed graph has a weight. We want the path from a start node src to an end node dst whose total edge weight is as large as possible. Assume the graph is a DAG (no cycles).\n\nYou are given the nodes and weighted edges, plus the start and end nodes. Return the longest distance from src to dst. If dst is unreachable, return \"unreachable\".",
  "inputSpec": "Format: \"edge list | src,dst\". Write an edge as A->B:3 (weight defaults to 1 if omitted). Example: A->B:2,A->C:1,B->D:3,C->D:1,D->E:2 | A,E",
  "outputSpec": "The longest distance (an integer). If unreachable, unreachable.",
  "constraints": [
    "Nodes are single letters A-F",
    "Number of nodes ≤ 8, number of edges ≤ 12",
    "Weights are integers from -9 to 9",
    "The graph is a DAG (no cycles)",
    "No self-loops"
  ],
  "applicability": [
    "The graph is a DAG and you want the longest (or shortest) path from a start node.",
    "A topological order exists, so relaxing once from front to back is enough.",
    "It corresponds to the longest completion time of tasks with dependencies (the critical path)."
  ],
  "counterexamples": [
    "If there is a cycle, a topological order is not defined and this method cannot be used.",
    "The longest path in a general graph is hard (with cycles the definition itself becomes questionable). The DAG condition is the key point.",
    "If all edge weights are non-negative and you want the shortest path, Dijkstra also works, but for a DAG topological DP is more straightforward."
  ],
  "insight": "In a DAG you can build an order such that \"when a destination is processed, its source is always already processed\" (a topological order). So setting dist[src]=0 and others to -∞ and relaxing in that order fixes the longest distance to each node in one pass. The absence of cycles is what makes \"longest\" well-defined.",
  "pitfalls": [
    "Do not treat an input that contains a cycle as a DAG (this lesson detects it and reports an error).",
    "Do not initialize unreachable nodes to 0 (leave them at -∞).",
    "Do not confuse this with shortest paths. Here we relax with max."
  ],
  "tags": [
    "DAG",
    "Longest Path",
    "Topological Sort",
    "DP"
  ],
  "presets": [
    "Basic",
    "Unreachable"
  ],
  "cases": [
    "Basic",
    "Unreachable",
    "Straight line",
    "DAG with negative edges"
  ],
  "complexityNote": "Both topological sort and relaxation visit each edge and vertex once.",
  "bruteForceName": "Enumerate all paths",
  "bruteForce": "Checking every path at each branch blows up. For a DAG, topological-order DP solves it in linear time.",
  "steps": {
    "DAG なのでトポロジカル順に処理すると、各辺を一度見るだけで最長距離が決まる。": "Because it is a DAG, processing in topological order determines the longest distance by looking at each edge only once.",
    "入次数 0 のノードからトポロジカル順を作る。src「A」の距離を 0、他を -∞ にする。": "Build a topological order starting from nodes with in-degree 0. Set the distance of src \"A\" to 0 and all others to -∞.",
    "トポロジカル順で「A」を処理する。": "Process \"A\" in topological order.",
    "辺 A->B (重み 2) で距離を更新: 2。": "Update the distance with edge A->B (weight 2): 2.",
    "辺 A->C (重み 5) で距離を更新: 5。": "Update the distance with edge A->C (weight 5): 5.",
    "トポロジカル順で「B」を処理する。": "Process \"B\" in topological order.",
    "辺 B->D (重み 3) で距離を更新: 5。": "Update the distance with edge B->D (weight 3): 5.",
    "トポロジカル順で「C」を処理する。": "Process \"C\" in topological order.",
    "辺 C->D (重み 1) で距離を更新: 6。": "Update the distance with edge C->D (weight 1): 6.",
    "トポロジカル順で「D」を処理する。": "Process \"D\" in topological order.",
    "辺 D->E (重み 2) で距離を更新: 8。": "Update the distance with edge D->E (weight 2): 8.",
    "トポロジカル順で「E」を処理する。": "Process \"E\" in topological order.",
    "「E」への最長距離は 8。": "The longest distance to \"E\" is 8.",
    "辺 C->D (重み 1) は更新なし。": "Edge C->D (weight 1) causes no update.",
    "「D」には到達できないので unreachable。": "\"D\" is unreachable, so the result is unreachable.",
    "辺 A->B (重み 3) で距離を更新: 3。": "Update the distance with edge A->B (weight 3): 3.",
    "辺 B->C (重み 4) で距離を更新: 7。": "Update the distance with edge B->C (weight 4): 7.",
    "「C」への最長距離は 7。": "The longest distance to \"C\" is 7.",
    "辺 B->C (重み -4) は更新なし。": "Edge B->C (weight -4) causes no update.",
    "「C」への最長距離は 5。": "The longest distance to \"C\" is 5."
  },
  "details": {}
}
