import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Letter Combinations of a Phone Number lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Letter Combinations of a Phone Number",
  "summary": "Expand all combinations by taking the Cartesian product of candidate letters for each digit in a phone keypad digit string.",
  "pattern": "Cartesian product of digit-to-letter mappings",
  "problem": "You are given a string of digits from 2 to 9. Each digit maps to letters on a phone keypad (2=abc, 3=def, 4=ghi, 5=jkl, 6=mno, 7=pqrs, 8=tuv, 9=wxyz).\n\nReturn all letter combinations that the digit string represents.",
  "inputSpec": "A string of digits 2–9 (e.g. \"23\"). Length is assumed to be 1–4.",
  "outputSpec": "List the combinations separated by spaces (e.g. ad ae af bd be bf cd ce cf).",
  "constraints": [
    "1 ≤ digits.length ≤ 4",
    "digits are only 2–9"
  ],
  "applicability": [
    "Each position has an independent set of candidates and you want to enumerate their Cartesian product.",
    "It can be solved either by iterative expansion or by DFS, expanding candidates digit by digit."
  ],
  "counterexamples": [
    "A constraint problem where candidates change dynamically depending on the input is not enough with a simple Cartesian product.",
    "If the number of combinations is large, the output itself explodes."
  ],
  "insight": "The candidates for the i-th digit do not depend on the results of the previous digits. So by expanding in order as \"all prefixes so far × letters of the current digit\", you can enumerate everything with no omissions and no duplicates.",
  "pitfalls": [
    "Digits 7 and 9 have 4 letters (pqrs, wxyz); assuming 3 letters is wrong.",
    "Match the handling of empty input (return an empty array) to the specification.",
    "The order is determined by \"digit order × letter order within each digit\"."
  ],
  "tags": [
    "Backtracking",
    "Cartesian Product",
    "String",
    "Enumeration"
  ],
  "presets": [
    "Basic",
    "1 digit",
    "4-letter key"
  ],
  "cases": [
    "Basic",
    "1 digit",
    "4-letter key",
    "Different 2 digits"
  ],
  "complexityNote": "n is the number of digits. Includes copying each combination of length n.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "数字列 \"23\" から作れる文字の組み合わせを列挙する。": "Enumerate the letter combinations that can be made from the digit string \"23\".",
    "空文字 \"\" から開始する。": "Start with the empty string \"\".",
    "数字 '2' (abc) を処理。既存の各接頭辞に 3 文字を付ける。": "Process digit '2' (abc). Append its 3 letters to each existing prefix.",
    "'2' を反映すると 3 個になる。": "After applying '2', there are 3 combinations.",
    "数字 '3' (def) を処理。既存の各接頭辞に 3 文字を付ける。": "Process digit '3' (def). Append its 3 letters to each existing prefix.",
    "'3' を反映すると 9 個になる。": "After applying '3', there are 9 combinations.",
    "全ての数字を処理した。9 通り。": "All digits have been processed. 9 combinations.",
    "数字列 \"2\" から作れる文字の組み合わせを列挙する。": "Enumerate the letter combinations that can be made from the digit string \"2\".",
    "全ての数字を処理した。3 通り。": "All digits have been processed. 3 combinations.",
    "数字列 \"79\" から作れる文字の組み合わせを列挙する。": "Enumerate the letter combinations that can be made from the digit string \"79\".",
    "数字 '7' (pqrs) を処理。既存の各接頭辞に 4 文字を付ける。": "Process digit '7' (pqrs). Append its 4 letters to each existing prefix.",
    "'7' を反映すると 4 個になる。": "After applying '7', there are 4 combinations.",
    "数字 '9' (wxyz) を処理。既存の各接頭辞に 4 文字を付ける。": "Process digit '9' (wxyz). Append its 4 letters to each existing prefix.",
    "'9' を反映すると 16 個になる。": "After applying '9', there are 16 combinations.",
    "全ての数字を処理した。16 通り。": "All digits have been processed. 16 combinations.",
    "数字列 \"34\" から作れる文字の組み合わせを列挙する。": "Enumerate the letter combinations that can be made from the digit string \"34\".",
    "'3' を反映すると 3 個になる。": "After applying '3', there are 3 combinations.",
    "数字 '4' (ghi) を処理。既存の各接頭辞に 3 文字を付ける。": "Process digit '4' (ghi). Append its 3 letters to each existing prefix.",
    "'4' を反映すると 9 個になる。": "After applying '4', there are 9 combinations."
  },
  "details": {}
}
