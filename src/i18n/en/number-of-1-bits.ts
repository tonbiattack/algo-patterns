import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the number-of-1-bits lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Number of 1 Bits",
  "summary": "View the integer in binary, check whether the least significant bit is 1 while shifting right, and count the number of 1s.",
  "pattern": "Bit scan — count the least significant bit",
  "problem": "Given a non-negative integer n, find how many bits are 1 when n is written in binary (the Hamming weight). Check each bit of the binary representation one by one and count them.",
  "inputSpec": "A non-negative integer n (0-255)",
  "outputSpec": "The number of 1 bits",
  "constraints": [
    "0 ≤ n ≤ 255",
    "The input is a base-10 integer"
  ],
  "applicability": [
    "You want to examine each digit of an integer as a binary bit in order.",
    "You can combine extracting the least significant bit (n & 1) with a right shift.",
    "If the bit width is fixed, you can count in a constant number of operations."
  ],
  "counterexamples": [
    "If you query the number of 1s many times, it is more efficient to build a table first (counting-bits).",
    "If you want to find something like the length of consecutive 1s across all 32 bits, a different scan is needed."
  ],
  "insight": "n & 1 extracts only the least significant bit. If it is 1, increase the count, then shift n one bit to the right and repeat the same thing to inspect every digit once.",
  "pitfalls": [
    "When n = 0, the loop is never entered and the answer is 0.",
    "A right shift discards the least significant bit. Be careful about the difference between arithmetic right shift and logical right shift (they are the same in this range).",
    "count += n & 1 means \"add 1 if it is 1, add 0 if it is 0\"."
  ],
  "tags": [
    "Bit Manipulation",
    "Shift",
    "Least Significant Bit"
  ],
  "presets": [
    "Basic (11)",
    "0",
    "All 1s (255)"
  ],
  "cases": [
    "0",
    "11 (1011)",
    "1",
    "255 (all 1s)"
  ],
  "complexityNote": "k is the bit width (up to 8 bits in this lesson). Each bit is examined once.",
  "bruteForceName": "Convert to a binary string and count",
  "bruteForce": "Build a binary string and count \"1\". Simple, but it uses extra memory to create the string.",
  "steps": {
    "1 の個数を 0 で初期化する": "Initialize the count of 1s to 0",
    "調べる値を n = 11 にする": "Set the value to examine to n = 11",
    "value = 11 は 0 より大きいので続ける": "value = 11 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 1 になる": "The least significant bit is 1. Add it to count, making it 1",
    "右へ 1 ビットずらして value = 5 にする": "Shift right by 1 bit to make value = 5",
    "value = 5 は 0 より大きいので続ける": "value = 5 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 2 になる": "The least significant bit is 1. Add it to count, making it 2",
    "右へ 1 ビットずらして value = 2 にする": "Shift right by 1 bit to make value = 2",
    "value = 2 は 0 より大きいので続ける": "value = 2 is greater than 0, so continue",
    "最下位ビットは 0。count に足して 2 になる": "The least significant bit is 0. Add it to count, making it 2",
    "右へ 1 ビットずらして value = 1 にする": "Shift right by 1 bit to make value = 1",
    "value = 1 は 0 より大きいので続ける": "value = 1 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 3 になる": "The least significant bit is 1. Add it to count, making it 3",
    "右へ 1 ビットずらして value = 0 にする": "Shift right by 1 bit to make value = 0",
    "value が 0 になったので終了。答えは 3": "value has become 0, so stop. The answer is 3",
    "調べる値を n = 0 にする": "Set the value to examine to n = 0",
    "value が 0 になったので終了。答えは 0": "value has become 0, so stop. The answer is 0",
    "調べる値を n = 255 にする": "Set the value to examine to n = 255",
    "value = 255 は 0 より大きいので続ける": "value = 255 is greater than 0, so continue",
    "右へ 1 ビットずらして value = 127 にする": "Shift right by 1 bit to make value = 127",
    "value = 127 は 0 より大きいので続ける": "value = 127 is greater than 0, so continue",
    "右へ 1 ビットずらして value = 63 にする": "Shift right by 1 bit to make value = 63",
    "value = 63 は 0 より大きいので続ける": "value = 63 is greater than 0, so continue",
    "右へ 1 ビットずらして value = 31 にする": "Shift right by 1 bit to make value = 31",
    "value = 31 は 0 より大きいので続ける": "value = 31 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 4 になる": "The least significant bit is 1. Add it to count, making it 4",
    "右へ 1 ビットずらして value = 15 にする": "Shift right by 1 bit to make value = 15",
    "value = 15 は 0 より大きいので続ける": "value = 15 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 5 になる": "The least significant bit is 1. Add it to count, making it 5",
    "右へ 1 ビットずらして value = 7 にする": "Shift right by 1 bit to make value = 7",
    "value = 7 は 0 より大きいので続ける": "value = 7 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 6 になる": "The least significant bit is 1. Add it to count, making it 6",
    "右へ 1 ビットずらして value = 3 にする": "Shift right by 1 bit to make value = 3",
    "value = 3 は 0 より大きいので続ける": "value = 3 is greater than 0, so continue",
    "最下位ビットは 1。count に足して 7 になる": "The least significant bit is 1. Add it to count, making it 7",
    "最下位ビットは 1。count に足して 8 になる": "The least significant bit is 1. Add it to count, making it 8",
    "value が 0 になったので終了。答えは 8": "value has become 0, so stop. The answer is 8",
    "調べる値を n = 1 にする": "Set the value to examine to n = 1",
    "value が 0 になったので終了。答えは 1": "value has become 0, so stop. The answer is 1"
  },
  "details": {
    "右シフトで最下位ビットが捨てられ、次の桁が最下位に来る。": "A right shift discards the least significant bit, and the next digit moves into the least significant position."
  }
}

