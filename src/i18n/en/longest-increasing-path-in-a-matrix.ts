import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Longest Increasing Path in a Matrix lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Longest Increasing Path in a Matrix",
  "summary": "Move up/down/left/right on a matrix to find the longest path with strictly increasing values. By fixing dp from smaller-valued cells, results from smaller adjacent cells can be reused.",
  "pattern": "DP (ascending-value processing / DFS + memoization)",
  "problem": "Given an integer matrix matrix. When you can move to an adjacent cell up/down/left/right, return the length of the longest path whose values strictly increase. The path length is the number of cells visited.\n\nInput is an m-row matrix (each row is space- or comma-separated).",
  "inputSpec": "An m-row integer matrix. Example:\n9 9 4\n6 6 8\n2 1 1",
  "outputSpec": "The length of the longest increasing path (integer).",
  "constraints": [
    "1 <= m, n <= 4 (for visualization)",
    "0 <= value <= 50"
  ],
  "applicability": [
    "When transitions are limited to \"larger neighbors\" only, so it can be processed like a DAG.",
    "When you want to memoize and reuse the answer from each cell."
  ],
  "counterexamples": [
    "If moving to the same value is also allowed, cycles can occur and this simple DP order breaks.",
    "For a general graph with arbitrary edges instead of 4 directions, different processing such as SCC is needed."
  ],
  "insight": "Because values strictly increase, you can never go back from a larger cell to a smaller one. If you process in ascending order of values, then when computing a cell, the dp of its \"smaller neighbors\" is already settled. dp[r][c] = 1 + max(dp[smaller neighbor]).",
  "pitfalls": [
    "\"Same value\" is not an increase, so you must not transition to it (strictly >).",
    "When implementing with DFS + memoization, do not confuse the \"visiting\" flag with the settled memo.",
    "The answer for a 1x1 matrix is 1."
  ],
  "tags": [
    "Dynamic Programming",
    "Graph",
    "DFS",
    "Memoization"
  ],
  "presets": [
    "Basic",
    "Straight line",
    "With equal values"
  ],
  "cases": [
    "Basic",
    "Straight line",
    "With equal values",
    "Single cell"
  ],
  "complexityNote": "The sort part is log, and for each cell we only check 4 adjacent directions.",
  "bruteForceName": "Full DFS search from each cell (no memoization)",
  "bruteForce": "Recomputing the longest path from the same cell many times explodes. Memoization reduces it to once per cell.",
  "steps": {
    "dp[r][c] を「(r,c) から始める最長増加路の長さ」とする。初期値は 1（自分自身）。": "Let dp[r][c] be \"the length of the longest increasing path starting at (r,c)\". The initial value is 1 (the cell itself).",
    "各マスは最低でも自分自身だけの経路があるので、すべて 1 から始める。": "Each cell has at least a path consisting of only itself, so everything starts at 1.",
    "値の小さいマスから処理する。小さい隣接マスの dp はすでに確定している。": "Process cells in ascending order of value. The dp of smaller adjacent cells is already settled.",
    "4方向（上下左右）を見て、自分より小さい隣の dp+1 で最長を更新する。": "Look in 4 directions (up/down/left/right) and update the longest with dp+1 of smaller neighbors.",
    "(2,1) 値1: より小さい隣がない。dp=1。": "(2,1) value 1: no smaller neighbor. dp=1.",
    "(2,2) 値1: より小さい隣がない。dp=1。": "(2,2) value 1: no smaller neighbor. dp=1.",
    "(2,0) 値2: 小さい隣 (2,1) から伸ばせる。dp=2。": "(2,0) value 2: can extend from the smaller neighbor (2,1). dp=2.",
    "(0,2) 値4: より小さい隣がない。dp=1。": "(0,2) value 4: no smaller neighbor. dp=1.",
    "(1,0) 値6: 小さい隣 (2,0) から伸ばせる。dp=3。": "(1,0) value 6: can extend from the smaller neighbor (2,0). dp=3.",
    "(1,1) 値6: 小さい隣 (2,1) から伸ばせる。dp=2。": "(1,1) value 6: can extend from the smaller neighbor (2,1). dp=2.",
    "(1,2) 値8: 小さい隣 (1,1) から伸ばせる。dp=3。": "(1,2) value 8: can extend from the smaller neighbor (1,1). dp=3.",
    "(0,0) 値9: 小さい隣 (1,0) から伸ばせる。dp=4。": "(0,0) value 9: can extend from the smaller neighbor (1,0). dp=4.",
    "(0,1) 値9: 小さい隣 (1,1) から伸ばせる。dp=3。": "(0,1) value 9: can extend from the smaller neighbor (1,1). dp=3.",
    "全マスの dp が確定した。ans が全体の最大値になっている。": "dp is settled for all cells. ans is now the overall maximum.",
    "答えは最長増加路の長さ 4。": "The answer is the longest increasing path length 4.",
    "(0,0) 値1: より小さい隣がない。dp=1。": "(0,0) value 1: no smaller neighbor. dp=1.",
    "(0,1) 値2: 小さい隣 (0,0) から伸ばせる。dp=2。": "(0,1) value 2: can extend from the smaller neighbor (0,0). dp=2.",
    "(0,2) 値3: 小さい隣 (0,1) から伸ばせる。dp=3。": "(0,2) value 3: can extend from the smaller neighbor (0,1). dp=3.",
    "(0,3) 値4: 小さい隣 (0,2) から伸ばせる。dp=4。": "(0,3) value 4: can extend from the smaller neighbor (0,2). dp=4.",
    "(0,1) 値1: より小さい隣がない。dp=1。": "(0,1) value 1: no smaller neighbor. dp=1.",
    "(1,0) 値1: より小さい隣がない。dp=1。": "(1,0) value 1: no smaller neighbor. dp=1.",
    "(1,1) 値1: より小さい隣がない。dp=1。": "(1,1) value 1: no smaller neighbor. dp=1.",
    "答えは最長増加路の長さ 1。": "The answer is the longest increasing path length 1.",
    "(0,0) 値7: より小さい隣がない。dp=1。": "(0,0) value 7: no smaller neighbor. dp=1."
  },
  "details": {}
}
