import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the nCr mod lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Binomial Coefficient (mod)",
  "summary": "Compute nCr = n! / (r!(n-r)!) modulo a prime using a factorial table and inverses via Fermat's little theorem.",
  "pattern": "Factorial + Fermat inverse — factorials and inverses",
  "problem": "You are given integers n, r, mod (mod is prime). Find the binomial coefficient nCr modulo mod. If r > n, return 0.",
  "inputSpec": "n, r, mod (comma-separated. mod is prime. Example: 5, 2, 1000000007)",
  "outputSpec": "The value of nCr mod mod",
  "constraints": [
    "0 ≤ n ≤ 20 (for illustration)",
    "0 ≤ r ≤ 20",
    "mod is a prime number >= 2",
    "If r > n, the answer is 0"
  ],
  "applicability": [
    "You want the number of combinations modulo a large prime mod.",
    "You want to precompute factorials so multiple nCr values can be queried in the same form.",
    "mod is prime, so Fermat's little theorem a^(p-2) ≡ a^(-1) can be used."
  ],
  "counterexamples": [
    "If mod is not prime, the inverse from Fermat's little theorem cannot be used (extended Euclid or precomputation is needed).",
    "If n is very large, the factorial array uses memory. Consider Lucas's theorem depending on the use case.",
    "A combination with r > n is 0 by definition. Do not forget the input check."
  ],
  "insight": "Division cannot be done directly in the world of mod, but if mod is prime, the inverse of denominator d is d^(mod-2) mod mod. Once factorials are built up in order, nCr can be computed with multiplication and one inverse.",
  "pitfalls": [
    "When r > n-r, using the smaller r makes the computation a bit easier (symmetry).",
    "Take mod of the denominator before computing the inverse.",
    "If mod is 1 or less, the inverse is not defined."
  ],
  "tags": [
    "Math",
    "Combinatorics",
    "mod",
    "Fermat's Little Theorem"
  ],
  "presets": [
    "Basic",
    "r=0",
    "n=r"
  ],
  "cases": [
    "Basic",
    "r=0",
    "n=r",
    "r>n"
  ],
  "complexityNote": "Building the factorial table is O(n), and modular exponentiation for the inverse is O(log mod).",
  "bruteForceName": "Build n rows of Pascal's triangle",
  "bruteForce": "You can build combinations by adding them up in order, but when you only want a specific nCr, factorial + inverse is more straightforward.",
  "steps": {
    "r が範囲外なら 0": "If r is out of range, return 0",
    "対称性で r = 2 を使う（計算は同じ）": "Use r = 2 by symmetry (the computation is the same)",
    "fact[0] = 1 から階乗テーブルを作る": "Build the factorial table starting from fact[0] = 1",
    "fact[1] = fact[0] * 1 % 1000000007 = 1": "fact[1] = fact[0] * 1 % 1000000007 = 1",
    "fact[2] = fact[1] * 2 % 1000000007 = 2": "fact[2] = fact[1] * 2 % 1000000007 = 2",
    "fact[3] = fact[2] * 3 % 1000000007 = 6": "fact[3] = fact[2] * 3 % 1000000007 = 6",
    "fact[4] = fact[3] * 4 % 1000000007 = 24": "fact[4] = fact[3] * 4 % 1000000007 = 24",
    "fact[5] = fact[4] * 5 % 1000000007 = 120": "fact[5] = fact[4] * 5 % 1000000007 = 120",
    "分母は fact[2] * fact[3] % mod = 12": "The denominator is fact[2] * fact[3] % mod = 12",
    "フェルマーの小定理で逆元 invDen = 12^(mod-2) % mod = 83333334": "By Fermat's little theorem, the inverse is invDen = 12^(mod-2) % mod = 83333334",
    "nCr = fact[5] * invDen % mod = 10": "nCr = fact[5] * invDen % mod = 10",
    "対称性で r = 0 を使う（計算は同じ）": "Use r = 0 by symmetry (the computation is the same)",
    "fact[6] = fact[5] * 6 % 1000000007 = 720": "fact[6] = fact[5] * 6 % 1000000007 = 720",
    "fact[7] = fact[6] * 7 % 1000000007 = 5040": "fact[7] = fact[6] * 7 % 1000000007 = 5040",
    "fact[8] = fact[7] * 8 % 1000000007 = 40320": "fact[8] = fact[7] * 8 % 1000000007 = 40320",
    "fact[9] = fact[8] * 9 % 1000000007 = 362880": "fact[9] = fact[8] * 9 % 1000000007 = 362880",
    "fact[10] = fact[9] * 10 % 1000000007 = 3628800": "fact[10] = fact[9] * 10 % 1000000007 = 3628800",
    "分母は fact[0] * fact[10] % mod = 3628800": "The denominator is fact[0] * fact[10] % mod = 3628800",
    "フェルマーの小定理で逆元 invDen = 3628800^(mod-2) % mod = 283194722": "By Fermat's little theorem, the inverse is invDen = 3628800^(mod-2) % mod = 283194722",
    "nCr = fact[10] * invDen % mod = 1": "nCr = fact[10] * invDen % mod = 1",
    "分母は fact[0] * fact[7] % mod = 5040": "The denominator is fact[0] * fact[7] % mod = 5040",
    "フェルマーの小定理で逆元 invDen = 5040^(mod-2) % mod = 900198419": "By Fermat's little theorem, the inverse is invDen = 5040^(mod-2) % mod = 900198419",
    "nCr = fact[7] * invDen % mod = 1": "nCr = fact[7] * invDen % mod = 1",
    "r が範囲外なので答えは 0": "r is out of range, so the answer is 0"
  },
  "details": {
    "mod が素数のとき a^(mod-2) ≡ a^(-1) (mod mod)。": "When mod is prime, a^(mod-2) ≡ a^(-1) (mod mod)."
  }
}
