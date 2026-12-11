import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Euclidean Algorithm lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Euclidean Algorithm",
  "summary": "Find the greatest common divisor of two integers a, b by repeatedly applying gcd(a,b)=gcd(b,a mod b) until the remainder becomes 0.",
  "pattern": "Math / number theory",
  "problem": "Given integers a, b >= 0 (not both 0 at the same time), return the greatest common divisor gcd(a,b) of a and b. Negative numbers are not handled (if signed values are needed, take the absolute value first and then apply this).",
  "inputSpec": "a, b (two comma-separated integers). a>=0, b>=0, at least one of a and b is >= 1. Each value is at most 10^9.",
  "outputSpec": "The greatest common divisor (a single integer).",
  "constraints": [
    "0 <= a, b <= 10^9",
    "a and b are not both 0",
    "Negative numbers are not input (normalize to non-negative first if needed)"
  ],
  "applicability": [
    "When you want the greatest common divisor of two numbers, to reduce a fraction, or to compute the least common multiple lcm(a,b)=a/gcd(a,b)*b.",
    "When you want to know the common step size for normalizing fractions or for lattice/period problems.",
    "When using it as the basis for the extended Euclidean algorithm (linear Diophantine equations)."
  ],
  "counterexamples": [
    "When you want a property of three or more numbers at once, you need to fold them pairwise or use another method.",
    "When you need the prime factorization itself, gcd alone is not enough."
  ],
  "insight": "For the remainder r when a is divided by b, the common divisors of a and b are exactly the same as the common divisors of b and r. Therefore gcd(a,b)=gcd(b,a mod b) holds, and the value of a at the point when b becomes 0 is the answer. The values shrink rapidly, and the number of divisions is at most O(log min(a,b)).",
  "pitfalls": [
    "When both a and b are 0, gcd is undefined, so reject it as input.",
    "Taking the remainder when b is 0 causes division by zero. Prevent it with the while condition.",
    "In language implementations that allow negative numbers, the sign of the remainder can be language-dependent. Normalize to non-negative before passing."
  ],
  "tags": [
    "math",
    "gcd",
    "euclid"
  ],
  "presets": [
    "Basic",
    "Coprime",
    "One is 0"
  ],
  "cases": [
    "Basic",
    "Coprime",
    "One is 0",
    "Same value"
  ],
  "complexityNote": "",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "a=48, b=18 から開始します": "Start with a=48, b=18.",
    "b=18 は 0 ではないのでループを続けます": "b=18 is not 0, so continue the loop.",
    "r = a % b = 48 % 18 = 12": "r = a % b = 48 % 18 = 12.",
    "a を b の値 18 に更新します": "Update a to the value of b, 18.",
    "b を r の値 12 に更新します": "Update b to the value of r, 12.",
    "b=12 は 0 ではないのでループを続けます": "b=12 is not 0, so continue the loop.",
    "r = a % b = 18 % 12 = 6": "r = a % b = 18 % 12 = 6.",
    "a を b の値 12 に更新します": "Update a to the value of b, 12.",
    "b を r の値 6 に更新します": "Update b to the value of r, 6.",
    "b=6 は 0 ではないのでループを続けます": "b=6 is not 0, so continue the loop.",
    "r = a % b = 12 % 6 = 0": "r = a % b = 12 % 6 = 0.",
    "a を b の値 6 に更新します": "Update a to the value of b, 6.",
    "b を r の値 0 に更新します": "Update b to the value of r, 0.",
    "b が 0 になったので gcd = 6 を返します": "b became 0, so return gcd = 6.",
    "a=17, b=31 から開始します": "Start with a=17, b=31.",
    "b=31 は 0 ではないのでループを続けます": "b=31 is not 0, so continue the loop.",
    "r = a % b = 17 % 31 = 17": "r = a % b = 17 % 31 = 17.",
    "a を b の値 31 に更新します": "Update a to the value of b, 31.",
    "b を r の値 17 に更新します": "Update b to the value of r, 17.",
    "b=17 は 0 ではないのでループを続けます": "b=17 is not 0, so continue the loop.",
    "r = a % b = 31 % 17 = 14": "r = a % b = 31 % 17 = 14.",
    "a を b の値 17 に更新します": "Update a to the value of b, 17.",
    "b を r の値 14 に更新します": "Update b to the value of r, 14.",
    "b=14 は 0 ではないのでループを続けます": "b=14 is not 0, so continue the loop.",
    "r = a % b = 17 % 14 = 3": "r = a % b = 17 % 14 = 3.",
    "a を b の値 14 に更新します": "Update a to the value of b, 14.",
    "b を r の値 3 に更新します": "Update b to the value of r, 3.",
    "b=3 は 0 ではないのでループを続けます": "b=3 is not 0, so continue the loop.",
    "r = a % b = 14 % 3 = 2": "r = a % b = 14 % 3 = 2.",
    "a を b の値 3 に更新します": "Update a to the value of b, 3.",
    "b を r の値 2 に更新します": "Update b to the value of r, 2.",
    "b=2 は 0 ではないのでループを続けます": "b=2 is not 0, so continue the loop.",
    "r = a % b = 3 % 2 = 1": "r = a % b = 3 % 2 = 1.",
    "a を b の値 2 に更新します": "Update a to the value of b, 2.",
    "b を r の値 1 に更新します": "Update b to the value of r, 1.",
    "b=1 は 0 ではないのでループを続けます": "b=1 is not 0, so continue the loop.",
    "r = a % b = 2 % 1 = 0": "r = a % b = 2 % 1 = 0.",
    "a を b の値 1 に更新します": "Update a to the value of b, 1.",
    "b が 0 になったので gcd = 1 を返します": "b became 0, so return gcd = 1.",
    "a=0, b=42 から開始します": "Start with a=0, b=42.",
    "b=42 は 0 ではないのでループを続けます": "b=42 is not 0, so continue the loop.",
    "r = a % b = 0 % 42 = 0": "r = a % b = 0 % 42 = 0.",
    "a を b の値 42 に更新します": "Update a to the value of b, 42.",
    "b が 0 になったので gcd = 42 を返します": "b became 0, so return gcd = 42.",
    "a=7, b=7 から開始します": "Start with a=7, b=7.",
    "b=7 は 0 ではないのでループを続けます": "b=7 is not 0, so continue the loop.",
    "r = a % b = 7 % 7 = 0": "r = a % b = 7 % 7 = 0.",
    "a を b の値 7 に更新します": "Update a to the value of b, 7.",
    "b が 0 になったので gcd = 7 を返します": "b became 0, so return gcd = 7."
  },
  "details": {
    "ユークリッドの互除法: gcd(a,b)=gcd(b,a mod b) を繰り返すと最後の非零の a が最大公約数になる": "Euclidean algorithm: repeating gcd(a,b)=gcd(b,a mod b) makes the last nonzero a the greatest common divisor."
  }
}
