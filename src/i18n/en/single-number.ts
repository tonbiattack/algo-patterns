import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Single Number lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Single Number",
  "summary": "XORing all the numbers together cancels out the ones that appear twice, leaving the number that appears only once.",
  "pattern": "XOR",
  "problem": "You are given an array of integers. Exactly one value appears once, and every other value appears twice. Find the value that appears only once. We want to solve it in a single pass while using almost no extra memory.",
  "inputSpec": "A sequence of numbers (1–10 items, each value 0–63)",
  "outputSpec": "The value that appears only once",
  "constraints": [
    "Exactly one value appears an odd number of times (once)",
    "Every other value appears twice",
    "Extra memory is limited to a constant number of values"
  ],
  "applicability": [
    "You want to cancel out the same value when it appears an even number of times",
    "It can be solved by a fold that does not depend on order and is commutative and associative",
    "Only the parity (even/odd) of the occurrence count matters"
  ],
  "counterexamples": [
    "If two values both appear an odd number of times, XOR cannot narrow it down to one (you need a trick such as splitting by bit)",
    "If values appear \"three times each\", XOR does not cancel them out (count the remainder per bit instead)"
  ],
  "insight": "XOR returns to the original when applied with the same value again (a ^ a = 0, a ^ 0 = a). The result does not change if you reorder the values, so folding everything cancels the even-count values and leaves only the odd-count value.",
  "pitfalls": [
    "XOR is addition without carry. Think about each bit independently",
    "If the assumption \"appears twice\" breaks, the answer changes. Validating the input matters"
  ],
  "tags": [
    "Bit manipulation",
    "XOR",
    "Number of trials"
  ],
  "presets": [
    "Basic",
    "Just one element",
    "Larger"
  ],
  "cases": [
    "Just one element",
    "Small",
    "Basic",
    "0 remains"
  ],
  "complexityNote": "Counting with a Map uses O(n) space. XOR uses constant space.",
  "bruteForceName": "Count occurrences with a Map",
  "bruteForce": "Count how many times each value appears and look for the one that appears once. The time is the same, but it uses memory proportional to the number of distinct values.",
  "steps": {
    "acc を 0 で初期化": "Initialize acc to 0",
    "1 個目 4 を取り出す": "Take the 1st value, 4",
    "acc = 0 XOR 4 = 4（0b000100）": "acc = 0 XOR 4 = 4 (0b000100)",
    "2 個目 1 を取り出す": "Take the 2nd value, 1",
    "acc = 4 XOR 1 = 5（0b000101）": "acc = 4 XOR 1 = 5 (0b000101)",
    "3 個目 2 を取り出す": "Take the 3rd value, 2",
    "acc = 5 XOR 2 = 7（0b000111）": "acc = 5 XOR 2 = 7 (0b000111)",
    "4 個目 1 を取り出す": "Take the 4th value, 1",
    "acc = 7 XOR 1 = 6（0b000110）": "acc = 7 XOR 1 = 6 (0b000110)",
    "5 個目 2 を取り出す": "Take the 5th value, 2",
    "acc = 6 XOR 2 = 4（0b000100）": "acc = 6 XOR 2 = 4 (0b000100)",
    "残った acc が 1 回だけ現れた値": "The remaining acc is the value that appeared only once",
    "1 個目 7 を取り出す": "Take the 1st value, 7",
    "acc = 0 XOR 7 = 7（0b000111）": "acc = 0 XOR 7 = 7 (0b000111)",
    "1 個目 5 を取り出す": "Take the 1st value, 5",
    "acc = 0 XOR 5 = 5（0b000101）": "acc = 0 XOR 5 = 5 (0b000101)",
    "2 個目 5 を取り出す": "Take the 2nd value, 5",
    "acc = 5 XOR 5 = 0（0b000000）": "acc = 5 XOR 5 = 0 (0b000000)",
    "3 個目 9 を取り出す": "Take the 3rd value, 9",
    "acc = 0 XOR 9 = 9（0b001001）": "acc = 0 XOR 9 = 9 (0b001001)",
    "1 個目 2 を取り出す": "Take the 1st value, 2",
    "acc = 0 XOR 2 = 2（0b000010）": "acc = 0 XOR 2 = 2 (0b000010)",
    "2 個目 2 を取り出す": "Take the 2nd value, 2",
    "acc = 2 XOR 2 = 0（0b000000）": "acc = 2 XOR 2 = 0 (0b000000)",
    "3 個目 1 を取り出す": "Take the 3rd value, 1",
    "acc = 0 XOR 1 = 1（0b000001）": "acc = 0 XOR 1 = 1 (0b000001)",
    "1 個目 0 を取り出す": "Take the 1st value, 0",
    "acc = 0 XOR 0 = 0（0b000000）": "acc = 0 XOR 0 = 0 (0b000000)",
    "3 個目 5 を取り出す": "Take the 3rd value, 5"
  },
  "details": {
    "同じ値をもう一度 XOR すると 0 に戻る。順序は結果に影響しない。": "XORing the same value again returns to 0. Order does not affect the result."
  }
}
