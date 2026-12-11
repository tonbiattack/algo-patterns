import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Valid Sudoku",
  summary:
    "Use sets per row, column, and 3x3 box to detect duplicate digits and determine whether a Sudoku board is valid.",
  pattern: "Row / Column / Box Sets",
  problem:
    'Given a 9x9 Sudoku board, return true if no filled cells (1-9) contain duplicate digits in any row, column, or 3x3 box. Empty cells are represented by ".".',
  inputSpec:
    'Give the 9-row board separated by newlines. Each row is 9 characters (1-9 or .). Example: 53..7....',
  outputSpec: "true if valid, false if there is any duplicate.",
  constraints: [
    "board is 9x9",
    'Each cell is "1"-"9" or "."',
  ],
  applicability: [
    "When you want to check multiple group constraints at the same time on a 2D grid, such as rows, columns, and blocks.",
    "When you want to test membership in O(1).",
  ],
  counterexamples: [
    "Solving a Sudoku puzzle requires backtracking; validity checking alone is not enough.",
    "If the board size is variable and block shapes are irregular, you need to generalize the box ID calculation.",
  ],
  insight:
    "A digit in one cell belongs to three sets at once: its row, its column, and its 3x3 box. If it is already in any of them, there is a conflict. The box ID is uniquely determined by (r/3)*3 + (c/3).",
  pitfalls: [
    "Mixing up row and column in the box ID calculation assigns the cell to the wrong box.",
    'Do not insert the empty cell "." into sets as a digit.',
  ],
  tags: ["hash-set", "matrix", "sudoku"],
  presets: ["Valid", "Invalid (first row)"],
  cases: ["Valid", "Invalid (row duplicate)", "Invalid (column duplicate)"],
  complexityNote:
    "The board is fixed at 9x9, so checking 81 cells is constant time. Generalized, it is O(n^2).",
  bruteForceName: "",
  bruteForce: "",
  steps: {
    "9x9 の盤面。行・列・3x3 箱ごとに Set を用意して重複を調べる。":
      "A 9x9 board. Prepare a Set for each row, column, and 3x3 box to check for duplicates.",
    "(0,0)='5'。行0・列0・箱0 を確認する。":
      "(0,0)='5'. Check row 0, column 0, and box 0.",
    "'5' を行0・列0・箱0 に記録した。": "Recorded '5' in row 0, column 0, and box 0.",
    "(0,1)='3'。行0・列1・箱0 を確認する。":
      "(0,1)='3'. Check row 0, column 1, and box 0.",
    "'3' を行0・列1・箱0 に記録した。": "Recorded '3' in row 0, column 1, and box 0.",
    "(0,2) は空マス。スキップする。": "(0,2) is an empty cell. Skip it.",
    "(0,3) は空マス。スキップする。": "(0,3) is an empty cell. Skip it.",
    "(0,4)='7'。行0・列4・箱1 を確認する。":
      "(0,4)='7'. Check row 0, column 4, and box 1.",
    "'7' を行0・列4・箱1 に記録した。": "Recorded '7' in row 0, column 4, and box 1.",
    "(0,5) は空マス。スキップする。": "(0,5) is an empty cell. Skip it.",
    "(0,6) は空マス。スキップする。": "(0,6) is an empty cell. Skip it.",
    "(0,7) は空マス。スキップする。": "(0,7) is an empty cell. Skip it.",
    "(0,8) は空マス。スキップする。": "(0,8) is an empty cell. Skip it.",
    "(1,0)='6'。行1・列0・箱0 を確認する。":
      "(1,0)='6'. Check row 1, column 0, and box 0.",
    "'6' を行1・列0・箱0 に記録した。": "Recorded '6' in row 1, column 0, and box 0.",
    "(1,1) は空マス。スキップする。": "(1,1) is an empty cell. Skip it.",
    "(1,2) は空マス。スキップする。": "(1,2) is an empty cell. Skip it.",
    "(1,3)='1'。行1・列3・箱1 を確認する。":
      "(1,3)='1'. Check row 1, column 3, and box 1.",
    "'1' を行1・列3・箱1 に記録した。": "Recorded '1' in row 1, column 3, and box 1.",
    "(1,4)='9'。行1・列4・箱1 を確認する。":
      "(1,4)='9'. Check row 1, column 4, and box 1.",
    "'9' を行1・列4・箱1 に記録した。": "Recorded '9' in row 1, column 4, and box 1.",
    "(1,5)='5'。行1・列5・箱1 を確認する。":
      "(1,5)='5'. Check row 1, column 5, and box 1.",
    "'5' を行1・列5・箱1 に記録した。": "Recorded '5' in row 1, column 5, and box 1.",
    "(1,6) は空マス。スキップする。": "(1,6) is an empty cell. Skip it.",
    "(1,7) は空マス。スキップする。": "(1,7) is an empty cell. Skip it.",
    "(1,8) は空マス。スキップする。": "(1,8) is an empty cell. Skip it.",
    "(2,0) は空マス。スキップする。": "(2,0) is an empty cell. Skip it.",
    "(2,1)='9'。行2・列1・箱0 を確認する。":
      "(2,1)='9'. Check row 2, column 1, and box 0.",
    "'9' を行2・列1・箱0 に記録した。": "Recorded '9' in row 2, column 1, and box 0.",
    "(2,2)='8'。行2・列2・箱0 を確認する。":
      "(2,2)='8'. Check row 2, column 2, and box 0.",
    "'8' を行2・列2・箱0 に記録した。": "Recorded '8' in row 2, column 2, and box 0.",
    "(2,3) は空マス。スキップする。": "(2,3) is an empty cell. Skip it.",
    "(2,4) は空マス。スキップする。": "(2,4) is an empty cell. Skip it.",
    "(2,5) は空マス。スキップする。": "(2,5) is an empty cell. Skip it.",
    "(2,6) は空マス。スキップする。": "(2,6) is an empty cell. Skip it.",
    "(2,7)='6'。行2・列7・箱2 を確認する。":
      "(2,7)='6'. Check row 2, column 7, and box 2.",
    "'6' を行2・列7・箱2 に記録した。": "Recorded '6' in row 2, column 7, and box 2.",
    "(2,8) は空マス。スキップする。": "(2,8) is an empty cell. Skip it.",
    "(3,0)='8'。行3・列0・箱3 を確認する。":
      "(3,0)='8'. Check row 3, column 0, and box 3.",
    "'8' を行3・列0・箱3 に記録した。": "Recorded '8' in row 3, column 0, and box 3.",
    "(3,1) は空マス。スキップする。": "(3,1) is an empty cell. Skip it.",
    "(3,2) は空マス。スキップする。": "(3,2) is an empty cell. Skip it.",
    "(3,3) は空マス。スキップする。": "(3,3) is an empty cell. Skip it.",
    "(3,4)='6'。行3・列4・箱4 を確認する。":
      "(3,4)='6'. Check row 3, column 4, and box 4.",
    "'6' を行3・列4・箱4 に記録した。": "Recorded '6' in row 3, column 4, and box 4.",
    "(3,5) は空マス。スキップする。": "(3,5) is an empty cell. Skip it.",
    "(3,6) は空マス。スキップする。": "(3,6) is an empty cell. Skip it.",
    "(3,7) は空マス。スキップする。": "(3,7) is an empty cell. Skip it.",
    "(3,8)='3'。行3・列8・箱5 を確認する。":
      "(3,8)='3'. Check row 3, column 8, and box 5.",
    "'3' を行3・列8・箱5 に記録した。": "Recorded '3' in row 3, column 8, and box 5.",
    "(4,0)='4'。行4・列0・箱3 を確認する。":
      "(4,0)='4'. Check row 4, column 0, and box 3.",
    "'4' を行4・列0・箱3 に記録した。": "Recorded '4' in row 4, column 0, and box 3.",
    "(4,1) は空マス。スキップする。": "(4,1) is an empty cell. Skip it.",
    "(4,2) は空マス。スキップする。": "(4,2) is an empty cell. Skip it.",
    "(4,3)='8'。行4・列3・箱4 を確認する。":
      "(4,3)='8'. Check row 4, column 3, and box 4.",
    "'8' を行4・列3・箱4 に記録した。": "Recorded '8' in row 4, column 3, and box 4.",
    "(4,4) は空マス。スキップする。": "(4,4) is an empty cell. Skip it.",
    "(4,5)='3'。行4・列5・箱4 を確認する。":
      "(4,5)='3'. Check row 4, column 5, and box 4.",
    "'3' を行4・列5・箱4 に記録した。": "Recorded '3' in row 4, column 5, and box 4.",
    "(4,6) は空マス。スキップする。": "(4,6) is an empty cell. Skip it.",
    "(4,7) は空マス。スキップする。": "(4,7) is an empty cell. Skip it.",
    "(4,8)='1'。行4・列8・箱5 を確認する。":
      "(4,8)='1'. Check row 4, column 8, and box 5.",
    "'1' を行4・列8・箱5 に記録した。": "Recorded '1' in row 4, column 8, and box 5.",
    "(5,0)='7'。行5・列0・箱3 を確認する。":
      "(5,0)='7'. Check row 5, column 0, and box 3.",
    "'7' を行5・列0・箱3 に記録した。": "Recorded '7' in row 5, column 0, and box 3.",
    "(5,1) は空マス。スキップする。": "(5,1) is an empty cell. Skip it.",
    "(5,2) は空マス。スキップする。": "(5,2) is an empty cell. Skip it.",
    "(5,3) は空マス。スキップする。": "(5,3) is an empty cell. Skip it.",
    "(5,4)='2'。行5・列4・箱4 を確認する。":
      "(5,4)='2'. Check row 5, column 4, and box 4.",
    "'2' を行5・列4・箱4 に記録した。": "Recorded '2' in row 5, column 4, and box 4.",
    "(5,5) は空マス。スキップする。": "(5,5) is an empty cell. Skip it.",
    "(5,6) は空マス。スキップする。": "(5,6) is an empty cell. Skip it.",
    "(5,7) は空マス。スキップする。": "(5,7) is an empty cell. Skip it.",
    "(5,8)='6'。行5・列8・箱5 を確認する。":
      "(5,8)='6'. Check row 5, column 8, and box 5.",
    "'6' を行5・列8・箱5 に記録した。": "Recorded '6' in row 5, column 8, and box 5.",
    "(6,0) は空マス。スキップする。": "(6,0) is an empty cell. Skip it.",
    "(6,1)='6'。行6・列1・箱6 を確認する。":
      "(6,1)='6'. Check row 6, column 1, and box 6.",
    "'6' を行6・列1・箱6 に記録した。": "Recorded '6' in row 6, column 1, and box 6.",
    "(6,2) は空マス。スキップする。": "(6,2) is an empty cell. Skip it.",
    "(6,3) は空マス。スキップする。": "(6,3) is an empty cell. Skip it.",
    "(6,4) は空マス。スキップする。": "(6,4) is an empty cell. Skip it.",
    "(6,5) は空マス。スキップする。": "(6,5) is an empty cell. Skip it.",
    "(6,6)='2'。行6・列6・箱8 を確認する。":
      "(6,6)='2'. Check row 6, column 6, and box 8.",
    "'2' を行6・列6・箱8 に記録した。": "Recorded '2' in row 6, column 6, and box 8.",
    "(6,7)='8'。行6・列7・箱8 を確認する。":
      "(6,7)='8'. Check row 6, column 7, and box 8.",
    "'8' を行6・列7・箱8 に記録した。": "Recorded '8' in row 6, column 7, and box 8.",
    "(6,8) は空マス。スキップする。": "(6,8) is an empty cell. Skip it.",
    "(7,0) は空マス。スキップする。": "(7,0) is an empty cell. Skip it.",
    "(7,1) は空マス。スキップする。": "(7,1) is an empty cell. Skip it.",
    "(7,2) は空マス。スキップする。": "(7,2) is an empty cell. Skip it.",
    "(7,3)='4'。行7・列3・箱7 を確認する。":
      "(7,3)='4'. Check row 7, column 3, and box 7.",
    "'4' を行7・列3・箱7 に記録した。": "Recorded '4' in row 7, column 3, and box 7.",
    "(7,4)='1'。行7・列4・箱7 を確認する。":
      "(7,4)='1'. Check row 7, column 4, and box 7.",
    "'1' を行7・列4・箱7 に記録した。": "Recorded '1' in row 7, column 4, and box 7.",
    "(7,5)='9'。行7・列5・箱7 を確認する。":
      "(7,5)='9'. Check row 7, column 5, and box 7.",
    "'9' を行7・列5・箱7 に記録した。": "Recorded '9' in row 7, column 5, and box 7.",
    "(7,6) は空マス。スキップする。": "(7,6) is an empty cell. Skip it.",
    "(7,7) は空マス。スキップする。": "(7,7) is an empty cell. Skip it.",
    "(7,8)='5'。行7・列8・箱8 を確認する。":
      "(7,8)='5'. Check row 7, column 8, and box 8.",
    "'5' を行7・列8・箱8 に記録した。": "Recorded '5' in row 7, column 8, and box 8.",
    "(8,0) は空マス。スキップする。": "(8,0) is an empty cell. Skip it.",
    "(8,1) は空マス。スキップする。": "(8,1) is an empty cell. Skip it.",
    "(8,2) は空マス。スキップする。": "(8,2) is an empty cell. Skip it.",
    "(8,3) は空マス。スキップする。": "(8,3) is an empty cell. Skip it.",
    "(8,4)='8'。行8・列4・箱7 を確認する。":
      "(8,4)='8'. Check row 8, column 4, and box 7.",
    "'8' を行8・列4・箱7 に記録した。": "Recorded '8' in row 8, column 4, and box 7.",
    "(8,5) は空マス。スキップする。": "(8,5) is an empty cell. Skip it.",
    "(8,6) は空マス。スキップする。": "(8,6) is an empty cell. Skip it.",
    "(8,7)='7'。行8・列7・箱8 を確認する。":
      "(8,7)='7'. Check row 8, column 7, and box 8.",
    "'7' を行8・列7・箱8 に記録した。": "Recorded '7' in row 8, column 7, and box 8.",
    "(8,8)='9'。行8・列8・箱8 を確認する。":
      "(8,8)='9'. Check row 8, column 8, and box 8.",
    "'9' を行8・列8・箱8 に記録した。": "Recorded '9' in row 8, column 8, and box 8.",
    "全マスを確認した。重複は無いので true。":
      "Checked all cells. No duplicates, so true.",
    "(0,7)='5'。行0・列7・箱2 を確認する。":
      "(0,7)='5'. Check row 0, column 7, and box 2.",
    "'5' はすでに行0にある。重複なので false。":
      "'5' is already in row 0. Duplicate, so false.",
    "(1,8)='5'。行1・列8・箱2 を確認する。":
      "(1,8)='5'. Check row 1, column 8, and box 2.",
    "'5' はすでに行1にある。重複なので false。":
      "'5' is already in row 1. Duplicate, so false.",
  },
  details: {},
};

