import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Word Search lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Word Search",
  "summary": "Run 4-direction DFS from each cell as a start, using a visited flag to prevent reusing the same cell while checking whether the word exists.",
  "pattern": "Grid DFS + visited management",
  "problem": "You are given an m x n character grid and a word. Determine whether you can form the word by moving through adjacent cells up, down, left, and right. The same cell can be used only once.",
  "inputSpec": "The grid from the first line onward (each row is space/comma-separated single English letters), and the word on the last line.",
  "outputSpec": "\"true\" if it exists, otherwise \"false\".",
  "constraints": [
    "1 <= rows, cols <= 6 (for visualization)",
    "1 <= word.length <= 10",
    "Uppercase English letters"
  ],
  "applicability": [
    "Path-building search problems on a grid where reusing the same cell is forbidden.",
    "When backtracking that can prune at the point of partial mismatch is effective."
  ],
  "counterexamples": [
    "If the same cell may be used any number of times, the visited management changes.",
    "If there are many words, Trie + DFS (Word Search II) is more appropriate."
  ],
  "insight": "DFS only checks whether \"the current cell matches the next character\". If it matches, mark it visited and move in 4 directions; if it fails, unmark it and go back. Marking and unmarking visited is the core of backtracking.",
  "pitfalls": [
    "Forgetting to restore visited blocks a correct solution on another path.",
    "Doing boundary checks and visited checks after the match check causes bugs.",
    "Trying only cells that match the first character as starting points reduces wasted work."
  ],
  "tags": [
    "backtracking",
    "grid",
    "dfs"
  ],
  "presets": [
    "Exists",
    "Does not exist"
  ],
  "cases": [
    "Exists",
    "Does not exist",
    "Short word"
  ],
  "complexityNote": "R,C=grid size, L=word length. Recursion depth is L.",
  "bruteForceName": "Exhaustive search of all paths",
  "bruteForce": "Try all paths of length L from each cell. No pruning, but this is the basic form of the problem itself.",
  "steps": {
    "グリッドと単語 \"ABCCED\" を読む。各マスから DFS で隣接4方向へ探索する。": "Read the grid and the word \"ABCCED\". From each cell, explore 4 adjacent directions with DFS.",
    "開始候補 (0,0)='A' から探索を試す。": "Try searching from start candidate (0,0)='A'.",
    "(0,0)='A' が一致。訪問済みにして次の文字 'B' を探す。": "(0,0)='A' matches. Mark it visited and look for the next character 'B'.",
    "(1,0)='S' は期待 'B' と不一致。戻る。": "(1,0)='S' does not match expected 'B'. Go back.",
    "(0,1)='B' が一致。訪問済みにして次の文字 'C' を探す。": "(0,1)='B' matches. Mark it visited and look for the next character 'C'.",
    "(1,1)='F' は期待 'C' と不一致。戻る。": "(1,1)='F' does not match expected 'C'. Go back.",
    "(0,2)='C' が一致。訪問済みにして次の文字 'C' を探す。": "(0,2)='C' matches. Mark it visited and look for the next character 'C'.",
    "(1,2)='C' が一致。訪問済みにして次の文字 'E' を探す。": "(1,2)='C' matches. Mark it visited and look for the next character 'E'.",
    "(2,2)='E' が一致。訪問済みにして次の文字 'D' を探す。": "(2,2)='E' matches. Mark it visited and look for the next character 'D'.",
    "(2,3)='E' は期待 'D' と不一致。戻る。": "(2,3)='E' does not match expected 'D'. Go back.",
    "(2,1)='D' が一致。訪問済みにして次の文字 '(end)' を探す。": "(2,1)='D' matches. Mark it visited and look for the next character '(end)'.",
    "単語の全文字を一致できた。\"ABCCED\" は存在する。": "All characters of the word matched. \"ABCCED\" exists.",
    "グリッドと単語 \"ABCB\" を読む。各マスから DFS で隣接4方向へ探索する。": "Read the grid and the word \"ABCB\". From each cell, explore 4 adjacent directions with DFS.",
    "(0,2)='C' が一致。訪問済みにして次の文字 'B' を探す。": "(0,2)='C' matches. Mark it visited and look for the next character 'B'.",
    "(1,2)='C' は期待 'B' と不一致。戻る。": "(1,2)='C' does not match expected 'B'. Go back.",
    "(0,3)='E' は期待 'B' と不一致。戻る。": "(0,3)='E' does not match expected 'B'. Go back.",
    "(0,2) からは \"ABCB\" を完成できない。訪問を外してバックトラック。": "Cannot complete \"ABCB\" from (0,2). Unmark visited and backtrack.",
    "(0,1) からは \"ABCB\" を完成できない。訪問を外してバックトラック。": "Cannot complete \"ABCB\" from (0,1). Unmark visited and backtrack.",
    "(0,0) からは \"ABCB\" を完成できない。訪問を外してバックトラック。": "Cannot complete \"ABCB\" from (0,0). Unmark visited and backtrack.",
    "開始候補 (2,0)='A' から探索を試す。": "Try searching from start candidate (2,0)='A'.",
    "(2,0)='A' が一致。訪問済みにして次の文字 'B' を探す。": "(2,0)='A' matches. Mark it visited and look for the next character 'B'.",
    "(2,1)='D' は期待 'B' と不一致。戻る。": "(2,1)='D' does not match expected 'B'. Go back.",
    "(2,0) からは \"ABCB\" を完成できない。訪問を外してバックトラック。": "Cannot complete \"ABCB\" from (2,0). Unmark visited and backtrack.",
    "全ての開始点を試しても \"ABCB\" は見つからなかった。": "Tried every starting point, but \"ABCB\" was not found.",
    "グリッドと単語 \"AD\" を読む。各マスから DFS で隣接4方向へ探索する。": "Read the grid and the word \"AD\". From each cell, explore 4 adjacent directions with DFS.",
    "(0,0)='A' が一致。訪問済みにして次の文字 'D' を探す。": "(0,0)='A' matches. Mark it visited and look for the next character 'D'.",
    "(1,0)='C' は期待 'D' と不一致。戻る。": "(1,0)='C' does not match expected 'D'. Go back.",
    "(0,1)='B' は期待 'D' と不一致。戻る。": "(0,1)='B' does not match expected 'D'. Go back.",
    "(0,0) からは \"AD\" を完成できない。訪問を外してバックトラック。": "Cannot complete \"AD\" from (0,0). Unmark visited and backtrack.",
    "全ての開始点を試しても \"AD\" は見つからなかった。": "Tried every starting point, but \"AD\" was not found."
  },
  "details": {}
}
