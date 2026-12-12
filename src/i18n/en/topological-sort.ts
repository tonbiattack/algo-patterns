import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the topological sort lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Order by Dependencies",
  "summary": "Fix vertices with in-degree 0 one by one and remove their edges. If anything remains, there is a cycle.",
  "pattern": "Topological Sort — Kahn's Algorithm",
  "problem": "There are several dependency constraints such as \"task A must be finished before task B can start\". We want to line up all tasks in a single order with no contradictions.\n\nYou are given a list of directed edges. An edge A->B means \"B comes after A\". Return one ordering of the vertices that satisfies the dependencies. If there is a cycle and no ordering is possible, return \"cycle detected\".",
  "inputSpec": "Enter directed edges separated by commas. Vertices are single letters A-F. Example: A->B, B->C",
  "outputSpec": "Return the topological order separated by spaces (e.g. A B C). If there is a cycle, return 閉路あり.",
  "constraints": [
    "1 ≤ number of vertices ≤ 6",
    "Vertices are single letters A-F",
    "Edges are directed, no self-loops",
    "The same edge is not given twice"
  ],
  "applicability": [
    "There are dependencies (things that must be done first) and you want to decide an execution order.",
    "You also want to determine whether the graph is a DAG (directed acyclic graph).",
    "You can manage in-degrees and take out vertices that are \"ready to start now\"."
  ],
  "counterexamples": [
    "You want to output a partial order even when a cycle exists → in this problem we return \"cycle detected\" as cycle detection.",
    "You need shortest paths or minimum-cost order → that is a different criterion from topological order.",
    "Dependencies are added/removed dynamically online → a dedicated dynamic algorithm is better than rerunning Kahn's algorithm every time."
  ],
  "insight": "A vertex with in-degree 0 is one you can start right now. Fix it, remove its outgoing edges, and newly ready vertices with in-degree 0 appear. Repeating this fixes all vertices if it is a DAG. If the queue becomes empty while unfixed vertices remain, the remainder is part of a cycle where they depend on each other.",
  "pitfalls": [
    "Only push a vertex into the queue when its in-degree becomes 0 after a decrement. Rescanning all vertices every time is wasteful.",
    "Forgetting cycle detection returns an incomplete order as if it were correct.",
    "If the vertex scan order is undefined, the output wobbles. Handle them in the order they appear in the input (or in numeric order)."
  ],
  "tags": [
    "Graph",
    "DAG",
    "Topological Sort",
    "Kahn",
    "In-degree"
  ],
  "presets": [
    "Basic (straight line)",
    "With branching",
    "Has a cycle"
  ],
  "cases": [
    "Basic (straight line)",
    "With branching",
    "Has a cycle",
    "Multiple routes that do not close on themselves"
  ],
  "complexityNote": "Each vertex enters the queue once, and each edge decrements an in-degree only once.",
  "bruteForceName": "Try all permutations and look for one with no dependency violation",
  "bruteForce": "Trying every possible ordering grows factorially with the number of vertices. Kahn's algorithm decides in linear time using only the dependency relations.",
  "steps": {
    "各頂点の入次数を数え、入次数 0 の頂点をキューに入れる。": "Count the in-degree of each vertex and put vertices with in-degree 0 into the queue.",
    "キューから A を取り出して順序に確定する。": "Take A from the queue and fix it in the order.",
    "A -> B の辺を外す。B の入次数が 0 になる。": "Remove edge A -> B. B's in-degree becomes 0.",
    "B の入次数が 0 になったのでキューに追加する。": "B's in-degree became 0, so add it to the queue.",
    "キューから B を取り出して順序に確定する。": "Take B from the queue and fix it in the order.",
    "B -> C の辺を外す。C の入次数が 0 になる。": "Remove edge B -> C. C's in-degree becomes 0.",
    "C の入次数が 0 になったのでキューに追加する。": "C's in-degree became 0, so add it to the queue.",
    "キューから C を取り出して順序に確定する。": "Take C from the queue and fix it in the order.",
    "全頂点が確定した。トポロジカル順序は「A B C」。": "All vertices are fixed. The topological order is \"A B C\".",
    "A -> C の辺を外す。C の入次数が 1 になる。": "Remove edge A -> C. C's in-degree becomes 1.",
    "C -> D の辺を外す。D の入次数が 0 になる。": "Remove edge C -> D. D's in-degree becomes 0.",
    "D の入次数が 0 になったのでキューに追加する。": "D's in-degree became 0, so add it to the queue.",
    "キューから D を取り出して順序に確定する。": "Take D from the queue and fix it in the order.",
    "全頂点が確定した。トポロジカル順序は「A B C D」。": "All vertices are fixed. The topological order is \"A B C D\".",
    "キューは空だが未確定の頂点（A, B, C）が残った。閉路があるためトポロジカル順序は作れない。": "The queue is empty but unfixed vertices (A, B, C) remain. There is a cycle, so no topological order can be built.",
    "A -> C の辺を外す。C の入次数が 0 になる。": "Remove edge A -> C. C's in-degree becomes 0.",
    "B -> D の辺を外す。D の入次数が 1 になる。": "Remove edge B -> D. D's in-degree becomes 1."
  },
  "details": {}
}

