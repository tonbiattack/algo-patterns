import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the sum-of-two-integers lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Sum of Two Integers (Adder)",
  "summary": "Use XOR to produce a sum without carries, move the carry (AND shifted left) into b, and repeat until there is no carry left.",
  "pattern": "Bit manipulation — XOR and carry",
  "problem": "Given two integers a, b, compute and return a + b without using + or -. Handle carries by repeating bit operations.",
  "inputSpec": "Two comma-separated integers a, b (-50 to 50)",
  "outputSpec": "The result of a + b",
  "constraints": [
    "-50 ≤ a, b ≤ 50",
    "Do not use the + and - operators (compute with bit operations)"
  ],
  "applicability": [
    "You can decompose addition into \"per-bit sum (XOR)\" and \"carry (AND<<1)\".",
    "Repeating until the carry becomes 0 makes the result final.",
    "It is exactly the idea of a half adder / full adder in logic circuits."
  ],
  "counterexamples": [
    "Depending on the language, you need to be careful about the bit representation of negative numbers (two's complement) and integer width (Python has arbitrary precision, so a mask is needed).",
    "This method cannot be used for floating-point addition."
  ],
  "insight": "a ^ b is the per-bit sum ignoring carries. a & b is where both bits are 1 and a carry occurs, and shifting it left by one becomes the carry into the next bit. Once the carry b becomes 0, the XOR result is the final sum.",
  "pitfalls": [
    "Update a and b at the same time. Compute carry first, then update a and b.",
    "Stop when b becomes 0. The loop continues until the carry disappears.",
    "JavaScript bit operations convert values to 32-bit integers, so it works safely in this range."
  ],
  "tags": [
    "Bit Manipulation",
    "XOR",
    "AND",
    "Adder"
  ],
  "presets": [
    "Basic (5, 3)",
    "No carry (2, 1)",
    "Negative (-4, -5)"
  ],
  "cases": [
    "Basic (5, 3)",
    "No carry (2, 1)",
    "Negative (-4, -5)",
    "Zero (0, 0)"
  ],
  "complexityNote": "For 32-bit integers, carry propagation converges in at most 32 iterations.",
  "bruteForceName": "Count by increment/decrement",
  "bruteForce": "If b is positive, do +1 to a b times; if negative, do -1. This uses +/- so it violates this problem's constraints, but the idea is simple.",
  "steps": {
    "carry を 0 で初期化する": "Initialize carry to 0",
    "b = 3 は 0 ではないので繰り返す（1 回目）": "b = 3 is not 0, so repeat (1st time)",
    "carry = (a & b) << 1 = 2": "carry = (a & b) << 1 = 2",
    "a = a ^ b = 5 ^ 3 = 6": "a = a ^ b = 5 ^ 3 = 6",
    "b = carry = 2（次のループで繰り上がりを足す）": "b = carry = 2 (add the carry in the next loop)",
    "b = 2 は 0 ではないので繰り返す（2 回目）": "b = 2 is not 0, so repeat (2nd time)",
    "carry = (a & b) << 1 = 4": "carry = (a & b) << 1 = 4",
    "a = a ^ b = 6 ^ 2 = 4": "a = a ^ b = 6 ^ 2 = 4",
    "b = carry = 4（次のループで繰り上がりを足す）": "b = carry = 4 (add the carry in the next loop)",
    "b = 4 は 0 ではないので繰り返す（3 回目）": "b = 4 is not 0, so repeat (3rd time)",
    "carry = (a & b) << 1 = 8": "carry = (a & b) << 1 = 8",
    "a = a ^ b = 4 ^ 4 = 0": "a = a ^ b = 4 ^ 4 = 0",
    "b = carry = 8（次のループで繰り上がりを足す）": "b = carry = 8 (add the carry in the next loop)",
    "（同じ計算を繰り返して繰り上がりを伝播する）": "(Repeat the same calculation to propagate the carry)",
    "b が 0 になったので a = 8 が答え": "b has become 0, so a = 8 is the answer",
    "b = 1 は 0 ではないので繰り返す（1 回目）": "b = 1 is not 0, so repeat (1st time)",
    "carry = (a & b) << 1 = 0": "carry = (a & b) << 1 = 0",
    "a = a ^ b = 2 ^ 1 = 3": "a = a ^ b = 2 ^ 1 = 3",
    "b = carry = 0（次のループで繰り上がりを足す）": "b = carry = 0 (add the carry in the next loop)",
    "b が 0 になったので a = 3 が答え": "b has become 0, so a = 3 is the answer",
    "b = -5 は 0 ではないので繰り返す（1 回目）": "b = -5 is not 0, so repeat (1st time)",
    "carry = (a & b) << 1 = -16": "carry = (a & b) << 1 = -16",
    "a = a ^ b = -4 ^ -5 = 7": "a = a ^ b = -4 ^ -5 = 7",
    "b = carry = -16（次のループで繰り上がりを足す）": "b = carry = -16 (add the carry in the next loop)",
    "b = -16 は 0 ではないので繰り返す（2 回目）": "b = -16 is not 0, so repeat (2nd time)",
    "a = a ^ b = 7 ^ -16 = -9": "a = a ^ b = 7 ^ -16 = -9",
    "b が 0 になったので a = -9 が答え": "b has become 0, so a = -9 is the answer",
    "b が 0 になったので a = 0 が答え": "b has become 0, so a = 0 is the answer"
  },
  "details": {
    "AND で繰り上がりが発生する桁を見つけ、左に 1 つずらす。": "Use AND to find the digits where a carry occurs, and shift them left by one.",
    "XOR は同じ桁が違うと 1、同じだと 0。繰り上がりを無視した足し算。": "XOR is 1 when the bits differ and 0 when they are the same. It is addition ignoring carries.",
    "負数は 2 の補数表現で上位ビットが 1 のため、繰り上がりが伝播して収束まで回数がかかることがある。": "Because negative numbers are represented in two's complement with upper bits set to 1, carry propagation can take many iterations before it converges.",
    "5 + 3 = 8": "5 + 3 = 8",
    "2 + 1 = 3": "2 + 1 = 3",
    "-4 + -5 = -9": "-4 + -5 = -9",
    "0 + 0 = 0": "0 + 0 = 0"
  }
}
