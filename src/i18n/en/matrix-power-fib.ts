import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Matrix Power Fibonacci lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Fibonacci via Matrix Exponentiation",
  "summary": "Encode the Fibonacci recurrence as a 2x2 matrix power and use binary (fast) exponentiation to compute F(n).",
  "pattern": "Matrix Power — square the matrix and halve the exponent",
  "problem": "Given an integer n, compute the n-th Fibonacci number F(n). F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2). Use binary exponentiation to compute the n-th power of the matrix [[1,1],[1,0]].",
  "inputSpec": "n (an integer from 0 to 20)",
  "outputSpec": "The value of F(n)",
  "constraints": [
    "0 ≤ n ≤ 20 (for visualization)",
    "F(0)=0, F(1)=1",
    "Can be computed in integer range"
  ],
  "applicability": [
    "You can convert a linear recurrence into a matrix power (Fibonacci is the canonical example)",
    "You want to apply binary exponentiation to matrices",
    "You want to compute the k-th term in O(log n) when n is large"
  ],
  "counterexamples": [
    "If the recurrence is not linear (e.g. F(n)=F(n-1)*F(n-2)), matrix exponentiation does not apply",
    "If n is small, a simple O(n) loop is enough and matrix exponentiation is overkill",
    "If values grow large, combine with mod (this lesson returns the value itself)"
  ],
  "insight": "The identity [[F(n+1),F(n)],[F(n),F(n-1)]] = [[1,1],[1,0]]^n holds. Matrix multiplication is associative, so the same binary exponentiation used for numbers applies directly to matrices.",
  "pitfalls": [
    "Matrix multiplication is not commutative. Do not change the order result = result * base in this implementation",
    "When n=0, it corresponds to the identity matrix and returns F(0)=0",
    "With 2x2 you can hold 4 variables, but you need temporaries when updating so you do not overwrite old values"
  ],
  "tags": [
    "Math",
    "Matrix",
    "Fibonacci",
    "Binary Exponentiation"
  ],
  "presets": [
    "Basic",
    "0",
    "1"
  ],
  "cases": [
    "0",
    "1",
    "10",
    "7"
  ],
  "complexityNote": "Matrix multiplication for 2x2 is a constant number of operations. The loop runs log n times.",
  "bruteForceName": "Run the recurrence n times",
  "bruteForce": "Adding from the front is fast enough, but for very large n matrix exponentiation in O(log n) is better.",
  "steps": {
    "F(10) を行列累乗で求める": "Compute F(10) via matrix exponentiation",
    "base = [[1,1],[1,0]]、result = 単位行列": "base = [[1,1],[1,0]], result = identity matrix",
    "e=10 > 0 なので続ける": "e=10 > 0, so continue",
    "e が偶数なので result はそのまま": "e is even, so result stays the same",
    "base = base * base（二乗）": "base = base * base (square)",
    "e を半分にして 5": "halve e to 5",
    "e=5 > 0 なので続ける": "e=5 > 0, so continue",
    "e が奇数なので result = result * base": "e is odd, so result = result * base",
    "result を更新（F 関連の値が進む）": "Update result (the F-related values advance)",
    "e を半分にして 2": "halve e to 2",
    "e=2 > 0 なので続ける": "e=2 > 0, so continue",
    "e を半分にして 1": "halve e to 1",
    "e=1 > 0 なので続ける": "e=1 > 0, so continue",
    "e を半分にして 0": "halve e to 0",
    "答えは result の左下 = F(10) = 55": "The answer is the bottom-left of result = F(10) = 55",
    "n=0 なので F(0)=0": "n=0, so F(0)=0",
    "答えは 0": "The answer is 0",
    "F(1) を行列累乗で求める": "Compute F(1) via matrix exponentiation",
    "答えは result の左下 = F(1) = 1": "The answer is the bottom-left of result = F(1) = 1",
    "F(7) を行列累乗で求める": "Compute F(7) via matrix exponentiation",
    "e=7 > 0 なので続ける": "e=7 > 0, so continue",
    "e を半分にして 3": "halve e to 3",
    "e=3 > 0 なので続ける": "e=3 > 0, so continue",
    "答えは result の左下 = F(7) = 13": "The answer is the bottom-left of result = F(7) = 13"
  },
  "details": {
    "result の左下 rc = 1 が F(k) に対応する。": "The bottom-left rc = 1 of result corresponds to F(k).",
    "result の左下 rc = 55 が F(k) に対応する。": "The bottom-left rc = 55 of result corresponds to F(k).",
    "result の左下 rc = 2 が F(k) に対応する。": "The bottom-left rc = 2 of result corresponds to F(k).",
    "result の左下 rc = 13 が F(k) に対応する。": "The bottom-left rc = 13 of result corresponds to F(k)."
  }
}