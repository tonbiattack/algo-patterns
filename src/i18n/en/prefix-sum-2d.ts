import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the 2D Prefix Sum lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "2D Prefix Sum for Rectangle Sum",
  "summary": "Build a 2D prefix sum table and get any rectangle sum with four additions/subtractions.",
  "pattern": "Prefix Sum 2D — rectangle sum",
  "problem": "You are given a matrix grid of integers and a rectangle with top-left (r1, c1) and bottom-right (r2, c2) (0-based, inclusive). Return the sum of values in that rectangle. Do not recompute by adding cells each time; use preprocessing.",
  "inputSpec": "Matrix, r1, c1, r2, c2 separated by \"|\". Rows in the matrix are separated by \";\" and elements by spaces. Example: 1 2 3; 4 5 6; 7 8 9 | 0 | 0 | 1 | 1",
  "outputSpec": "The sum of the specified rectangle (integer).",
  "constraints": [
    "1 ≤ rows, cols ≤ 200 (figures up to 6×6 in the lesson)",
    "0 ≤ r1 ≤ r2 < rows",
    "0 ≤ c1 ≤ c2 < cols",
    "Values may be negative"
  ],
  "applicability": [
    "The same matrix is queried for rectangle sums many times.",
    "The matrix is static (no updates).",
    "You want to speed up 2D range aggregation (areas, score tables, etc.)."
  ],
  "counterexamples": [
    "If matrix values are updated frequently, consider a 2D Fenwick tree or 2D segment tree.",
    "If asked for the maximum instead of the sum, you need a different structure such as 2D Sparse Table."
  ],
  "insight": "Let ps[r+1][c+1] be the rectangle sum from top-left (0,0) to (r,c). Build it by adding the top and left prefix sums and subtracting the overlapping top-left once. Queries use the same inclusion–exclusion principle: take a large rectangle, subtract the extra two borders, then add back the over-subtracted corner.",
  "pitfalls": [
    "Make ps one row and one column larger and set row 0 and column 0 to 0 to remove boundary branches.",
    "For queries use r2+1/c2+1 style (+1). Off-by-one errors are common.",
    "Forgetting to add back the subtracted top-left double-subtracts that corner."
  ],
  "tags": [
    "Prefix Sum",
    "2D",
    "Range Sum"
  ],
  "presets": [
    "Basic",
    "Bottom-right only",
    "Single cell"
  ],
  "cases": [
    "Basic",
    "Bottom-right only",
    "Single cell",
    "Entire matrix"
  ],
  "complexityNote": "The precomputed table is kept in memory.",
  "bruteForceName": "Recompute the rectangle each time",
  "bruteForce": "Add the target cells with a double loop per query. Redundant computation grows with many queries.",
  "steps": {
    "累積和テーブル ps を (rows+1)×(cols+1) で用意する。0 行目・0 列目は番兵。": "Prepare the prefix sum table ps as (rows+1)×(cols+1). Row 0 and column 0 are sentinels.",
    "ps[1][1] = grid[0][0] + 上 + 左 - 左上 = 1 + 0 + 0 - 0 = 1。": "ps[1][1] = grid[0][0] + top + left - top-left = 1 + 0 + 0 - 0 = 1.",
    "ps[1][2] = grid[0][1] + 上 + 左 - 左上 = 2 + 0 + 1 - 0 = 3。": "ps[1][2] = grid[0][1] + top + left - top-left = 2 + 0 + 1 - 0 = 3.",
    "ps[1][3] = grid[0][2] + 上 + 左 - 左上 = 3 + 0 + 3 - 0 = 6。": "ps[1][3] = grid[0][2] + top + left - top-left = 3 + 0 + 3 - 0 = 6.",
    "ps[2][1] = grid[1][0] + 上 + 左 - 左上 = 4 + 1 + 0 - 0 = 5。": "ps[2][1] = grid[1][0] + top + left - top-left = 4 + 1 + 0 - 0 = 5.",
    "ps[2][2] = grid[1][1] + 上 + 左 - 左上 = 5 + 3 + 5 - 1 = 12。": "ps[2][2] = grid[1][1] + top + left - top-left = 5 + 3 + 5 - 1 = 12.",
    "ps[2][3] = grid[1][2] + 上 + 左 - 左上 = 6 + 6 + 12 - 3 = 21。": "ps[2][3] = grid[1][2] + top + left - top-left = 6 + 6 + 12 - 3 = 21.",
    "ps[3][1] = grid[2][0] + 上 + 左 - 左上 = 7 + 5 + 0 - 0 = 12。": "ps[3][1] = grid[2][0] + top + left - top-left = 7 + 5 + 0 - 0 = 12.",
    "ps[3][2] = grid[2][1] + 上 + 左 - 左上 = 8 + 12 + 12 - 5 = 27。": "ps[3][2] = grid[2][1] + top + left - top-left = 8 + 12 + 12 - 5 = 27.",
    "ps[3][3] = grid[2][2] + 上 + 左 - 左上 = 9 + 21 + 27 - 12 = 45。": "ps[3][3] = grid[2][2] + top + left - top-left = 9 + 21 + 27 - 12 = 45.",
    "長方形 (0,0)-(1,1) の和 = ps[2][2] - ps[0][2] - ps[2][0] + ps[0][0] = 12。": "Sum of rectangle (0,0)-(1,1) = ps[2][2] - ps[0][2] - ps[2][0] + ps[0][0] = 12.",
    "長方形 (1,1)-(2,2) の和 = ps[3][3] - ps[1][3] - ps[3][1] + ps[1][1] = 28。": "Sum of rectangle (1,1)-(2,2) = ps[3][3] - ps[1][3] - ps[3][1] + ps[1][1] = 28.",
    "ps[1][1] = grid[0][0] + 上 + 左 - 左上 = 5 + 0 + 0 - 0 = 5。": "ps[1][1] = grid[0][0] + top + left - top-left = 5 + 0 + 0 - 0 = 5.",
    "ps[1][2] = grid[0][1] + 上 + 左 - 左上 = 1 + 0 + 5 - 0 = 6。": "ps[1][2] = grid[0][1] + top + left - top-left = 1 + 0 + 5 - 0 = 6.",
    "ps[2][1] = grid[1][0] + 上 + 左 - 左上 = 2 + 5 + 0 - 0 = 7。": "ps[2][1] = grid[1][0] + top + left - top-left = 2 + 5 + 0 - 0 = 7.",
    "ps[2][2] = grid[1][1] + 上 + 左 - 左上 = 3 + 6 + 7 - 5 = 11。": "ps[2][2] = grid[1][1] + top + left - top-left = 3 + 6 + 7 - 5 = 11.",
    "長方形 (1,0)-(1,0) の和 = ps[2][1] - ps[1][1] - ps[2][0] + ps[1][0] = 2。": "Sum of rectangle (1,0)-(1,0) = ps[2][1] - ps[1][1] - ps[2][0] + ps[1][0] = 2.",
    "ps[2][1] = grid[1][0] + 上 + 左 - 左上 = 3 + 1 + 0 - 0 = 4。": "ps[2][1] = grid[1][0] + top + left - top-left = 3 + 1 + 0 - 0 = 4.",
    "ps[2][2] = grid[1][1] + 上 + 左 - 左上 = 4 + 3 + 4 - 1 = 10。": "ps[2][2] = grid[1][1] + top + left - top-left = 4 + 3 + 4 - 1 = 10.",
    "長方形 (0,0)-(1,1) の和 = ps[2][2] - ps[0][2] - ps[2][0] + ps[0][0] = 10。": "Sum of rectangle (0,0)-(1,1) = ps[2][2] - ps[0][2] - ps[2][0] + ps[0][0] = 10."
  },
  "details": {}
}
