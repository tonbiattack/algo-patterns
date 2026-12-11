import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Count Good Nodes in Binary Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Count Good Nodes in Binary Tree",
  "summary": "Carry the maximum value seen so far on the path from the root, and count the current node as good if its value is >= that maximum.",
  "pattern": "Maximum on path",
  "problem": "In a binary tree, a node X is called a good node if there is no node on the path from the root to X with a value greater than X.\n\nThe root node is always good. Return the number of good nodes in the binary tree.",
  "inputSpec": "Enter a level-order array. Use null for empty spots. Example: 3, 1, 4, 3, null, 1, 5",
  "outputSpec": "Return the number of good nodes as an integer. Example: 4",
  "constraints": [
    "Number of nodes is 1-15",
    "Values are integers",
    "The root is not null"
  ],
  "applicability": [
    "You want to decide based on a condition on the path from the root to each node (such as max/min).",
    "You can write a preorder DFS that passes information (the path maximum) from parent to child.",
    "It is enough to visit each node once."
  ],
  "counterexamples": [
    "If you need the maximum of the whole subtree rather than the path, the aggregation direction is reversed (child -> parent).",
    "If it is an arbitrary path rather than a path from the root, it is a different problem."
  ],
  "insight": "Whether node X is good is determined by \"max on the root->X path <= X\". So when descending with DFS, pass the path maximum maxSoFar; if X >= maxSoFar, count it as good, and pass max(maxSoFar, X) to the next step. The root is always good because it is its own path maximum.",
  "pitfalls": [
    "Using \"greater than the maximum\" incorrectly makes nodes with equal value bad (>= is correct).",
    "Forgetting to restore maxSoFar when returning from descendants is a source of confusion (passing it as an argument is safer).",
    "Forgetting to count the root / counting it twice."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Recursion",
    "Binary Tree"
  ],
  "presets": [
    "Basic",
    "All good",
    "Only root good"
  ],
  "cases": [
    "Basic",
    "All good",
    "Only root good"
  ],
  "complexityNote": "n is the number of nodes, h is the height. Visits each node once.",
  "bruteForceName": "Trace the path from the root for each node every time",
  "bruteForce": "You could follow parents for each node to check the maximum, but passing maxSoFar once in DFS is enough.",
  "steps": {
    "根 3 から DFS。経路上の最大値 maxSoFar を持ち運び、node.val >= maxSoFar なら good。": "DFS from root 3. Carry the path maximum maxSoFar; if node.val >= maxSoFar, it is good.",
    "ノード 3（maxSoFar=3）を訪問。3 >= 3 は 真 → good。": "Visit node 3 (maxSoFar=3). 3 >= 3 is true -> good.",
    "3 は good。カウントを 1 に増やす。": "3 is good. Increase the count to 1.",
    "子へ進む。次の maxSoFar は max(3, 3) = 3。": "Move to children. The next maxSoFar is max(3, 3) = 3.",
    "ノード 1（maxSoFar=3）を訪問。1 >= 3 は 偽 → bad。": "Visit node 1 (maxSoFar=3). 1 >= 3 is false -> bad.",
    "1 は good ではない（経路上に 3 がある）。カウントは 1 のまま。": "1 is not good (there is a 3 on the path). The count stays 1.",
    "子へ進む。次の maxSoFar は max(3, 1) = 3。": "Move to children. The next maxSoFar is max(3, 1) = 3.",
    "3 は good。カウントを 2 に増やす。": "3 is good. Increase the count to 2.",
    "ノード 4（maxSoFar=3）を訪問。4 >= 3 は 真 → good。": "Visit node 4 (maxSoFar=3). 4 >= 3 is true -> good.",
    "4 は good。カウントを 3 に増やす。": "4 is good. Increase the count to 3.",
    "子へ進む。次の maxSoFar は max(3, 4) = 4。": "Move to children. The next maxSoFar is max(3, 4) = 4.",
    "ノード 1（maxSoFar=4）を訪問。1 >= 4 は 偽 → bad。": "Visit node 1 (maxSoFar=4). 1 >= 4 is false -> bad.",
    "1 は good ではない（経路上に 4 がある）。カウントは 3 のまま。": "1 is not good (there is a 4 on the path). The count stays 3.",
    "ノード 5（maxSoFar=4）を訪問。5 >= 4 は 真 → good。": "Visit node 5 (maxSoFar=4). 5 >= 4 is true -> good.",
    "5 は good。カウントを 4 に増やす。": "5 is good. Increase the count to 4.",
    "走査完了。good ノードは 4 個。": "Scan complete. There are 4 good nodes.",
    "根 1 から DFS。経路上の最大値 maxSoFar を持ち運び、node.val >= maxSoFar なら good。": "DFS from root 1. Carry the path maximum maxSoFar; if node.val >= maxSoFar, it is good.",
    "ノード 1（maxSoFar=1）を訪問。1 >= 1 は 真 → good。": "Visit node 1 (maxSoFar=1). 1 >= 1 is true -> good.",
    "1 は good。カウントを 1 に増やす。": "1 is good. Increase the count to 1.",
    "子へ進む。次の maxSoFar は max(1, 1) = 1。": "Move to children. The next maxSoFar is max(1, 1) = 1.",
    "ノード 2（maxSoFar=1）を訪問。2 >= 1 は 真 → good。": "Visit node 2 (maxSoFar=1). 2 >= 1 is true -> good.",
    "2 は good。カウントを 2 に増やす。": "2 is good. Increase the count to 2.",
    "子へ進む。次の maxSoFar は max(1, 2) = 2。": "Move to children. The next maxSoFar is max(1, 2) = 2.",
    "ノード 4（maxSoFar=2）を訪問。4 >= 2 は 真 → good。": "Visit node 4 (maxSoFar=2). 4 >= 2 is true -> good.",
    "ノード 5（maxSoFar=2）を訪問。5 >= 2 は 真 → good。": "Visit node 5 (maxSoFar=2). 5 >= 2 is true -> good.",
    "ノード 3（maxSoFar=1）を訪問。3 >= 1 は 真 → good。": "Visit node 3 (maxSoFar=1). 3 >= 1 is true -> good.",
    "3 は good。カウントを 5 に増やす。": "3 is good. Increase the count to 5.",
    "走査完了。good ノードは 5 個。": "Scan complete. There are 5 good nodes.",
    "根 5 から DFS。経路上の最大値 maxSoFar を持ち運び、node.val >= maxSoFar なら good。": "DFS from root 5. Carry the path maximum maxSoFar; if node.val >= maxSoFar, it is good.",
    "ノード 5（maxSoFar=5）を訪問。5 >= 5 は 真 → good。": "Visit node 5 (maxSoFar=5). 5 >= 5 is true -> good.",
    "5 は good。カウントを 1 に増やす。": "5 is good. Increase the count to 1.",
    "子へ進む。次の maxSoFar は max(5, 5) = 5。": "Move to children. The next maxSoFar is max(5, 5) = 5.",
    "ノード 1（maxSoFar=5）を訪問。1 >= 5 は 偽 → bad。": "Visit node 1 (maxSoFar=5). 1 >= 5 is false -> bad.",
    "1 は good ではない（経路上に 5 がある）。カウントは 1 のまま。": "1 is not good (there is a 5 on the path). The count stays 1.",
    "子へ進む。次の maxSoFar は max(5, 1) = 5。": "Move to children. The next maxSoFar is max(5, 1) = 5.",
    "走査完了。good ノードは 1 個。": "Scan complete. There is 1 good node."
  },
  "details": {}
}
