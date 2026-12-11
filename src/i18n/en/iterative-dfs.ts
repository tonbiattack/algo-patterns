import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "DFS with an Explicit Stack",
  summary:
    "Perform depth-first search without recursion, using your own stack to compute the visit order.",
  pattern: "Iterative DFS — Explicit Stack",
  problem:
    "You want to traverse an undirected graph in depth-first order, but without using recursion, by implementing it with an explicit stack.\n\nYou are given nodes and edges, and a start node. Return the DFS visit order separated by spaces. When there are multiple adjacent nodes, visit the one that comes earlier in lexicographic order first.",
  inputSpec:
    "Format: \"start | edge list\". Edges are written like A-B. Example: A | A-B,A-C,B-D,B-E,C-F",
  outputSpec:
    "Return the visit order separated by spaces (e.g., A B D E C F).",
  constraints: [
    "Nodes are single letters A–H",
    "At most 8 nodes and 12 edges",
    "Undirected graph, no self-loops",
    "The start node exists",
  ],
  applicability: [
    "You want to write DFS iteratively to avoid recursion depth limits.",
    "You want to manage visit order or reachability explicitly with a stack.",
    "You want to understand how DFS works as a foundation for backtracking or path search.",
  ],
  counterexamples: [
    "If you need the shortest path (minimum number of edges), use BFS. DFS does not guarantee shortest paths.",
    "If you push neighbors in the wrong order, you will not get the expected visit order.",
    "In implementations that check visited at push time instead of pop time, the same node can be processed multiple times (this lesson's code checks at pop time).",
  ],
  insight:
    "What recursive DFS does is the same as pushing onto the call stack. You can replace it with a loop that pushes nodes onto your own stack, and when you pop a node, if it is unvisited you visit it and push its neighbors. Pushing neighbors in descending order makes the lexicographically smaller one be processed first when popped.",
  pitfalls: [
    "If you confirm visits at push time instead of pop time, the same node may enter the stack multiple times (the visited check filters it out).",
    "If you want to visit in lexicographic order, remember the stack is LIFO and push in reverse order.",
    "Do not confuse how adjacency is stored for directed vs. undirected graphs.",
  ],
  tags: ["DFS", "Stack", "Graph"],
  presets: ["Basic", "Straight line"],
  cases: ["Basic", "Straight line", "Branching", "Disconnected (reachable only)"],
  complexityNote:
    "Each vertex and each edge is handled at most a constant number of times. The stack is O(V) in the worst case.",
  bruteForceName: "Recursive DFS",
  bruteForce:
    "Recursion has the same time complexity, but on deep graphs it hits the call stack limit. An explicit stack avoids that limit.",
  steps: {
    "再帰を使わず、明示的なスタックで DFS する。start を push して始める。":
      "Do DFS with an explicit stack, without recursion. Start by pushing start.",
    "「A」をスタックに積む。": "Push \"A\" onto the stack.",
    "スタックから「A」を pop する。": "Pop \"A\" from the stack.",
    "「A」を訪問済みにして訪問順へ追加。":
      "Mark \"A\" as visited and add it to the visit order.",
    "未訪問の隣接「C」をスタックに積む。":
      "Push unvisited neighbor \"C\" onto the stack.",
    "未訪問の隣接「B」をスタックに積む。":
      "Push unvisited neighbor \"B\" onto the stack.",
    "スタックから「B」を pop する。": "Pop \"B\" from the stack.",
    "「B」を訪問済みにして訪問順へ追加。":
      "Mark \"B\" as visited and add it to the visit order.",
    "未訪問の隣接「E」をスタックに積む。":
      "Push unvisited neighbor \"E\" onto the stack.",
    "未訪問の隣接「D」をスタックに積む。":
      "Push unvisited neighbor \"D\" onto the stack.",
    "スタックから「D」を pop する。": "Pop \"D\" from the stack.",
    "「D」を訪問済みにして訪問順へ追加。":
      "Mark \"D\" as visited and add it to the visit order.",
    "スタックから「E」を pop する。": "Pop \"E\" from the stack.",
    "「E」を訪問済みにして訪問順へ追加。":
      "Mark \"E\" as visited and add it to the visit order.",
    "スタックから「C」を pop する。": "Pop \"C\" from the stack.",
    "「C」を訪問済みにして訪問順へ追加。":
      "Mark \"C\" as visited and add it to the visit order.",
    "未訪問の隣接「F」をスタックに積む。":
      "Push unvisited neighbor \"F\" onto the stack.",
    "スタックから「F」を pop する。": "Pop \"F\" from the stack.",
    "「F」を訪問済みにして訪問順へ追加。":
      "Mark \"F\" as visited and add it to the visit order.",
    "スタックが空になった。訪問順: A B D E C F。":
      "The stack is empty. Visit order: A B D E C F.",
    "スタックが空になった。訪問順: A B C D。":
      "The stack is empty. Visit order: A B C D.",
    "スタックが空になった。訪問順: A B C。":
      "The stack is empty. Visit order: A B C.",
    "スタックが空になった。訪問順: A B。":
      "The stack is empty. Visit order: A B.",
  },
  details: {},
};

