import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Minimum Path Sum lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Minimum Path Sum in a Grid",
  "summary": "When you can only move right or down, the minimum cost to each cell is \"the smaller accumulated cost from above or left + its own value\".",
  "pattern": "2D DP — choose the smaller of above or left",
  "problem": "You are given an m×n grid of non-negative integers. Moving only right or down from the top-left to the bottom-right, find the path whose sum of visited cells is minimum, and return that sum.",
  "inputSpec": "Grid (rows separated by /, columns by commas. Example: 1,3,1/1,5,1/4,2,1)",
  "outputSpec": "Minimum path sum (integer)",
  "constraints": [
    "1 ≤ m, n ≤ 5 (for visualization)",
    "0 ≤ grid[i][j] ≤ 99",
    "Moves are only right or down"
  ],
  "applicability": [
    "Minimum-cost path on a grid with restricted movement directions.",
    "The optimal answer for a cell is determined by the optimal answers of the two previous cells (above and left).",
    "A DP where locally minimum choices lead to the global optimum."
  ],
  "counterexamples": [
    "With 4-direction movement or negative edges, you need a graph shortest-path algorithm instead of this DP.",
    "If revisiting cells is allowed, the premise breaks.",
    "If you need to return the path itself, keep separate reconstruction information."
  ],
  "insight": "The top row can only accumulate to the right, and the leftmost column can only accumulate downward. For inner cells, just pick the smaller accumulated value from above or from the left.",
  "pitfalls": [
    "Forgetting to initialize the top row and leftmost column breaks the inner cells.",
    "Keep dp separate so you do not destroy the grid itself (you need to add its original values).",
    "For a 1x1 grid, the answer is the value of that single cell."
  ],
  "tags": [
    "Dynamic Programming",
    "Grid",
    "Shortest Path",
    "2D DP"
  ],
  "presets": [
    "Basic",
    "Single path",
    "2x2"
  ],
  "cases": [
    "Basic",
    "Single path",
    "2x2",
    "1x1"
  ],
  "complexityNote": "Can be reduced to O(n) with a rolling row, but the diagram shows the whole table.",
  "bruteForceName": "Enumerate all paths with DFS",
  "bruteForce": "Checking all right/down paths causes a combinatorial explosion.",
  "steps": {
    "開始点 dp[0][0] = grid[0][0] = 1": "Start point dp[0][0] = grid[0][0] = 1",
    "最上行: dp[0][1] = dp[0][0] + grid[0][1] = 4": "Top row: dp[0][1] = dp[0][0] + grid[0][1] = 4",
    "最上行: dp[0][2] = dp[0][1] + grid[0][2] = 5": "Top row: dp[0][2] = dp[0][1] + grid[0][2] = 5",
    "最左列: dp[1][0] = dp[0][0] + grid[1][0] = 2": "Leftmost column: dp[1][0] = dp[0][0] + grid[1][0] = 2",
    "最左列: dp[2][0] = dp[1][0] + grid[2][0] = 6": "Leftmost column: dp[2][0] = dp[1][0] + grid[2][0] = 6",
    "dp[1][1] = grid[1][1](5) + min(上 4, 左 2) = 7": "dp[1][1] = grid[1][1](5) + min(up 4, left 2) = 7",
    "dp[1][2] = grid[1][2](1) + min(上 5, 左 7) = 6": "dp[1][2] = grid[1][2](1) + min(up 5, left 7) = 6",
    "dp[2][1] = grid[2][1](2) + min(上 7, 左 6) = 8": "dp[2][1] = grid[2][1](2) + min(up 7, left 6) = 8",
    "dp[2][2] = grid[2][2](1) + min(上 6, 左 8) = 7": "dp[2][2] = grid[2][2](1) + min(up 6, left 8) = 7",
    "右下 dp[2][2] = 7 が答え": "Bottom-right dp[2][2] = 7 is the answer",
    "最上行: dp[0][1] = dp[0][0] + grid[0][1] = 3": "Top row: dp[0][1] = dp[0][0] + grid[0][1] = 3",
    "最上行: dp[0][2] = dp[0][1] + grid[0][2] = 6": "Top row: dp[0][2] = dp[0][1] + grid[0][2] = 6",
    "最上行: dp[0][3] = dp[0][2] + grid[0][3] = 10": "Top row: dp[0][3] = dp[0][2] + grid[0][3] = 10",
    "右下 dp[0][3] = 10 が答え": "Bottom-right dp[0][3] = 10 is the answer",
    "dp[1][1] = grid[1][1](1) + min(上 3, 左 2) = 3": "dp[1][1] = grid[1][1](1) + min(up 3, left 2) = 3",
    "右下 dp[1][1] = 3 が答え": "Bottom-right dp[1][1] = 3 is the answer",
    "開始点 dp[0][0] = grid[0][0] = 5": "Start point dp[0][0] = grid[0][0] = 5",
    "右下 dp[0][0] = 5 が答え": "Bottom-right dp[0][0] = 5 is the answer"
  },
  "details": {}
}
