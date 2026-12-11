import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the euler-tour lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Flatten a Subtree into an Interval with an Euler Tour",
  "summary": "By recording the entry time and exit time of a DFS, each subtree corresponds to a contiguous interval in an array.",
  "pattern": "Euler Tour — entry/exit times",
  "problem": "For each node in a tree, you want to handle \"the elements contained in that node's subtree\" quickly later.\n\nA binary tree is given as a level-order array. Return the Euler Tour (the preorder visit order) that lists node values in the order they were visited by DFS. If you also record each node's entry time in and exit time out, the subtree becomes the interval [in, out].",
  "inputSpec": "Enter a level-order array. Use null for empty spots. Example: 1, 2, 3, 4, 5, null, 6",
  "outputSpec": "Return the visit order of the Euler Tour separated by spaces. Example: 1 2 4 5 3 6",
  "constraints": [
    "0 ≤ number of nodes ≤ 15",
    "Values are integers or null",
    "The root is not null"
  ],
  "applicability": [
    "You want to convert subtree queries (sum, update) into interval queries on an array.",
    "You want to flatten the tree structure in DFS order.",
    "You want to use the property that node v's subtree becomes a contiguous interval."
  ],
  "counterexamples": [
    "For queries on a path (between u-v) rather than a subtree, a different decomposition such as HLD is needed.",
    "If the graph has cycles, the tree Euler Tour cannot be used as-is.",
    "If you only want the order and do not need the interval correspondence, an ordinary DFS is enough."
  ],
  "insight": "If you assign a number the moment you enter a node during DFS, every node in v's subtree is visited after v, and its visit finishes before returning from v. Therefore, from in[v] to out[v] is exactly the subtree's range.",
  "pitfalls": [
    "If you increment the timer in the wrong place, the in/out correspondence shifts.",
    "out is \"the time of leaving the subtree\" and matches the time of the last visited child.",
    "Do not assign times to null nodes."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Euler Tour",
    "Subtree"
  ],
  "presets": [
    "Basic",
    "Left-skewed",
    "1 node"
  ],
  "cases": [
    "Basic",
    "Left-skewed",
    "1 node",
    "Complete binary tree"
  ],
  "complexityNote": "Each node is visited once, and in/out are recorded.",
  "bruteForceName": "DFS the subtree on every query",
  "bruteForce": "Traversing the subtree every time becomes slow in proportion to the number of queries q. Preprocessing with an Euler Tour lets you treat it as an interval.",
  "steps": {
    "根から DFS を始める。ノードに入った時刻 in と出た時刻 out を記録する。": "Start DFS from the root. Record the entry time in and exit time out for each node.",
    "ノード 1 に入る。in[1] = 0 を記録して tour に追加する。": "Enter node 1. Record in[1] = 0 and add it to the tour.",
    "ノード 1 の左部分木へ進む。": "Move to the left subtree of node 1.",
    "ノード 2 に入る。in[2] = 1 を記録して tour に追加する。": "Enter node 2. Record in[2] = 1 and add it to the tour.",
    "ノード 2 の左部分木へ進む。": "Move to the left subtree of node 2.",
    "ノード 4 に入る。in[4] = 2 を記録して tour に追加する。": "Enter node 4. Record in[4] = 2 and add it to the tour.",
    "ノード 4 の左部分木へ進む。": "Move to the left subtree of node 4.",
    "index 7 は null。戻る。": "Index 7 is null. Return.",
    "ノード 4 の右部分木へ進む。": "Move to the right subtree of node 4.",
    "index 8 は null。戻る。": "Index 8 is null. Return.",
    "ノード 4 の部分木を出る。out[4] = 2 を記録する。": "Leave the subtree of node 4. Record out[4] = 2.",
    "ノード 2 の右部分木へ進む。": "Move to the right subtree of node 2.",
    "ノード 5 に入る。in[5] = 3 を記録して tour に追加する。": "Enter node 5. Record in[5] = 3 and add it to the tour.",
    "ノード 5 の左部分木へ進む。": "Move to the left subtree of node 5.",
    "index 9 は null。戻る。": "Index 9 is null. Return.",
    "ノード 5 の右部分木へ進む。": "Move to the right subtree of node 5.",
    "index 10 は null。戻る。": "Index 10 is null. Return.",
    "ノード 5 の部分木を出る。out[5] = 3 を記録する。": "Leave the subtree of node 5. Record out[5] = 3.",
    "ノード 2 の部分木を出る。out[2] = 3 を記録する。": "Leave the subtree of node 2. Record out[2] = 3.",
    "ノード 1 の右部分木へ進む。": "Move to the right subtree of node 1.",
    "ノード 3 に入る。in[3] = 4 を記録して tour に追加する。": "Enter node 3. Record in[3] = 4 and add it to the tour.",
    "ノード 3 の左部分木へ進む。": "Move to the left subtree of node 3.",
    "index 5 は null。戻る。": "Index 5 is null. Return.",
    "ノード 3 の右部分木へ進む。": "Move to the right subtree of node 3.",
    "ノード 6 に入る。in[6] = 5 を記録して tour に追加する。": "Enter node 6. Record in[6] = 5 and add it to the tour.",
    "ノード 6 の左部分木へ進む。": "Move to the left subtree of node 6.",
    "index 13 は null。戻る。": "Index 13 is null. Return.",
    "ノード 6 の右部分木へ進む。": "Move to the right subtree of node 6.",
    "index 14 は null。戻る。": "Index 14 is null. Return.",
    "ノード 6 の部分木を出る。out[6] = 5 を記録する。": "Leave the subtree of node 6. Record out[6] = 5.",
    "ノード 3 の部分木を出る。out[3] = 5 を記録する。": "Leave the subtree of node 3. Record out[3] = 5.",
    "ノード 1 の部分木を出る。out[1] = 5 を記録する。": "Leave the subtree of node 1. Record out[1] = 5.",
    "Euler Tour が完成した。訪問順は「1 2 4 5 3 6」。各ノードの in/out が部分木区間になる。": "The Euler Tour is complete. The visit order is \"1 2 4 5 3 6\". Each node's in/out becomes a subtree interval.",
    "ノード 3 に入る。in[3] = 2 を記録して tour に追加する。": "Enter node 3. Record in[3] = 2 and add it to the tour.",
    "ノード 3 の部分木を出る。out[3] = 2 を記録する。": "Leave the subtree of node 3. Record out[3] = 2.",
    "index 4 は null。戻る。": "Index 4 is null. Return.",
    "ノード 2 の部分木を出る。out[2] = 2 を記録する。": "Leave the subtree of node 2. Record out[2] = 2.",
    "index 2 は null。戻る。": "Index 2 is null. Return.",
    "ノード 1 の部分木を出る。out[1] = 2 を記録する。": "Leave the subtree of node 1. Record out[1] = 2.",
    "Euler Tour が完成した。訪問順は「1 2 3」。各ノードの in/out が部分木区間になる。": "The Euler Tour is complete. The visit order is \"1 2 3\". Each node's in/out becomes a subtree interval.",
    "ノード 42 に入る。in[42] = 0 を記録して tour に追加する。": "Enter node 42. Record in[42] = 0 and add it to the tour.",
    "ノード 42 の左部分木へ進む。": "Move to the left subtree of node 42.",
    "index 1 は null。戻る。": "Index 1 is null. Return.",
    "ノード 42 の右部分木へ進む。": "Move to the right subtree of node 42.",
    "ノード 42 の部分木を出る。out[42] = 0 を記録する。": "Leave the subtree of node 42. Record out[42] = 0.",
    "Euler Tour が完成した。訪問順は「42」。各ノードの in/out が部分木区間になる。": "The Euler Tour is complete. The visit order is \"42\". Each node's in/out becomes a subtree interval.",
    "index 11 は null。戻る。": "Index 11 is null. Return.",
    "index 12 は null。戻る。": "Index 12 is null. Return.",
    "ノード 7 に入る。in[7] = 6 を記録して tour に追加する。": "Enter node 7. Record in[7] = 6 and add it to the tour.",
    "ノード 7 の左部分木へ進む。": "Move to the left subtree of node 7.",
    "ノード 7 の右部分木へ進む。": "Move to the right subtree of node 7.",
    "ノード 7 の部分木を出る。out[7] = 6 を記録する。": "Leave the subtree of node 7. Record out[7] = 6.",
    "ノード 3 の部分木を出る。out[3] = 6 を記録する。": "Leave the subtree of node 3. Record out[3] = 6.",
    "ノード 1 の部分木を出る。out[1] = 6 を記録する。": "Leave the subtree of node 1. Record out[1] = 6.",
    "Euler Tour が完成した。訪問順は「1 2 4 5 3 6 7」。各ノードの in/out が部分木区間になる。": "The Euler Tour is complete. The visit order is \"1 2 4 5 3 6 7\". Each node's in/out becomes a subtree interval."
  },
  "details": {}
}
