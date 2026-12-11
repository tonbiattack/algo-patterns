import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Search a 2D Matrix lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Search a 2D Matrix",
  "summary": "If each row is sorted and the first element of the next row is greater than the last of the previous row, the whole matrix can be binary-searched as one sorted array.",
  "pattern": "Binary Search — flatten 2D",
  "problem": "Given an m x n integer matrix. Each row is sorted in ascending order from left to right, and the first element of each row is greater than the last element of the previous row. Determine whether target exists in the matrix.",
  "inputSpec": "\"matrix | target\". The matrix separates rows with ; and columns with spaces/commas. Example: 1 3 5 7; 10 11 16 20; 23 30 34 60 | 3",
  "outputSpec": "true if it exists, false if not",
  "constraints": [
    "1 ≤ m, n ≤ 10 (limit for this lesson's visualization)",
    "m * n ≤ 30",
    "-10^4 ≤ matrix[i][j], target ≤ 10^4",
    "The whole matrix is sorted in ascending order in row-major order"
  ],
  "applicability": [
    "It is a 2D structure, but viewed in row-major order the whole thing is monotonically increasing",
    "You can convert an index to (row, col) (row = mid / cols, col = mid % cols)",
    "You want to test existence in O(log(m*n))"
  ],
  "counterexamples": [
    "If rows are sorted but the next row's first element is smaller than the previous row's last, you cannot use a single binary search (a different search is needed)",
    "If the matrix is not sorted, monotonicity breaks",
    "If elements are updated frequently, static binary search alone is not enough"
  ],
  "insight": "This matrix becomes \"one sorted array when rows are concatenated\". So treat mid as a 1D index and convert back to 2D coordinates only when reading the value, and ordinary binary search works as is.",
  "pitfalls": [
    "Use cols to compute row/col. Dividing by rows breaks the coordinates",
    "lo/hi are based on element count (0..m*n-1). Do not confuse them with the row-index range",
    "A non-empty matrix is assumed. Reject input with 0 columns"
  ],
  "tags": [
    "Binary Search",
    "Matrix",
    "Coordinate conversion"
  ],
  "presets": [
    "Basic (exists)",
    "Not found",
    "1x1"
  ],
  "cases": [
    "Exists",
    "Not found",
    "1x1"
  ],
  "complexityNote": "The search range is halved each time. Extra memory is constant.",
  "bruteForceName": "Full scan",
  "bruteForce": "Looking through all elements in order is certain, but it does not use the strong property that the data is sorted.",
  "steps": {
    "m*n=12 個の要素を1本の昇順配列として二分探索する。lo=0, hi=11。": "Binary-search m*n=12 elements as one ascending array. lo=0, hi=11.",
    "mid=5 → (1,1) の値 11 を確認する。": "mid=5 -> check value 11 at (1,1).",
    "11 > 3。右側（mid以上）は大きすぎるので hi = mid - 1 = 4。": "11 > 3. The right side (mid and above) is too large, so hi = mid - 1 = 4.",
    "mid=2 → (0,2) の値 5 を確認する。": "mid=2 -> check value 5 at (0,2).",
    "5 > 3。右側（mid以上）は大きすぎるので hi = mid - 1 = 1。": "5 > 3. The right side (mid and above) is too large, so hi = mid - 1 = 1.",
    "mid=0 → (0,0) の値 1 を確認する。": "mid=0 -> check value 1 at (0,0).",
    "1 < 3。左側（mid以下）は小さすぎるので lo = mid + 1 = 1。": "1 < 3. The left side (mid and below) is too small, so lo = mid + 1 = 1.",
    "mid=1 → (0,1) の値 3 を確認する。": "mid=1 -> check value 3 at (0,1).",
    "3 == target。見つかったので true。": "3 == target. Found, so true.",
    "11 < 13。左側（mid以下）は小さすぎるので lo = mid + 1 = 6。": "11 < 13. The left side (mid and below) is too small, so lo = mid + 1 = 6.",
    "mid=8 → (2,0) の値 23 を確認する。": "mid=8 -> check value 23 at (2,0).",
    "23 > 13。右側（mid以上）は大きすぎるので hi = mid - 1 = 7。": "23 > 13. The right side (mid and above) is too large, so hi = mid - 1 = 7.",
    "mid=6 → (1,2) の値 16 を確認する。": "mid=6 -> check value 16 at (1,2).",
    "16 > 13。右側（mid以上）は大きすぎるので hi = mid - 1 = 5。": "16 > 13. The right side (mid and above) is too large, so hi = mid - 1 = 5.",
    "lo > hi になり探索範囲が空。target=13 は存在しない。": "lo > hi and the search range is empty. target=13 does not exist.",
    "m*n=1 個の要素を1本の昇順配列として二分探索する。lo=0, hi=0。": "Binary-search m*n=1 element as one ascending array. lo=0, hi=0.",
    "1 == target。見つかったので true。": "1 == target. Found, so true.",
    "1 > 0。右側（mid以上）は大きすぎるので hi = mid - 1 = -1。": "1 > 0. The right side (mid and above) is too large, so hi = mid - 1 = -1.",
    "lo > hi になり探索範囲が空。target=0 は存在しない。": "lo > hi and the search range is empty. target=0 does not exist."
  },
  "details": {}
}
