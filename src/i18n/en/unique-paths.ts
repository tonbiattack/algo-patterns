import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Unique Paths lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Number of Paths in a Grid",
  "summary": "In a grid where you can only move right or down, the number of paths to each cell is the number coming from above + the number coming from the left.",
  "pattern": "2D DP — coming from above and left",
  "problem": "Given an m-by-n grid, find how many paths go from the top-left to the bottom-right by moving only right or down (you cannot pass through the same cell twice).",
  "inputSpec": "m, n (comma-separated. Example: 3, 7)",
  "outputSpec": "Number of paths (integer)",
  "constraints": [
    "1 ≤ m, n ≤ 6 (for visualization)",
    "Moves only right or down"
  ],
  "applicability": [
    "Counting paths on a grid with restricted movement directions",
    "The immediately previous cells for a cell are few (above and left)",
    "Basic form of DP that fills a 2D table"
  ],
  "counterexamples": [
    "If there are obstacle cells, you must set those cells to 0 (a different problem)",
    "If you can move in 4 directions / go back, simple DP is not enough",
    "If the number of paths is very large, consider overflow or mod"
  ],
  "insight": "The topmost row and leftmost column are single paths, so 1 way. For an inner cell (i,j), you can only come from above (i-1,j) or from the left (i,j-1), so the number of paths is their sum.",
  "pitfalls": [
    "Forgetting to initialize the topmost row / leftmost column to 1 leaves the inner cells at 0",
    "Do not mix up row and column indices (m rows, n columns)",
    "When it is 1x1, the answer is 1"
  ],
  "tags": [
    "Dynamic Programming",
    "Grid",
    "Combinatorics",
    "2D DP"
  ],
  "presets": [
    "Basic",
    "1 row",
    "Square"
  ],
  "cases": [
    "Basic",
    "1 row",
    "Square",
    "1x1"
  ],
  "complexityNote": "You can keep only one row to get O(n), but the diagram shows the whole table.",
  "bruteForceName": "Enumerate all paths with DFS",
  "bruteForce": "Exploring every right/down choice causes a combinatorial explosion.",
  "steps": {
    "最上行と最左列は一本道なので 1 で埋める": "The topmost row and leftmost column are single paths, so fill them with 1.",
    "dp[1][1] = 上 1 + 左 1 = 2": "dp[1][1] = above 1 + left 1 = 2",
    "dp[1][2] = 上 1 + 左 2 = 3": "dp[1][2] = above 1 + left 2 = 3",
    "dp[1][3] = 上 1 + 左 3 = 4": "dp[1][3] = above 1 + left 3 = 4",
    "dp[1][4] = 上 1 + 左 4 = 5": "dp[1][4] = above 1 + left 4 = 5",
    "dp[1][5] = 上 1 + 左 5 = 6": "dp[1][5] = above 1 + left 5 = 6",
    "dp[1][6] = 上 1 + 左 6 = 7": "dp[1][6] = above 1 + left 6 = 7",
    "dp[2][1] = 上 2 + 左 1 = 3": "dp[2][1] = above 2 + left 1 = 3",
    "dp[2][2] = 上 3 + 左 3 = 6": "dp[2][2] = above 3 + left 3 = 6",
    "dp[2][3] = 上 4 + 左 6 = 10": "dp[2][3] = above 4 + left 6 = 10",
    "dp[2][4] = 上 5 + 左 10 = 15": "dp[2][4] = above 5 + left 10 = 15",
    "dp[2][5] = 上 6 + 左 15 = 21": "dp[2][5] = above 6 + left 15 = 21",
    "dp[2][6] = 上 7 + 左 21 = 28": "dp[2][6] = above 7 + left 21 = 28",
    "右下 dp[2][6] = 28 が答え": "The bottom-right dp[2][6] = 28 is the answer.",
    "右下 dp[0][4] = 1 が答え": "The bottom-right dp[0][4] = 1 is the answer.",
    "右下 dp[2][2] = 6 が答え": "The bottom-right dp[2][2] = 6 is the answer.",
    "右下 dp[0][0] = 1 が答え": "The bottom-right dp[0][0] = 1 is the answer."
  },
  "details": {}
}
