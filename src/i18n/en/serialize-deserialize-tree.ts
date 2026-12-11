import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the serialize and deserialize binary tree lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Serialize and Deserialize Binary Tree",
  "summary": "Turn a binary tree into a single string (preorder; null is #) and reconstruct the same tree from that string alone.",
  "pattern": "Preorder serialization and recursive reconstruction",
  "problem": "A binary tree is given as a level-order array. Serialize the tree into a preorder string, then reconstruct the tree from that string. Finally, output the restored tree as a level-order array.\n\nEmpty nodes are written as null, and # is used in serialization.",
  "inputSpec": "Enter a level-order array in one line. Empty is null. Example: 1,2,3,null,null,4,5",
  "outputSpec": "Return the level-order array of the restored tree as space-separated values. Empty is 'null'. Example: '1 2 3 null null 4 5'",
  "constraints": [
    "Number of nodes is 0–15",
    "Values are integers or null",
    "Both serialization and reconstruction are written recursively"
  ],
  "applicability": [
    "You want to save a tree to a file or network and restore it completely later.",
    "With a preorder sequence and #, the tree shape is uniquely determined.",
    "You can build it while advancing the “read position” via return values of recursive calls."
  ],
  "counterexamples": [
    "Inorder only, or level order only, may not uniquely determine the tree shape.",
    "If values may repeat, a string without # alone may not be enough to restore the shape."
  ],
  "insight": "Writing in preorder as “self → left → right” and representing empties as # means you can build the tree uniquely by reading from the start of the string in order. Each recursive call “consumes one node (or #) and passes the remaining position to the next”, so by the time the left reconstruction finishes the read position is the start of the right.",
  "pitfalls": [
    "Vague separators mix digit characters of values with #.",
    "In reconstruction, not sharing the “read position” causes the same token to be used twice for left and right.",
    "Dropping too many nulls from output loses shape information."
  ],
  "tags": [
    "Tree",
    "DFS",
    "Preorder",
    "Serialization",
    "Reconstruction"
  ],
  "presets": [
    "Children on both sides",
    "Only one side",
    "1 node"
  ],
  "cases": [
    "Tree with children on both sides",
    "Tree with only one side",
    "1 node",
    "2 nodes"
  ],
  "complexityNote": "n is the number of nodes, h is the height. The string has 2n+1 tokens.",
  "bruteForceName": "Save the level-order array as is",
  "bruteForce": "Saving the level-order array as is makes reconstruction easy, but dropping trailing nulls makes the shape unknown. Preorder + # gives a deterministic length and a simple reconstruction recursion.",
  "steps": {
    "レベル順配列を読み取る。ノード数は 5。": "Read the level-order array. The number of nodes is 5.",
    "根から前順（自分 → 左 → 右）にたどり、値か # を並べる。": "Traverse from the root in preorder (self → left → right) and list values or #.",
    "ノード 1 を前順の先頭に出力する。": "Output node 1 at the head of the preorder output.",
    "ノード 2 を前順の先頭に出力する。": "Output node 2 at the head of the preorder output.",
    "位置 3 は空。'#' を出力する。": "Position 3 is empty. Output '#'.",
    "位置 4 は空。'#' を出力する。": "Position 4 is empty. Output '#'.",
    "ノード 3 を前順の先頭に出力する。": "Output node 3 at the head of the preorder output.",
    "ノード 4 を前順の先頭に出力する。": "Output node 4 at the head of the preorder output.",
    "位置 11 は空。'#' を出力する。": "Position 11 is empty. Output '#'.",
    "位置 12 は空。'#' を出力する。": "Position 12 is empty. Output '#'.",
    "ノード 5 を前順の先頭に出力する。": "Output node 5 at the head of the preorder output.",
    "位置 13 は空。'#' を出力する。": "Position 13 is empty. Output '#'.",
    "位置 14 は空。'#' を出力する。": "Position 14 is empty. Output '#'.",
    "直列化の結果は \"1,2,#,#,3,4,#,#,5,#,#\"。この文字列だけで木の形が決まる。": "The serialization result is \"1,2,#,#,3,4,#,#,5,#,#\". This string alone determines the tree shape.",
    "トークン列を先頭から再帰的に読み、# なら null、値ならノードを作って左右を再構築する。": "Read the token sequence from the head recursively: if # then null, if a value then create a node and reconstruct left and right.",
    "位置 0 の \"1\" でノードを作り、左の子を再構築する。": "Create a node from \"1\" at position 0 and reconstruct the left child.",
    "位置 1 の \"2\" でノードを作り、左の子を再構築する。": "Create a node from \"2\" at position 1 and reconstruct the left child.",
    "位置 2 の '#' は空ノード。null を返して戻る。": "'#' at position 2 is an empty node. Return null and go back.",
    "ノード 2 の左部分木が \"#\" で確定。右の子を再構築する。": "The left subtree of node 2 is determined as \"#\". Reconstruct the right child.",
    "位置 3 の '#' は空ノード。null を返して戻る。": "'#' at position 3 is an empty node. Return null and go back.",
    "ノード 2 の右部分木が \"#\" で確定。このノードを返す。": "The right subtree of node 2 is determined as \"#\". Return this node.",
    "ノード 1 の左部分木が \"2\" で確定。右の子を再構築する。": "The left subtree of node 1 is determined as \"2\". Reconstruct the right child.",
    "位置 4 の \"3\" でノードを作り、左の子を再構築する。": "Create a node from \"3\" at position 4 and reconstruct the left child.",
    "位置 5 の \"4\" でノードを作り、左の子を再構築する。": "Create a node from \"4\" at position 5 and reconstruct the left child.",
    "位置 6 の '#' は空ノード。null を返して戻る。": "'#' at position 6 is an empty node. Return null and go back.",
    "ノード 4 の左部分木が \"#\" で確定。右の子を再構築する。": "The left subtree of node 4 is determined as \"#\". Reconstruct the right child.",
    "位置 7 の '#' は空ノード。null を返して戻る。": "'#' at position 7 is an empty node. Return null and go back.",
    "ノード 4 の右部分木が \"#\" で確定。このノードを返す。": "The right subtree of node 4 is determined as \"#\". Return this node.",
    "ノード 3 の左部分木が \"4\" で確定。右の子を再構築する。": "The left subtree of node 3 is determined as \"4\". Reconstruct the right child.",
    "位置 8 の \"5\" でノードを作り、左の子を再構築する。": "Create a node from \"5\" at position 8 and reconstruct the left child.",
    "位置 9 の '#' は空ノード。null を返して戻る。": "'#' at position 9 is an empty node. Return null and go back.",
    "ノード 5 の左部分木が \"#\" で確定。右の子を再構築する。": "The left subtree of node 5 is determined as \"#\". Reconstruct the right child.",
    "位置 10 の '#' は空ノード。null を返して戻る。": "'#' at position 10 is an empty node. Return null and go back.",
    "ノード 5 の右部分木が \"#\" で確定。このノードを返す。": "The right subtree of node 5 is determined as \"#\". Return this node.",
    "ノード 3 の右部分木が \"5\" で確定。このノードを返す。": "The right subtree of node 3 is determined as \"5\". Return this node.",
    "ノード 1 の右部分木が \"3\" で確定。このノードを返す。": "The right subtree of node 1 is determined as \"3\". Return this node.",
    "全トークンを読み終えた。位置 11 / 11。再構築した木をレベル順で確認する。": "Finished reading all tokens. Position 11 / 11. Verify the reconstructed tree in level order.",
    "再構築した木のレベル順は \"1 2 3 null null 4 5\"。元の入力と同じ並びになっている。": "The level order of the reconstructed tree is \"1 2 3 null null 4 5\". It matches the original input order.",
    "レベル順配列を読み取る。ノード数は 2。": "Read the level-order array. The number of nodes is 2.",
    "位置 1 は空。'#' を出力する。": "Position 1 is empty. Output '#'.",
    "位置 5 は空。'#' を出力する。": "Position 5 is empty. Output '#'.",
    "位置 6 は空。'#' を出力する。": "Position 6 is empty. Output '#'.",
    "直列化の結果は \"1,#,2,#,#\"。この文字列だけで木の形が決まる。": "The serialization result is \"1,#,2,#,#\". This string alone determines the tree shape.",
    "位置 1 の '#' は空ノード。null を返して戻る。": "'#' at position 1 is an empty node. Return null and go back.",
    "ノード 1 の左部分木が \"#\" で確定。右の子を再構築する。": "The left subtree of node 1 is determined as \"#\". Reconstruct the right child.",
    "位置 2 の \"2\" でノードを作り、左の子を再構築する。": "Create a node from \"2\" at position 2 and reconstruct the left child.",
    "位置 4 の '#' は空ノード。null を返して戻る。": "'#' at position 4 is an empty node. Return null and go back.",
    "ノード 1 の右部分木が \"2\" で確定。このノードを返す。": "The right subtree of node 1 is determined as \"2\". Return this node.",
    "全トークンを読み終えた。位置 5 / 5。再構築した木をレベル順で確認する。": "Finished reading all tokens. Position 5 / 5. Verify the reconstructed tree in level order.",
    "再構築した木のレベル順は \"1 null 2\"。元の入力と同じ並びになっている。": "The level order of the reconstructed tree is \"1 null 2\". It matches the original input order.",
    "レベル順配列を読み取る。ノード数は 1。": "Read the level-order array. The number of nodes is 1.",
    "位置 2 は空。'#' を出力する。": "Position 2 is empty. Output '#'.",
    "直列化の結果は \"5,#,#\"。この文字列だけで木の形が決まる。": "The serialization result is \"5,#,#\". This string alone determines the tree shape.",
    "位置 0 の \"5\" でノードを作り、左の子を再構築する。": "Create a node from \"5\" at position 0 and reconstruct the left child.",
    "全トークンを読み終えた。位置 3 / 3。再構築した木をレベル順で確認する。": "Finished reading all tokens. Position 3 / 3. Verify the reconstructed tree in level order.",
    "再構築した木のレベル順は \"5\"。元の入力と同じ並びになっている。": "The level order of the reconstructed tree is \"5\". It matches the original input order.",
    "直列化の結果は \"1,2,#,#,#\"。この文字列だけで木の形が決まる。": "The serialization result is \"1,2,#,#,#\". This string alone determines the tree shape.",
    "ノード 1 の右部分木が \"#\" で確定。このノードを返す。": "The right subtree of node 1 is determined as \"#\". Return this node.",
    "再構築した木のレベル順は \"1 2\"。元の入力と同じ並びになっている。": "The level order of the reconstructed tree is \"1 2\". It matches the original input order."
  },
  "details": {}
}
