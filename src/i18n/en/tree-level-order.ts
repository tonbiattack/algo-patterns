import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Tree Level-Order Traversal lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Level-Order Traversal of a Tree",
  "summary": "Use a queue to process nodes on the same level together and list the results from the top level down.",
  "pattern": "Level-order BFS — queue",
  "problem": "You want to read an organization chart from the top level down, with nodes on the same level listed left to right.\n\nGiven a binary tree as a level-order array, return a string with values on each level separated by spaces and level boundaries separated by \" / \".",
  "inputSpec": "Enter the level-order array. Use null for empty spots. Example: 3, 9, 20, null, null, 15, 7",
  "outputSpec": "Separate values within a level with spaces, and levels with \" / \". Example: 3 / 9 20 / 15 7",
  "constraints": [
    "0 ≤ number of nodes ≤ 15",
    "Values are integers or null",
    "A tree whose head (root) is null is not handled"
  ],
  "applicability": [
    "You want to process from the top level down (level order).",
    "You want to find the minimum depth or 'the first level that satisfies a condition'.",
    "You want to handle nodes at the same depth together."
  ],
  "counterexamples": [
    "When the problem is about root-to-leaf paths → DFS is more natural.",
    "When the tree is very wide and one level has too many nodes → watch queue memory (though DFS also depends on height).",
    "When you need a recursive order like preorder/inorder/postorder → use DFS, not level order."
  ],
  "insight": "In BFS, which dequeues in insertion order, depth d+1 nodes do not appear until all depth d nodes are out. If you fix 'the current queue length' as levelSize at the start of the loop, exactly that many dequeues form one level.",
  "pitfalls": [
    "If you use q.length as-is while it changes inside the loop, child nodes you just added get mixed into the same level.",
    "Do not enqueue null children. If you do, you will output nodes that do not exist.",
    "If you do not record level boundaries, you get a flat list and cannot tell where levels change."
  ],
  "tags": [
    "Tree",
    "BFS",
    "Level order",
    "Queue",
    "Binary tree"
  ],
  "presets": [
    "Basic",
    "Complete binary tree",
    "1 node"
  ],
  "cases": [
    "Basic",
    "Complete binary tree",
    "1 node",
    "Left-skewed"
  ],
  "complexityNote": "Each node enters the queue once, and the queue holds at most one level at a time.",
  "bruteForceName": "Scan the whole tree for each depth and collect",
  "bruteForce": "Collecting nodes at depth d by scanning from the root each time visits the same nodes many times. BFS determines the level order in a single pass.",
  "steps": {
    "根 3 をキューに入れて BFS を始める。": "Put root 3 into the queue and start BFS.",
    "現在のキューには 1 個ある。同じ階層としてまとめて処理する。": "The current queue has 1 node. Process it as one level.",
    "キューから 3 を取り出してこの階層の出力に追加する。": "Dequeue 3 and add it to this level's output.",
    "3 の左の子 9 をキューに追加する。": "Enqueue the left child of 3, which is 9.",
    "3 の右の子 20 をキューに追加する。": "Enqueue the right child of 3, which is 20.",
    "この階層が終わった。出力に「3」を追加する。": "This level is finished. Add \"3\" to the output.",
    "現在のキューには 2 個ある。同じ階層としてまとめて処理する。": "The current queue has 2 nodes. Process them as one level.",
    "キューから 9 を取り出してこの階層の出力に追加する。": "Dequeue 9 and add it to this level's output.",
    "キューから 20 を取り出してこの階層の出力に追加する。": "Dequeue 20 and add it to this level's output.",
    "20 の左の子 15 をキューに追加する。": "Enqueue the left child of 20, which is 15.",
    "20 の右の子 7 をキューに追加する。": "Enqueue the right child of 20, which is 7.",
    "この階層が終わった。出力に「9 20」を追加する。": "This level is finished. Add \"9 20\" to the output.",
    "キューから 15 を取り出してこの階層の出力に追加する。": "Dequeue 15 and add it to this level's output.",
    "キューから 7 を取り出してこの階層の出力に追加する。": "Dequeue 7 and add it to this level's output.",
    "この階層が終わった。出力に「15 7」を追加する。": "This level is finished. Add \"15 7\" to the output.",
    "キューが空になった。レベル順の結果は「3 / 9 20 / 15 7」。": "The queue is empty. The level-order result is \"3 / 9 20 / 15 7\".",
    "根 1 をキューに入れて BFS を始める。": "Put root 1 into the queue and start BFS.",
    "キューから 1 を取り出してこの階層の出力に追加する。": "Dequeue 1 and add it to this level's output.",
    "1 の左の子 2 をキューに追加する。": "Enqueue the left child of 1, which is 2.",
    "1 の右の子 3 をキューに追加する。": "Enqueue the right child of 1, which is 3.",
    "この階層が終わった。出力に「1」を追加する。": "This level is finished. Add \"1\" to the output.",
    "キューから 2 を取り出してこの階層の出力に追加する。": "Dequeue 2 and add it to this level's output.",
    "2 の左の子 4 をキューに追加する。": "Enqueue the left child of 2, which is 4.",
    "2 の右の子 5 をキューに追加する。": "Enqueue the right child of 2, which is 5.",
    "3 の左の子 6 をキューに追加する。": "Enqueue the left child of 3, which is 6.",
    "3 の右の子 7 をキューに追加する。": "Enqueue the right child of 3, which is 7.",
    "この階層が終わった。出力に「2 3」を追加する。": "This level is finished. Add \"2 3\" to the output.",
    "現在のキューには 4 個ある。同じ階層としてまとめて処理する。": "The current queue has 4 nodes. Process them as one level.",
    "キューから 4 を取り出してこの階層の出力に追加する。": "Dequeue 4 and add it to this level's output.",
    "キューから 5 を取り出してこの階層の出力に追加する。": "Dequeue 5 and add it to this level's output.",
    "キューから 6 を取り出してこの階層の出力に追加する。": "Dequeue 6 and add it to this level's output.",
    "この階層が終わった。出力に「4 5 6 7」を追加する。": "This level is finished. Add \"4 5 6 7\" to the output.",
    "キューが空になった。レベル順の結果は「1 / 2 3 / 4 5 6 7」。": "The queue is empty. The level-order result is \"1 / 2 3 / 4 5 6 7\".",
    "根 42 をキューに入れて BFS を始める。": "Put root 42 into the queue and start BFS.",
    "キューから 42 を取り出してこの階層の出力に追加する。": "Dequeue 42 and add it to this level's output.",
    "この階層が終わった。出力に「42」を追加する。": "This level is finished. Add \"42\" to the output.",
    "キューが空になった。レベル順の結果は「42」。": "The queue is empty. The level-order result is \"42\".",
    "2 の左の子 3 をキューに追加する。": "Enqueue the left child of 2, which is 3.",
    "この階層が終わった。出力に「2」を追加する。": "This level is finished. Add \"2\" to the output.",
    "キューが空になった。レベル順の結果は「1 / 2 / 3」。": "The queue is empty. The level-order result is \"1 / 2 / 3\"."
  },
  "details": {}
}
