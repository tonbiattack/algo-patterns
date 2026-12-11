import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the fast-power lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Exponentiation by Squaring",
  "summary": "View the exponent in binary and multiply only the needed terms while squaring the base. Compute a modular power quickly.",
  "pattern": "Exponentiation by Squaring — halve the exponent",
  "problem": "You are given integers base, exp, and mod. Find the remainder when base raised to the power exp is divided by mod. Even if exp is large, compute by halving the exponent.",
  "inputSpec": "base, exponent, modulus (comma-separated. Example: 3, 13, 7)",
  "outputSpec": "The value of (base^exp) mod mod",
  "constraints": [
    "0 ≤ base ≤ 10^6",
    "0 ≤ exp ≤ 10^6",
    "1 ≤ mod ≤ 10^6",
    "Take mod during intermediate calculations to prevent overflow"
  ],
  "applicability": [
    "You want to compute a power with a large exponent (foundation for primality tests, modular inverses, matrix exponentiation)",
    "The repeated multiplication operation satisfies associativity",
    "The exponent can be decomposed in binary"
  ],
  "counterexamples": [
    "If mod is 1, the answer is always 0. Do not forget the modulus-1 case",
    "If the exponent is negative, a modular inverse is needed, so this form cannot be used as is",
    "If the multiplication does not satisfy associativity, the premise of squaring breaks down"
  ],
  "insight": "Only when a bit of exp is 1 do we multiply the result by base^(2^k) corresponding to that digit. Squaring the base each time moves to the weight of the next digit, so only O(log exp) multiplications are needed.",
  "pitfalls": [
    "The initial value of result is 1 % mod. When mod is 1, it becomes 0",
    "If you do not take mod at every step, values grow large and may overflow depending on the language",
    "Whether e is odd is determined by the least significant bit (e % 2)"
  ],
  "tags": [
    "Math",
    "Power",
    "Exponentiation by Squaring",
    "mod"
  ],
  "presets": [
    "Basic",
    "Exponent 0",
    "Larger"
  ],
  "cases": [
    "Basic",
    "Exponent 0",
    "Modulus 1",
    "Larger"
  ],
  "complexityNote": "The loop runs for the number of bits in the exponent.",
  "bruteForceName": "Multiply base exp times",
  "bruteForce": "Multiplying one by one is slow when exp is large. The same squares are created over and over.",
  "steps": {
    "result を 1 % 7 = 1 に初期化する": "Initialize result to 1 % 7 = 1",
    "cur を base % mod = 3 にする（2^0 の項）": "Set cur to base % mod = 3 (the 2^0 term)",
    "残り指数 e = 13": "Remaining exponent e = 13",
    "e = 13 > 0 なので続ける": "e = 13 > 0, so continue",
    "e が奇数なので result に cur を掛ける": "e is odd, so multiply result by cur",
    "result = 3": "result = 3",
    "cur を二乗して 2 にする（次の桁の重み）": "Square cur to get 2 (the weight of the next digit)",
    "e を半分にして 6": "Halve e to 6",
    "e = 6 > 0 なので続ける": "e = 6 > 0, so continue",
    "e が偶数なので result はそのまま": "e is even, so result stays the same",
    "cur を二乗して 4 にする（次の桁の重み）": "Square cur to get 4 (the weight of the next digit)",
    "e を半分にして 3": "Halve e to 3",
    "e = 3 > 0 なので続ける": "e = 3 > 0, so continue",
    "result = 5": "result = 5",
    "e を半分にして 1": "Halve e to 1",
    "e = 1 > 0 なので続ける": "e = 1 > 0, so continue",
    "e を半分にして 0": "Halve e to 0",
    "答えは 3": "The answer is 3",
    "cur を base % mod = 5 にする（2^0 の項）": "Set cur to base % mod = 5 (the 2^0 term)",
    "残り指数 e = 0": "Remaining exponent e = 0",
    "答えは 1": "The answer is 1",
    "result を 1 % 1000 = 1 に初期化する": "Initialize result to 1 % 1000 = 1",
    "cur を base % mod = 2 にする（2^0 の項）": "Set cur to base % mod = 2 (the 2^0 term)",
    "残り指数 e = 20": "Remaining exponent e = 20",
    "e = 20 > 0 なので続ける": "e = 20 > 0, so continue",
    "e を半分にして 10": "Halve e to 10",
    "e = 10 > 0 なので続ける": "e = 10 > 0, so continue",
    "cur を二乗して 16 にする（次の桁の重み）": "Square cur to get 16 (the weight of the next digit)",
    "e を半分にして 5": "Halve e to 5",
    "e = 5 > 0 なので続ける": "e = 5 > 0, so continue",
    "result = 16": "result = 16",
    "cur を二乗して 256 にする（次の桁の重み）": "Square cur to get 256 (the weight of the next digit)",
    "e を半分にして 2": "Halve e to 2",
    "e = 2 > 0 なので続ける": "e = 2 > 0, so continue",
    "cur を二乗して 536 にする（次の桁の重み）": "Square cur to get 536 (the weight of the next digit)",
    "result = 576": "result = 576",
    "cur を二乗して 296 にする（次の桁の重み）": "Square cur to get 296 (the weight of the next digit)",
    "答えは 576": "The answer is 576",
    "result を 1 % 1 = 0 に初期化する": "Initialize result to 1 % 1 = 0",
    "cur を base % mod = 0 にする（2^0 の項）": "Set cur to base % mod = 0 (the 2^0 term)",
    "残り指数 e = 9": "Remaining exponent e = 9",
    "e = 9 > 0 なので続ける": "e = 9 > 0, so continue",
    "result = 0": "result = 0",
    "cur を二乗して 0 にする（次の桁の重み）": "Square cur to get 0 (the weight of the next digit)",
    "e を半分にして 4": "Halve e to 4",
    "e = 4 > 0 なので続ける": "e = 4 > 0, so continue",
    "答えは 0": "The answer is 0",
    "残り指数 e = 10": "Remaining exponent e = 10",
    "result = 4": "result = 4",
    "result = 24": "result = 24",
    "答えは 24": "The answer is 24"
  },
  "details": {}
}
