import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Rotate Image lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Rotate Image",
  "summary": "Rotate an n×n matrix 90 degrees clockwise. Transposing it and then reversing each row lets you rotate it in place.",
  "pattern": "In-place Matrix Rotation — transpose then reverse",
  "problem": "You are given an n×n integer matrix. Rotate the matrix 90 degrees clockwise. Do it in place without creating a new matrix. Here we achieve it by transposing and then reversing each row.",
  "inputSpec": "An n×n integer matrix. Separate one row with spaces, and separate rows with a newline or \"/\" (e.g. 1 2 3 / 4 5 6 / 7 8 9).",
  "outputSpec": "The matrix after rotating it 90 degrees clockwise (each row space-separated, rows joined with \" / \").",
  "constraints": [
    "n == matrix.length == matrix[i].length",
    "1 ≤ n ≤ 5 (for illustration)",
    "Elements are integers",
    "Rotate in place without allocating an extra matrix"
  ],
  "applicability": [
    "When you want to rotate a square matrix in 90-degree steps.",
    "When you want to rearrange an array while keeping memory at O(1).",
    "When the desired rearrangement can be built as a composition of simple transforms such as transpose and reverse."
  ],
  "counterexamples": [
    "If the matrix is not square (m×n, m != n), this in-place procedure cannot be used as is.",
    "If the rotation angle is not a multiple of 90 degrees, a different coordinate transform is needed.",
    "If you need to keep the original matrix, you need a copy, which conflicts with the in-place premise."
  ],
  "insight": "A 90-degree clockwise rotation is the transform that sends coordinate (i, j) to (j, n-1-i). This is the same as doing \"transpose (i,j)→(j,i)\" and then \"reverse each row left-to-right (j,i)→(j,n-1-i)\". The key point is that it can be decomposed into two simple in-place operations.",
  "pitfalls": [
    "To avoid swapping every element twice during the transpose, start j at i+1 (look only above the diagonal).",
    "Reversing the order of transpose and row reversal changes the result (the reverse order gives a 90-degree counterclockwise rotation).",
    "Reverse each row independently. Do not confuse it with reversing in the column direction."
  ],
  "tags": [
    "Matrix",
    "Array",
    "In-place"
  ],
  "presets": [
    "3x3 basic",
    "2x2",
    "4x4"
  ],
  "cases": [
    "3x3",
    "2x2",
    "1x1"
  ],
  "complexityNote": "Touches every element a constant number of times. Extra memory is only temporary variables.",
  "bruteForceName": "Write into a separate matrix",
  "bruteForce": "Creating a new matrix with result[j][n-1-i] = matrix[i][j] is easy to understand, but it requires n^2 extra memory.",
  "steps": {
    "rotate 関数を呼び出し、行列を受け取る": "Call the rotate function and receive the matrix",
    "n=3。行数（=列数）を確認する": "n=3. Confirm the number of rows (= number of columns)",
    "転置フェーズを開始する（対角線の上側だけ交換）": "Start the transpose phase (swap only above the diagonal)",
    "i=0 行目を処理する": "Process row i=0",
    "(0,1) の 2 と (1,0) の 4 を交換する": "Swap 2 at (0,1) and 4 at (1,0)",
    "(0,2) の 3 と (2,0) の 7 を交換する": "Swap 3 at (0,2) and 7 at (2,0)",
    "i=1 行目を処理する": "Process row i=1",
    "(1,2) の 6 と (2,1) の 8 を交換する": "Swap 6 at (1,2) and 8 at (2,1)",
    "i=2 行目を処理する": "Process row i=2",
    "i=2 では交換対象がない（この行の右に残りがない）": "No swap targets at i=2 (nothing remains to the right of this row)",
    "転置が完了した。次に各行を左右反転する": "Transpose complete. Next, reverse each row left-to-right",
    "0 行目を左右反転する": "Reverse row 0 left-to-right",
    "1 行目を左右反転する": "Reverse row 1 left-to-right",
    "2 行目を左右反転する": "Reverse row 2 left-to-right",
    "全行の反転が完了した": "Reversing all rows is complete",
    "回転後の行列を返す": "Return the rotated matrix",
    "n=2。行数（=列数）を確認する": "n=2. Confirm the number of rows (= number of columns)",
    "(0,1) の 2 と (1,0) の 3 を交換する": "Swap 2 at (0,1) and 3 at (1,0)",
    "i=1 では交換対象がない（この行の右に残りがない）": "No swap targets at i=1 (nothing remains to the right of this row)",
    "n=4。行数（=列数）を確認する": "n=4. Confirm the number of rows (= number of columns)",
    "(0,1) の 2 と (1,0) の 5 を交換する": "Swap 2 at (0,1) and 5 at (1,0)",
    "(0,2) の 3 と (2,0) の 9 を交換する": "Swap 3 at (0,2) and 9 at (2,0)",
    "(0,3) の 4 と (3,0) の 13 を交換する": "Swap 4 at (0,3) and 13 at (3,0)",
    "(1,2) の 7 と (2,1) の 10 を交換する": "Swap 7 at (1,2) and 10 at (2,1)",
    "(1,3) の 8 と (3,1) の 14 を交換する": "Swap 8 at (1,3) and 14 at (3,1)",
    "(2,3) の 12 と (3,2) の 15 を交換する": "Swap 12 at (2,3) and 15 at (3,2)",
    "i=3 行目を処理する": "Process row i=3",
    "i=3 では交換対象がない（この行の右に残りがない）": "No swap targets at i=3 (nothing remains to the right of this row)",
    "3 行目を左右反転する": "Reverse row 3 left-to-right",
    "n=1。行数（=列数）を確認する": "n=1. Confirm the number of rows (= number of columns)",
    "i=0 では交換対象がない（この行の右に残りがない）": "No swap targets at i=0 (nothing remains to the right of this row)"
  },
  "details": {
    "対角線 (i==j) はそのまま。j を i+1 から始めて上三角だけを交換する。": "The diagonal (i==j) stays as is. Start j at i+1 and swap only the upper triangle.",
    "対角線を軸に折り返す。同じ組を2回入れ替えないよう j>i だけ見る。": "Fold across the diagonal. Look only at j>i so the same pair is not swapped twice.",
    "対角線上だけ、または右側に未処理の列がないので何もしない。": "Only on the diagonal, or there are no unprocessed columns to the right, so do nothing.",
    "転置だけだと対角線折り返し。各行を反転すると時計回り 90 度になる。": "Transpose alone is just a fold across the diagonal. Reversing each row makes it a 90-degree clockwise rotation.",
    "転置後の各行を反転すると、要素が (j, n-1-i) の位置に移り時計回り 90 度になる。": "Reversing each row after transposing moves elements to position (j, n-1-i), producing a 90-degree clockwise rotation."
  }
}
