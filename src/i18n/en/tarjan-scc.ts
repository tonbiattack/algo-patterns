import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Tarjan strongly connected components lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Strongly Connected Components (Tarjan)",
  "summary": "Using visit order index and lowlink from DFS, extract strongly connected components of a directed graph in a single pass.",
  "pattern": "Strongly Connected Components — Tarjan",
  "problem": "In a directed graph, group vertices that can reach each other into the same group (strongly connected component, SCC). Given vertex names and a list of directed edges, return each SCC sorted by vertex name in lexicographic order, and the list of SCCs sorted by the lexicographic order of each SCC’s first vertex.",
  "inputSpec": "Enter directed edges separated by commas, in the form A->B. Vertex names are alphanumeric and 1 or more characters (e.g. A->B, B->C, C->A, B->D).",
  "outputSpec": "Return the array of strongly connected components as a JSON string. Example: [[\"A\",\"B\",\"C\"],[\"D\"]]",
  "constraints": [
    "1 ≤ number of vertices ≤ 8",
    "0 ≤ number of edges ≤ 16",
    "Edges are directed",
    "Duplicate edges are ignored"
  ],
  "applicability": [
    "You want to decompose a directed graph into “blocks” where each vertex can reach the others.",
    "SCC is needed as preprocessing before building a condensation graph (DAG).",
    "You want to do it in a single DFS (linear time)."
  ],
  "counterexamples": [
    "Connected components in an undirected graph are enough with simple BFS/DFS or Union–Find.",
    "If reachability is only one-way, the problem is reachability, not SCC.",
    "If edges are added/removed dynamically, static Tarjan cannot be used as is."
  ],
  "insight": "In the DFS tree, lowlink stores “how far back into the stack from this subtree you can return”. A vertex whose lowlink equals its own index is a boundary from which you cannot return outside that subtree; the top part of the stack is one SCC.",
  "pitfalls": [
    "When updating lowlink, for an unvisited child use lowlink[child]; for a vertex on the stack use index[that vertex] (do not use vertices in already finalized SCCs).",
    "Forgetting to clear the “on stack” flag causes wrong “can return” judgments for vertices in other SCCs.",
    "In a disconnected directed graph you must also start DFS from unvisited vertices."
  ],
  "tags": [
    "Graph",
    "SCC",
    "Tarjan",
    "DFS",
    "Directed Graph"
  ],
  "presets": [
    "Basic (2 SCCs)",
    "No cycles (all separate)"
  ],
  "cases": [
    "Basic (2 SCCs)",
    "No cycles (all separate)",
    "Disconnected with 2 cycles",
    "Single vertex with an incoming edge"
  ],
  "complexityNote": "Each vertex and each edge is processed only a constant number of times. The stack and auxiliary arrays are O(V).",
  "bruteForceName": "Check reachability for all pairs of vertices",
  "bruteForce": "Run BFS/DFS from each vertex to build reachability sets and group pairs that can reach each other. Repeating reachability checks is slower.",
  "steps": {
    "隣接リストを作る。index/lowlink を未設定にし、空のスタックを用意する。": "Build the adjacency list. Leave index/lowlink unset and prepare an empty stack.",
    "未訪問の頂点 A から strongconnect を始める。": "Start strongconnect from unvisited vertex A.",
    "頂点 A を訪問する。index/lowlink = 0 を付け、スタックに積む。": "Visit vertex A. Assign index/lowlink = 0 and push it onto the stack.",
    "A -> B: B は未訪問。再帰的に訪問する。": "A -> B: B is unvisited. Visit it recursively.",
    "頂点 B を訪問する。index/lowlink = 1 を付け、スタックに積む。": "Visit vertex B. Assign index/lowlink = 1 and push it onto the stack.",
    "B -> C: C は未訪問。再帰的に訪問する。": "B -> C: C is unvisited. Visit it recursively.",
    "頂点 C を訪問する。index/lowlink = 2 を付け、スタックに積む。": "Visit vertex C. Assign index/lowlink = 2 and push it onto the stack.",
    "C -> A: A はスタック上（訪問中）。lowlink[C] = min(lowlink[C], index[A]) = 0。": "C -> A: A is on the stack (in progress). lowlink[C] = min(lowlink[C], index[A]) = 0.",
    "lowlink[C] (0) != index[C] (2) なので、まだ根ではない。戻る。": "Since lowlink[C] (0) != index[C] (2), it is not a root yet. Return.",
    "C から戻った。lowlink[B] = min(lowlink[B], lowlink[C]) = 0。": "Returned from C. lowlink[B] = min(lowlink[B], lowlink[C]) = 0.",
    "B -> D: D は未訪問。再帰的に訪問する。": "B -> D: D is unvisited. Visit it recursively.",
    "頂点 D を訪問する。index/lowlink = 3 を付け、スタックに積む。": "Visit vertex D. Assign index/lowlink = 3 and push it onto the stack.",
    "lowlink[D] == index[D] なので D は SCC の根。スタックから D を取り出して 1 つの SCC にする。": "Since lowlink[D] == index[D], D is the root of an SCC. Pop D from the stack and make it one SCC.",
    "D から戻った。lowlink[B] = min(lowlink[B], lowlink[D]) = 0。": "Returned from D. lowlink[B] = min(lowlink[B], lowlink[D]) = 0.",
    "lowlink[B] (0) != index[B] (1) なので、まだ根ではない。戻る。": "Since lowlink[B] (0) != index[B] (1), it is not a root yet. Return.",
    "B から戻った。lowlink[A] = min(lowlink[A], lowlink[B]) = 0。": "Returned from B. lowlink[A] = min(lowlink[A], lowlink[B]) = 0.",
    "lowlink[A] == index[A] なので A は SCC の根。スタックから A, B, C を取り出して 1 つの SCC にする。": "Since lowlink[A] == index[A], A is the root of an SCC. Pop A, B, C from the stack and make them one SCC.",
    "全頂点を訪問した。強連結成分は 2 個: [[\"A\",\"B\",\"C\"],[\"D\"]]": "All vertices visited. There are 2 strongly connected components: [[\"A\",\"B\",\"C\"],[\"D\"]]",
    "lowlink[C] == index[C] なので C は SCC の根。スタックから C を取り出して 1 つの SCC にする。": "Since lowlink[C] == index[C], C is the root of an SCC. Pop C from the stack and make it one SCC.",
    "C から戻った。lowlink[B] = min(lowlink[B], lowlink[C]) = 1。": "Returned from C. lowlink[B] = min(lowlink[B], lowlink[C]) = 1.",
    "lowlink[B] == index[B] なので B は SCC の根。スタックから B を取り出して 1 つの SCC にする。": "Since lowlink[B] == index[B], B is the root of an SCC. Pop B from the stack and make it one SCC.",
    "lowlink[A] == index[A] なので A は SCC の根。スタックから A を取り出して 1 つの SCC にする。": "Since lowlink[A] == index[A], A is the root of an SCC. Pop A from the stack and make it one SCC.",
    "全頂点を訪問した。強連結成分は 3 個: [[\"A\"],[\"B\"],[\"C\"]]": "All vertices visited. There are 3 strongly connected components: [[\"A\"],[\"B\"],[\"C\"]]",
    "B -> A: A はスタック上（訪問中）。lowlink[B] = min(lowlink[B], index[A]) = 0。": "B -> A: A is on the stack (in progress). lowlink[B] = min(lowlink[B], index[A]) = 0.",
    "lowlink[A] == index[A] なので A は SCC の根。スタックから A, B を取り出して 1 つの SCC にする。": "Since lowlink[A] == index[A], A is the root of an SCC. Pop A, B from the stack and make them one SCC.",
    "未訪問の頂点 C から strongconnect を始める。": "Start strongconnect from unvisited vertex C.",
    "C -> D: D は未訪問。再帰的に訪問する。": "C -> D: D is unvisited. Visit it recursively.",
    "D -> C: C はスタック上（訪問中）。lowlink[D] = min(lowlink[D], index[C]) = 2。": "D -> C: C is on the stack (in progress). lowlink[D] = min(lowlink[D], index[C]) = 2.",
    "lowlink[D] (2) != index[D] (3) なので、まだ根ではない。戻る。": "Since lowlink[D] (2) != index[D] (3), it is not a root yet. Return.",
    "D から戻った。lowlink[C] = min(lowlink[C], lowlink[D]) = 2。": "Returned from D. lowlink[C] = min(lowlink[C], lowlink[D]) = 2.",
    "lowlink[C] == index[C] なので C は SCC の根。スタックから C, D を取り出して 1 つの SCC にする。": "Since lowlink[C] == index[C], C is the root of an SCC. Pop C, D from the stack and make them one SCC.",
    "全頂点を訪問した。強連結成分は 2 個: [[\"A\",\"B\"],[\"C\",\"D\"]]": "All vertices visited. There are 2 strongly connected components: [[\"A\",\"B\"],[\"C\",\"D\"]]",
    "C -> A: A は確定済みの別 SCC。無視する。": "C -> A: A is in another already finalized SCC. Ignore it.",
    "全頂点を訪問した。強連結成分は 2 個: [[\"A\",\"B\"],[\"C\"]]": "All vertices visited. There are 2 strongly connected components: [[\"A\",\"B\"],[\"C\"]]"
  },
  "details": {}
}
