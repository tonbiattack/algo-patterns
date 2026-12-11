import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Spiral Matrix lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Spiral Matrix",
  "summary": "Read an m×n matrix in spiral order from the outer layer inward, shrinking the top, bottom, left, and right boundaries.",
  "pattern": "Boundary-shrinking simulation",
  "problem": "Given an m x n matrix, return all elements of the matrix in spiral order. Spiral order means the clockwise order starting from the outer layer and moving inward.",
  "inputSpec": "A matrix with m rows. Each row is space-separated integers (e.g. 1 2 3 / 4 5 6 / 7 8 9).",
  "outputSpec": "Return the elements in spiral order, space-separated.",
  "constraints": [
    "m == matrix.length",
    "n == matrix[i].length",
    "1 <= m, n <= 6 (for visualization)",
    "-100 <= matrix[i][j] <= 100"
  ],
  "applicability": [
    "You want to traverse a 2D grid in spiral order.",
    "You can process it by peeling layers from the outside in.",
    "It can be written straightforwardly as a simulation that manages top/bottom/left/right boundaries."
  ],
  "counterexamples": [
    "If the spiral direction or starting position differs, you need to change the order of boundary updates.",
    "This is different from the matrix-rotation problem (Rotate Image): it decides the read order, not rearranging elements."
  ],
  "insight": "Keep four boundaries top/bottom/left/right. Read the top row to the right, the right column downward, the bottom row to the left, and the left column upward, shrinking the corresponding boundary inward after each read. Each lap leaves the unvisited inner layer, and the process ends when the boundaries cross.",
  "pitfalls": [
    "If you do not check top <= bottom / left <= right before reading the bottom row and left column, you read elements twice on a matrix with only one row or one column.",
    "If the timing of boundary updates (shrink immediately after reading) is inconsistent, elements are skipped or duplicated.",
    "Return an empty array for an empty matrix."
  ],
  "tags": [
    "Matrix",
    "Simulation",
    "Array"
  ],
  "presets": [
    "3x3",
    "3x4",
    "1 row"
  ],
  "cases": [
    "3x3",
    "3x4",
    "1 row",
    "1 column"
  ],
  "complexityNote": "Each element is visited exactly once.",
  "bruteForceName": "Turn on visited flags",
  "bruteForce": "Another way is to keep a visited array and turn right when you hit a wall or a visited cell. The boundary method needs no visited array.",
  "steps": {
    "結果配列 res を空で用意する。": "Prepare an empty result array res.",
    "外側の境界を設定する: top=0, bottom=2, left=0, right=2。": "Set the outer boundaries: top=0, bottom=2, left=0, right=2.",
    "境界が有効 (top=0 <= bottom=2, left=0 <= right=2)。この周回を読む。": "Boundaries are valid (top=0 <= bottom=2, left=0 <= right=2). Read this lap.",
    "上辺の行 0 を左→右に読む: [1, 2, 3]。": "Read top row 0 from left to right: [1, 2, 3].",
    "上辺を読み終えたので top を 1 に進める。": "Finished reading the top row, so advance top to 1.",
    "右辺の列 2 を上→下に読む: [6, 9]。": "Read right column 2 from top to bottom: [6, 9].",
    "右辺を処理したので right を 1 に進める。": "Processed the right column, so advance right to 1.",
    "下辺の行 2 を右→左に読む: [8, 7]。": "Read bottom row 2 from right to left: [8, 7].",
    "下辺を読み終えたので bottom を 1 に進める。": "Finished reading the bottom row, so advance bottom to 1.",
    "左辺の列 0 を下→上に読む: [4]。": "Read left column 0 from bottom to top: [4].",
    "左辺を処理したので left を 1 に進める。": "Processed the left column, so advance left to 1.",
    "境界が有効 (top=1 <= bottom=1, left=1 <= right=1)。この周回を読む。": "Boundaries are valid (top=1 <= bottom=1, left=1 <= right=1). Read this lap.",
    "上辺の行 1 を左→右に読む: [5]。": "Read top row 1 from left to right: [5].",
    "上辺を読み終えたので top を 2 に進める。": "Finished reading the top row, so advance top to 2.",
    "右辺の列 1 は残り行がなく読む要素なし。": "Right column 1 has no remaining rows, so nothing to read.",
    "右辺を処理したので right を 0 に進める。": "Processed the right column, so advance right to 0.",
    "top > bottom なので下辺は読まない（残り行なし）。": "top > bottom, so do not read the bottom row (no remaining rows).",
    "left > right なので左辺は読まない（残り列なし）。": "left > right, so do not read the left column (no remaining columns).",
    "すべての要素を読んだ。螺旋順は [1, 2, 3, 6, 9, 8, 7, 4, 5]。": "All elements have been read. Spiral order is [1, 2, 3, 6, 9, 8, 7, 4, 5].",
    "外側の境界を設定する: top=0, bottom=2, left=0, right=3。": "Set the outer boundaries: top=0, bottom=2, left=0, right=3.",
    "境界が有効 (top=0 <= bottom=2, left=0 <= right=3)。この周回を読む。": "Boundaries are valid (top=0 <= bottom=2, left=0 <= right=3). Read this lap.",
    "上辺の行 0 を左→右に読む: [1, 2, 3, 4]。": "Read top row 0 from left to right: [1, 2, 3, 4].",
    "右辺の列 3 を上→下に読む: [8, 12]。": "Read right column 3 from top to bottom: [8, 12].",
    "右辺を処理したので right を 2 に進める。": "Processed the right column, so advance right to 2.",
    "下辺の行 2 を右→左に読む: [11, 10, 9]。": "Read bottom row 2 from right to left: [11, 10, 9].",
    "左辺の列 0 を下→上に読む: [5]。": "Read left column 0 from bottom to top: [5].",
    "境界が有効 (top=1 <= bottom=1, left=1 <= right=2)。この周回を読む。": "Boundaries are valid (top=1 <= bottom=1, left=1 <= right=2). Read this lap.",
    "上辺の行 1 を左→右に読む: [6, 7]。": "Read top row 1 from left to right: [6, 7].",
    "右辺の列 2 は残り行がなく読む要素なし。": "Right column 2 has no remaining rows, so nothing to read.",
    "左辺の列 1 は残り行がなく読む要素なし。": "Left column 1 has no remaining rows, so nothing to read.",
    "すべての要素を読んだ。螺旋順は [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]。": "All elements have been read. Spiral order is [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7].",
    "外側の境界を設定する: top=0, bottom=0, left=0, right=3。": "Set the outer boundaries: top=0, bottom=0, left=0, right=3.",
    "境界が有効 (top=0 <= bottom=0, left=0 <= right=3)。この周回を読む。": "Boundaries are valid (top=0 <= bottom=0, left=0 <= right=3). Read this lap.",
    "右辺の列 3 は残り行がなく読む要素なし。": "Right column 3 has no remaining rows, so nothing to read.",
    "左辺の列 0 は残り行がなく読む要素なし。": "Left column 0 has no remaining rows, so nothing to read.",
    "すべての要素を読んだ。螺旋順は [1, 2, 3, 4]。": "All elements have been read. Spiral order is [1, 2, 3, 4].",
    "外側の境界を設定する: top=0, bottom=2, left=0, right=0。": "Set the outer boundaries: top=0, bottom=2, left=0, right=0.",
    "境界が有効 (top=0 <= bottom=2, left=0 <= right=0)。この周回を読む。": "Boundaries are valid (top=0 <= bottom=2, left=0 <= right=0). Read this lap.",
    "上辺の行 0 を左→右に読む: [1]。": "Read top row 0 from left to right: [1].",
    "右辺の列 0 を上→下に読む: [2, 3]。": "Read right column 0 from top to bottom: [2, 3].",
    "右辺を処理したので right を -1 に進める。": "Processed the right column, so advance right to -1.",
    "下辺の行 2 を右→左に読む: []。": "Read bottom row 2 from right to left: [].",
    "すべての要素を読んだ。螺旋順は [1, 2, 3]。": "All elements have been read. Spiral order is [1, 2, 3]."
  },
  "details": {}
}
