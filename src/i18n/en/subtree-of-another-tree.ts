import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Subtree of Another Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Subtree of Another Tree",
  "summary": "For each node in root as a starting point, check whether it is the same tree as subRoot (Same Tree); if it matches anywhere, it is a subtree.",
  "pattern": "Subtree match check",
  "problem": "You are given two binary trees, root and subRoot. Return true if there is a subtree in root that has the same structure and the same values as subRoot.\n\nThe input has two lines: the first line is the level-order array of root, and the second line is the level-order array of subRoot.",
  "inputSpec": "Input in two lines. Line 1: level-order array of root. Line 2: level-order array of subRoot. Use null for empty spots. Example:\n3, 4, 5, 1, 2\n4, 1, 2",
  "outputSpec": "Return 'true' if it is a subtree, otherwise 'false'.",
  "constraints": [
    "Each tree has 0 to 15 nodes",
    "Values are integers"
  ],
  "applicability": [
    "You want to determine whether a smaller tree is contained whole inside a larger tree.",
    "You can reuse Same Tree checking as a building block.",
    "The size allows trying each node in root as a candidate starting point."
  ],
  "counterexamples": [
    "This is not a problem where matching only a sequence of consecutive values is enough (the structure must also match).",
    "If the trees are very large, hashing (Merkle-style) or serialization is more effective than the naive O(n*m)."
  ],
  "insight": "A subtree match can be decomposed into: \"when viewed from some node as the root, is it the Same Tree as subRoot?\" So traverse root with DFS and call Same Tree check at each node. If a match is found, you can stop early.",
  "pitfalls": [
    "Returning true just because you found a node with the same value misses cases where the structure below differs.",
    "Do not confuse a match that starts in the middle of root (a subtree) with a mere occurrence of a value.",
    "Handle the case of an empty subRoot according to the problem definition (in many definitions it is true)."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Recursion",
    "Binary Tree"
  ],
  "presets": [
    "Subtree exists",
    "Same until the middle",
    "No match"
  ],
  "cases": [
    "Subtree exists",
    "Same until the middle",
    "No match"
  ],
  "complexityNote": "n is the number of nodes in root, m is the number of nodes in subRoot. Try Same Tree at each starting point.",
  "bruteForceName": "Serialize the tree from every node and compare strings",
  "bruteForce": "You could serialize the subtree from each starting point and compare strings, but Same Tree recursion prunes earlier on mismatches.",
  "steps": {
    "subRoot（3 要素） が root のどこかに一致するか探す。各ノードを起点に sameTree 判定を試す。": "Look for where subRoot (3 elements) matches somewhere in root. Try a sameTree check from each node as the starting point.",
    "root のノード 3 (index 0) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 3 (index 0) of root.",
    "ノード 3 を起点には一致しなかった。子へ進む。": "No match starting from node 3. Move to its children.",
    "root のノード 4 (index 1) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 4 (index 1) of root.",
    "ノード 4 を根として subRoot と完全一致した。": "It matched subRoot exactly with node 4 as the root.",
    "subRoot は root の中に見つかった（起点 index 1）。": "subRoot was found inside root (starting point index 1).",
    "ノード 4 を起点には一致しなかった。子へ進む。": "No match starting from node 4. Move to its children.",
    "root のノード 1 (index 3) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 1 (index 3) of root.",
    "ノード 1 を起点には一致しなかった。子へ進む。": "No match starting from node 1. Move to its children.",
    "root のノード 2 (index 4) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 2 (index 4) of root.",
    "ノード 2 を起点には一致しなかった。子へ進む。": "No match starting from node 2. Move to its children.",
    "root のノード 0 (index 9) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 0 (index 9) of root.",
    "ノード 0 を起点には一致しなかった。子へ進む。": "No match starting from node 0. Move to its children.",
    "root のノード 5 (index 2) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 5 (index 2) of root.",
    "ノード 5 を起点には一致しなかった。子へ進む。": "No match starting from node 5. Move to its children.",
    "root のどの位置でも subRoot と一致しなかった。": "subRoot did not match at any position in root.",
    "subRoot（2 要素） が root のどこかに一致するか探す。各ノードを起点に sameTree 判定を試す。": "Look for where subRoot (2 elements) matches somewhere in root. Try a sameTree check from each node as the starting point.",
    "root のノード 1 (index 0) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 1 (index 0) of root.",
    "root のノード 2 (index 1) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 2 (index 1) of root.",
    "root のノード 3 (index 2) を起点に subRoot と一致するか試す。": "Try matching subRoot starting from node 3 (index 2) of root."
  },
  "details": {}
}
