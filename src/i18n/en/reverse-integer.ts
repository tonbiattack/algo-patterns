import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Reverse Integer",
  summary:
    "Extract the last digit with %10 and build up the result. Return 0 if it exceeds the 32-bit range.",
  pattern: "Digit extraction — %10 and /10",
  problem:
    "You are given a 32-bit signed integer x. Return x with its digits reversed. If reversing x causes the value to go outside the signed 32-bit integer range [-2^31, 2^31 - 1], return 0.",
  inputSpec: "A 32-bit signed integer x",
  outputSpec: "The integer with digits reversed (0 on overflow)",
  constraints: [
    "-2^31 ≤ x ≤ 2^31 - 1",
    "The reversed result must also fit within the signed 32-bit integer range (return 0 if it exceeds it)",
  ],
  applicability: [
    "You can repeatedly extract the last digit with % 10 and drop it with / 10",
    "You want to detect overflow in advance while building up the result",
    "Keep the sign as-is and reverse only the digits",
  ],
  counterexamples: [
    "Reversing as a string requires separate handling of the sign and leading zeros (integer arithmetic is more straightforward)",
    "For large integers beyond 64 bits, you also need to be careful about the language's integer type",
  ],
  insight:
    "x % 10 gives the last digit, and x / 10 drops it. result = result * 10 + digit builds the number in reverse order. If result exceeds 214748364 (or goes below it on the negative side), adding the next digit will overflow 32 bits, so return 0.",
  pitfalls: [
    "Perform the overflow check before accumulating, not after",
    "The behavior of % for negative numbers differs by language (JavaScript/Go are signed, Python is non-negative). This lesson follows JavaScript behavior",
    "Handle edge values like x = -2147483648 correctly",
  ],
  tags: ["Integer", "Overflow", "Digit Manipulation"],
  presets: ["Basic (123)", "Negative (-123)", "Trailing zero (120)"],
  cases: [
    "Basic (123)",
    "Negative (-123)",
    "Trailing zero (120)",
    "Overflow (1534236469)",
  ],
  complexityNote:
    "d is the number of digits (at most 10). Each digit is processed once.",
  bruteForceName: "String reversal + conversion",
  bruteForce:
    "Convert to a string, reverse it, convert back to a number, and check the range. Easy to implement, but involves string operations.",
  steps: {
    "result を 0 で初期化する": "Initialize result to 0",
    "n = 123 から桁を取り出していく": "Extract digits from n = 123",
    "末尾桁 digit = 123 % 10 = 3": "Last digit digit = 123 % 10 = 3",
    "n を 10 で割って末尾を捨てる: n = 12":
      "Divide n by 10 to drop the last digit: n = 12",
    "result = 0 * 10 + (3) = 3": "result = 0 * 10 + (3) = 3",
    "末尾桁 digit = 12 % 10 = 2": "Last digit digit = 12 % 10 = 2",
    "n を 10 で割って末尾を捨てる: n = 1":
      "Divide n by 10 to drop the last digit: n = 1",
    "result = 3 * 10 + (2) = 32": "result = 3 * 10 + (2) = 32",
    "末尾桁 digit = 1 % 10 = 1": "Last digit digit = 1 % 10 = 1",
    "n を 10 で割って末尾を捨てる: n = 0":
      "Divide n by 10 to drop the last digit: n = 0",
    "result = 32 * 10 + (1) = 321": "result = 32 * 10 + (1) = 321",
    "すべての桁を処理した。答えは 321":
      "All digits have been processed. The answer is 321",
    "n = -123 から桁を取り出していく": "Extract digits from n = -123",
    "末尾桁 digit = -123 % 10 = -3": "Last digit digit = -123 % 10 = -3",
    "n を 10 で割って末尾を捨てる: n = -12":
      "Divide n by 10 to drop the last digit: n = -12",
    "result = 0 * 10 + (-3) = -3": "result = 0 * 10 + (-3) = -3",
    "末尾桁 digit = -12 % 10 = -2": "Last digit digit = -12 % 10 = -2",
    "n を 10 で割って末尾を捨てる: n = -1":
      "Divide n by 10 to drop the last digit: n = -1",
    "result = -3 * 10 + (-2) = -32": "result = -3 * 10 + (-2) = -32",
    "末尾桁 digit = -1 % 10 = -1": "Last digit digit = -1 % 10 = -1",
    "result = -32 * 10 + (-1) = -321": "result = -32 * 10 + (-1) = -321",
    "すべての桁を処理した。答えは -321":
      "All digits have been processed. The answer is -321",
    "n = 120 から桁を取り出していく": "Extract digits from n = 120",
    "末尾桁 digit = 120 % 10 = 0": "Last digit digit = 120 % 10 = 0",
    "result = 0 * 10 + (0) = 0": "result = 0 * 10 + (0) = 0",
    "result = 0 * 10 + (2) = 2": "result = 0 * 10 + (2) = 2",
    "result = 2 * 10 + (1) = 21": "result = 2 * 10 + (1) = 21",
    "すべての桁を処理した。答えは 21":
      "All digits have been processed. The answer is 21",
    "n = 1534236469 から桁を取り出していく":
      "Extract digits from n = 1534236469",
    "末尾桁 digit = 1534236469 % 10 = 9":
      "Last digit digit = 1534236469 % 10 = 9",
    "n を 10 で割って末尾を捨てる: n = 153423646":
      "Divide n by 10 to drop the last digit: n = 153423646",
    "result = 0 * 10 + (9) = 9": "result = 0 * 10 + (9) = 9",
    "末尾桁 digit = 153423646 % 10 = 6":
      "Last digit digit = 153423646 % 10 = 6",
    "n を 10 で割って末尾を捨てる: n = 15342364":
      "Divide n by 10 to drop the last digit: n = 15342364",
    "result = 9 * 10 + (6) = 96": "result = 9 * 10 + (6) = 96",
    "末尾桁 digit = 15342364 % 10 = 4":
      "Last digit digit = 15342364 % 10 = 4",
    "n を 10 で割って末尾を捨てる: n = 1534236":
      "Divide n by 10 to drop the last digit: n = 1534236",
    "result = 96 * 10 + (4) = 964": "result = 96 * 10 + (4) = 964",
    "末尾桁 digit = 1534236 % 10 = 6": "Last digit digit = 1534236 % 10 = 6",
    "n を 10 で割って末尾を捨てる: n = 153423":
      "Divide n by 10 to drop the last digit: n = 153423",
    "result = 964 * 10 + (6) = 9646": "result = 964 * 10 + (6) = 9646",
    "末尾桁 digit = 153423 % 10 = 3": "Last digit digit = 153423 % 10 = 3",
    "n を 10 で割って末尾を捨てる: n = 15342":
      "Divide n by 10 to drop the last digit: n = 15342",
    "result = 9646 * 10 + (3) = 96463": "result = 9646 * 10 + (3) = 96463",
    "末尾桁 digit = 15342 % 10 = 2": "Last digit digit = 15342 % 10 = 2",
    "n を 10 で割って末尾を捨てる: n = 1534":
      "Divide n by 10 to drop the last digit: n = 1534",
    "result = 96463 * 10 + (2) = 964632":
      "result = 96463 * 10 + (2) = 964632",
    "末尾桁 digit = 1534 % 10 = 4": "Last digit digit = 1534 % 10 = 4",
    "n を 10 で割って末尾を捨てる: n = 153":
      "Divide n by 10 to drop the last digit: n = 153",
    "result = 964632 * 10 + (4) = 9646324":
      "result = 964632 * 10 + (4) = 9646324",
    "末尾桁 digit = 153 % 10 = 3": "Last digit digit = 153 % 10 = 3",
    "n を 10 で割って末尾を捨てる: n = 15":
      "Divide n by 10 to drop the last digit: n = 15",
    "result = 9646324 * 10 + (3) = 96463243":
      "result = 9646324 * 10 + (3) = 96463243",
    "末尾桁 digit = 15 % 10 = 5": "Last digit digit = 15 % 10 = 5",
    "result = 96463243 * 10 + (5) = 964632435":
      "result = 96463243 * 10 + (5) = 964632435",
    "result = 964632435 は範囲外になるので 0 を返す":
      "result = 964632435 is out of range, so return 0",
  },
  details: {
    "末尾から取った桁を先頭側に積み上げると反転になる。":
      "Building digits taken from the end onto the front produces the reversal.",
    "result * 10 + digit が [-2^31, 2^31-1] = [-2147483648, 2147483647] を超える。":
      "result * 10 + digit would exceed [-2^31, 2^31-1] = [-2147483648, 2147483647].",
  },
};

