import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Set Matrix Zeroes lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Set Matrix Zeroes",
  "summary": "When you find a 0 in the matrix, set its row and column to 0. Use the first row and first column as markers to make extra memory O(1).",
  "pattern": "In-place marking",
  "problem": "Given an m x n matrix. If an element is 0, set its entire row and column to 0. Only the original 0 positions have effect; cells that became 0 later must not be treated as new 0s.",
  "inputSpec": "Separate rows with \" / \" or a newline, and write each row's integers space-separated. Example: 1 1 1 / 1 0 1 / 1 1 1",
  "outputSpec": "Return the transformed matrix in the same format. Separate each row with spaces and rows with \" / \".",
  "constraints": [
    "1 ≤ m, n ≤ 200 (visualization input is up to 6x6)",
    "-2^31 <= matrix[i][j] <= 2^31 - 1",
    "Aim for O(1) extra memory (excluding the output matrix)"
  ],
  "applicability": [
    "When you want to propagate \"a mark you found\" across rows and columns in a 2D grid.",
    "When you need to distinguish original marks from values overwritten later.",
    "When you want to avoid an extra matrix copy (you can reuse the first row/column as notes)."
  ],
  "counterexamples": [
    "If you immediately rewrite the whole matrix the moment you find a 0, the rewritten 0s propagate as new marks.",
    "If you can keep an O(mn) copy separate from the matrix, a simpler implementation is fine."
  ],
  "insight": "Recording which rows/columns have a 0 is enough even with a separate array, but using the first row and first column as that storage makes extra memory O(1). However, whether the first row/column themselves originally contained a 0 must be saved in flags before overwriting.",
  "pitfalls": [
    "If you don't save whether the first row/column were 0 before using them as markers, information is destroyed.",
    "If you don't separate the marking phase and the fill phase, 0s created later are mistaken for original 0s.",
    "Apply the first row/column last. Filling them first erases markers for inner cells."
  ],
  "tags": [
    "matrix",
    "in-place",
    "marking"
  ],
  "presets": [
    "Basic",
    "Zero in first row/column",
    "No zeros"
  ],
  "cases": [
    "Basic",
    "Zero in first row/column",
    "No zeros"
  ],
  "complexityNote": "Just scan the matrix a few times; extra storage is only a constant number of flags.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "入力行列を確認する。0 の位置を後で行・列に広げる。": "Inspect the input matrix. Later we will spread 0 positions across rows and columns.",
    "最初の行に 0 があるか調べる。": "Check whether the first row contains a 0.",
    "最初の行に 0 は無かった。": "There was no 0 in the first row.",
    "最初の列に 0 があるか調べる。": "Check whether the first column contains a 0.",
    "最初の列に 0 は無かった。": "There was no 0 in the first column.",
    "1 行目・1 列目以降を走査し、0 を見つけたら先頭行/列に印を付ける。": "Scan from row 1 / column 1 onward; when a 0 is found, mark the first row/column.",
    "matrix[1][1] = 0 を確認する。": "Check matrix[1][1] = 0.",
    "0 を発見。先頭の matrix[1][0] と matrix[0][1] を 0 にして印にする。": "Found a 0. Set the leading matrix[1][0] and matrix[0][1] to 0 as marks.",
    "matrix[1][2] = 1 を確認する。": "Check matrix[1][2] = 1.",
    "matrix[2][1] = 1 を確認する。": "Check matrix[2][1] = 1.",
    "matrix[2][2] = 1 を確認する。": "Check matrix[2][2] = 1.",
    "印を元に、内部セルを 0 で埋める。": "Based on the marks, fill inner cells with 0.",
    "matrix[1][0] または matrix[0][1] が 0 なので matrix[1][1] を 0 にする。": "Because matrix[1][0] or matrix[0][1] is 0, set matrix[1][1] to 0.",
    "matrix[1][0] または matrix[0][2] が 0 なので matrix[1][2] を 0 にする。": "Because matrix[1][0] or matrix[0][2] is 0, set matrix[1][2] to 0.",
    "matrix[2][0] または matrix[0][1] が 0 なので matrix[2][1] を 0 にする。": "Because matrix[2][0] or matrix[0][1] is 0, set matrix[2][1] to 0.",
    "完成。結果は 1 0 1 / 0 0 0 / 1 0 1": "Done. The result is 1 0 1 / 0 0 0 / 1 0 1",
    "matrix[0][0] が 0。最初の行は後で全て 0 にする。": "matrix[0][0] is 0. The first row will be set to all 0s later.",
    "matrix[0][0] が 0。最初の列は後で全て 0 にする。": "matrix[0][0] is 0. The first column will be set to all 0s later.",
    "matrix[1][1] = 4 を確認する。": "Check matrix[1][1] = 4.",
    "matrix[1][2] = 5 を確認する。": "Check matrix[1][2] = 5.",
    "matrix[1][3] = 2 を確認する。": "Check matrix[1][3] = 2.",
    "matrix[2][1] = 3 を確認する。": "Check matrix[2][1] = 3.",
    "matrix[2][3] = 5 を確認する。": "Check matrix[2][3] = 5.",
    "matrix[1][0] または matrix[0][3] が 0 なので matrix[1][3] を 0 にする。": "Because matrix[1][0] or matrix[0][3] is 0, set matrix[1][3] to 0.",
    "matrix[2][0] または matrix[0][3] が 0 なので matrix[2][3] を 0 にする。": "Because matrix[2][0] or matrix[0][3] is 0, set matrix[2][3] to 0.",
    "最初の行を全て 0 にする。": "Set the entire first row to 0.",
    "最初の行の処理が完了した。": "Finished processing the first row.",
    "最初の列を全て 0 にする。": "Set the entire first column to 0.",
    "最初の列の処理が完了した。": "Finished processing the first column.",
    "完成。結果は 0 0 0 0 / 0 4 5 0 / 0 3 1 0": "Done. The result is 0 0 0 0 / 0 4 5 0 / 0 3 1 0",
    "完成。結果は 1 2 / 3 4": "Done. The result is 1 2 / 3 4"
  },
  "details": {
    "元の 0 を見失わないよう、最初の行・列をマーカーとして使う。": "Use the first row and column as markers so you don't lose track of the original 0s."
  }
}
