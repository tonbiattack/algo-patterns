import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Reverse Bits lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Reverse Bits",
  "summary": "Take the lowest bits of a 32-bit integer one by one and append them to the end of result, reversing the whole bit order.",
  "pattern": "Bit scan — extract and accumulate",
  "problem": "You are given a 32-bit unsigned integer n. Return the value obtained by reversing the bit string of n as a base-10 integer. In the reversal, the least significant bit moves to the position of the most significant bit.",
  "inputSpec": "A 32-bit unsigned integer n (0–4294967295)",
  "outputSpec": "The base-10 integer after reversing the bits",
  "constraints": [
    "The input is treated as a 32-bit unsigned integer",
    "The output is also a 32-bit unsigned integer"
  ],
  "applicability": [
    "You want to reverse the order of a fixed-width bit string.",
    "You can extract the least significant bit and accumulate by left-shifting the result.",
    "It can be handled deterministically in a fixed loop of 32 iterations."
  ],
  "counterexamples": [
    "For a variable-length bit string whose width is unknown, you must decide separately how many bits to reverse.",
    "It is different from reversing base-10 digits (Reverse Integer)."
  ],
  "insight": "Extract one least significant bit from n, add it to the end of result, and keep extending result to the left. Repeating this 32 times places the first bit taken from n (its least significant bit) at the most significant position of result, reversing the whole value.",
  "pitfalls": [
    "You must process all 32 bits. Leading zeros also move to the end after reversal.",
    "In JavaScript, >> is a signed shift and >>> is an unsigned shift. To treat it as an unsigned integer, normalize with >>> 0.",
    "n is shifted right while result is shifted left, so don't mix up their roles."
  ],
  "tags": [
    "Bit manipulation",
    "Shift",
    "32-bit"
  ],
  "presets": [
    "Example (43261596)",
    "1",
    "0"
  ],
  "cases": [
    "Example (43261596)",
    "0",
    "1",
    "4294967295 (all ones)"
  ],
  "complexityNote": "A fixed loop of 32 iterations. Constant time, independent of input size.",
  "bruteForceName": "Convert to a string and reverse it",
  "bruteForce": "Convert to a 32-character binary string, reverse it, and convert back to a number. Easy to understand, but it creates a string.",
  "steps": {
    "result を 0 で初期化する": "Initialize result to 0",
    "1 回目: n の最下位ビット 0 を取り出す": "Iteration 1: extract the least significant bit 0 of n",
    "result を左シフトして 0 を足す: 0 → 0": "Left-shift result and add 0: 0 → 0",
    "2 回目: n の最下位ビット 0 を取り出す": "Iteration 2: extract the least significant bit 0 of n",
    "3 回目: n の最下位ビット 1 を取り出す": "Iteration 3: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 0 → 1": "Left-shift result and add 1: 0 → 1",
    "4 回目: n の最下位ビット 1 を取り出す": "Iteration 4: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 1 → 3": "Left-shift result and add 1: 1 → 3",
    "5 回目: n の最下位ビット 1 を取り出す": "Iteration 5: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 3 → 7": "Left-shift result and add 1: 3 → 7",
    "8 回目: n の最下位ビット 1 を取り出す": "Iteration 8: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 28 → 57": "Left-shift result and add 1: 28 → 57",
    "10 回目: n の最下位ビット 1 を取り出す": "Iteration 10: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 114 → 229": "Left-shift result and add 1: 114 → 229",
    "11 回目: n の最下位ビット 1 を取り出す": "Iteration 11: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 229 → 459": "Left-shift result and add 1: 229 → 459",
    "12 回目: n の最下位ビット 1 を取り出す": "Iteration 12: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 459 → 919": "Left-shift result and add 1: 459 → 919",
    "13 回目: n の最下位ビット 1 を取り出す": "Iteration 13: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 919 → 1839": "Left-shift result and add 1: 919 → 1839",
    "32 回目: n の最下位ビット 0 を取り出す": "Iteration 32: extract the least significant bit 0 of n",
    "result を左シフトして 0 を足す: 482088096 → 964176192": "Left-shift result and add 0: 482088096 → 964176192",
    "32 回終わったので反転結果 964176192 を返す": "All 32 iterations are done, so return the reversed result 964176192",
    "1 回目: n の最下位ビット 1 を取り出す": "Iteration 1: extract the least significant bit 1 of n",
    "result を左シフトして 0 を足す: 1 → 2": "Left-shift result and add 0: 1 → 2",
    "3 回目: n の最下位ビット 0 を取り出す": "Iteration 3: extract the least significant bit 0 of n",
    "result を左シフトして 0 を足す: 2 → 4": "Left-shift result and add 0: 2 → 4",
    "4 回目: n の最下位ビット 0 を取り出す": "Iteration 4: extract the least significant bit 0 of n",
    "result を左シフトして 0 を足す: 4 → 8": "Left-shift result and add 0: 4 → 8",
    "result を左シフトして 0 を足す: 1073741824 → 2147483648": "Left-shift result and add 0: 1073741824 → 2147483648",
    "32 回終わったので反転結果 2147483648 を返す": "All 32 iterations are done, so return the reversed result 2147483648",
    "32 回終わったので反転結果 0 を返す": "All 32 iterations are done, so return the reversed result 0",
    "2 回目: n の最下位ビット 1 を取り出す": "Iteration 2: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 7 → 15": "Left-shift result and add 1: 7 → 15",
    "result を左シフトして 1 を足す: 15 → 31": "Left-shift result and add 1: 15 → 31",
    "6 回目: n の最下位ビット 1 を取り出す": "Iteration 6: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 31 → 63": "Left-shift result and add 1: 31 → 63",
    "7 回目: n の最下位ビット 1 を取り出す": "Iteration 7: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 63 → 127": "Left-shift result and add 1: 63 → 127",
    "result を左シフトして 1 を足す: 127 → 255": "Left-shift result and add 1: 127 → 255",
    "9 回目: n の最下位ビット 1 を取り出す": "Iteration 9: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 255 → 511": "Left-shift result and add 1: 255 → 511",
    "result を左シフトして 1 を足す: 511 → 1023": "Left-shift result and add 1: 511 → 1023",
    "32 回目: n の最下位ビット 1 を取り出す": "Iteration 32: extract the least significant bit 1 of n",
    "result を左シフトして 1 を足す: 2147483647 → 4294967295": "Left-shift result and add 1: 2147483647 → 4294967295",
    "32 回終わったので反転結果 4294967295 を返す": "All 32 iterations are done, so return the reversed result 4294967295"
  },
  "details": {
    "最初に取り出した n の最下位ビットが、繰り返すほど result の上位へ移動する。": "The least significant bit of n extracted first moves to higher positions in result with each iteration.",
    "0b00000010100101000001111010011100 → 0b00111001011110000010100101000000": "0b00000010100101000001111010011100 → 0b00111001011110000010100101000000",
    "0b00000000000000000000000000000001 → 0b10000000000000000000000000000000": "0b00000000000000000000000000000001 → 0b10000000000000000000000000000000",
    "0b00000000000000000000000000000000 → 0b00000000000000000000000000000000": "0b00000000000000000000000000000000 → 0b00000000000000000000000000000000",
    "0b11111111111111111111111111111111 → 0b11111111111111111111111111111111": "0b11111111111111111111111111111111 → 0b11111111111111111111111111111111"
  }
}



