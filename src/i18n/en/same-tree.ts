import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Same Tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Same Tree",
  "summary": "Traverse two binary trees at the same positions at the same time and recursively determine whether their structure and values all match.",
  "pattern": "Recursive comparison of structure and values",
  "problem": "Given two binary trees p and q, return true if they have the same structure and all corresponding node values are the same; otherwise return false.\n\nThe input is two lines: line 1 is the level-order array of tree A, line 2 is the level-order array of tree B.",
  "inputSpec": "Enter two lines. Line 1: level-order array of tree A. Line 2: level-order array of tree B. Use null for empty spots. Example:\n1, 2, 3\n1, 2, 3",
  "outputSpec": "Return 'true' if they are the same, or 'false' if they differ.",
  "constraints": [
    "Each tree has 0 to 15 nodes",
    "Values are integers or null"
  ],
  "applicability": [
    "You want to determine whether two trees are completely identical.",
    "You can write a recursion that compares corresponding positions at the same time.",
    "Both structure (presence/absence of null) and values are part of the condition."
  ],
  "counterexamples": [
    "If you want to check whether one tree is contained as a subtree, you need a subtree check, not Same Tree.",
    "If you only look at whether the sets of values are the same, you ignore structural differences."
  ],
  "insight": "When you look at two nodes at the same position at the same time, there are only three cases. If both are null, they match; if only one is null, they do not match; if both exist, their values must be equal and both the left and right subtrees must also match. Applying this local condition recursively from the root gives the overall equality check.",
  "pitfalls": [
    "Comparing only values and missing a structural difference where only one side has a child.",
    "If you do not check for null first, you will read the value of a node that does not exist.",
    "Traversing left and right separately so the corresponding positions get out of sync (always compare the same index at the same time)."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Recursion",
    "Binary Tree"
  ],
  "presets": [
    "Same",
    "Different value",
    "Different structure"
  ],
  "cases": [
    "Same",
    "Different value",
    "Different structure"
  ],
  "complexityNote": "n is the number of nodes in the smaller of the two trees, h is the height.",
  "bruteForceName": "Normalize to level-order arrays and compare as strings",
  "bruteForce": "You could convert both trees into arrays of the same format and compare them, but recursion can stop as soon as a mismatch is found.",
  "steps": {
    "根から同じ位置を同時に比べる。両方 null なら一致、片方だけ null か値が違えば不一致。": "Compare the same positions from the root at the same time. If both are null, they match; if only one is null or the values differ, they do not match.",
    "位置 0: A=1, B=1 を比較する。": "Compare position 0: A=1, B=1.",
    "位置 1: A=2, B=2 を比較する。": "Compare position 1: A=2, B=2.",
    "位置 3: 両方 null。ここは一致。": "Position 3: both null. This matches.",
    "位置 4: 両方 null。ここは一致。": "Position 4: both null. This matches.",
    "ノード 2: 左=true, 右=true。この位置は 一致。": "Node 2: left=true, right=true. This position matches.",
    "位置 2: A=3, B=3 を比較する。": "Compare position 2: A=3, B=3.",
    "位置 5: 両方 null。ここは一致。": "Position 5: both null. This matches.",
    "位置 6: 両方 null。ここは一致。": "Position 6: both null. This matches.",
    "ノード 3: 左=true, 右=true。この位置は 一致。": "Node 3: left=true, right=true. This position matches.",
    "ノード 1: 左=true, 右=true。この位置は 一致。": "Node 1: left=true, right=true. This position matches.",
    "判定完了。2 本の木は 同じ。": "Comparison complete. The two trees are the same.",
    "位置 1: A=2, B=1 を比較する。": "Compare position 1: A=2, B=1.",
    "値が違う（2 != 1）。不一致。": "The values differ (2 != 1). Mismatch.",
    "ノード 1: 左部分木が不一致だったので false を返す。": "Node 1: the left subtree did not match, so return false.",
    "判定完了。2 本の木は 同じではない。": "Comparison complete. The two trees are not the same.",
    "位置 1: 片方だけ null（A=2, B=null）。構造が違う。": "Position 1: only one is null (A=2, B=null). The structure differs."
  },
  "details": {}
}
