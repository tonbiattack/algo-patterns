import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Sieve of Eratosthenes lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Sieve of Eratosthenes",
  "summary": "List integers from 2 to n, and cross out multiples of each prime p you find in order, to enumerate all primes up to n at once.",
  "pattern": "Math / Number Theory",
  "problem": "You are given an integer n (0 <= n <= 200). Return all primes from 2 to n in ascending order as an array. If n is less than 2, return an empty array.",
  "inputSpec": "n (a single integer). 0 <= n <= 200 (the upper limit is 200 for trace readability and computational cost).",
  "outputSpec": "An array of primes up to n in ascending order. Example: n=20 -> [2, 3, 5, 7, 11, 13, 17, 19]",
  "constraints": [
    "0 <= n <= 200",
    "The output is an ascending array of primes",
    "When n < 2, return an empty array []"
  ],
  "applicability": [
    "When you need all primes up to some limit n (more efficient than testing each number one by one)",
    "When you want to build a prime table as preprocessing for prime factorization or divisor-related work",
    "When you want to precompute a list of primes in competitive programming"
  ],
  "counterexamples": [
    "When n is very large (e.g. over 10^7), the array becomes large and memory/time are tight (a segmented sieve is needed)",
    "If you only want to know whether a single number is prime, trial division or Miller-Rabin may be more suitable",
    "If the upper bound is unknown and you only want to test primality one by one, the sieve assumption does not fit"
  ],
  "insight": "When a prime p is found, 2p, 3p, ... are composite, so they can be crossed out. Moreover, any composite less than p*p has already been crossed out by a smaller prime factor, so it is enough to start crossing out from p*p. The outer loop also only needs to run while p*p <= n; the values that remain true are primes.",
  "pitfalls": [
    "Mark 0 and 1 as false at the beginning so they are not treated as primes",
    "Starting to cross out from 2*p is also correct, but starting from p*p does less unnecessary work",
    "The outer loop condition is p*p <= n (equivalent to p <= sqrt(n)). Running up to p <= n does a lot of wasted work",
    "Do not forget to return an empty array for the boundary n < 2 (0, 1)"
  ],
  "tags": [
    "math",
    "prime",
    "sieve",
    "number-theory"
  ],
  "presets": [
    "Basic",
    "Small boundary",
    "Exactly 2"
  ],
  "cases": [
    "Basic",
    "Small boundary",
    "Exactly 2",
    "Up to 20"
  ],
  "complexityNote": "",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "isPrime[0..30] を true で初期化し、0 と 1 を false にします": "Initialize isPrime[0..30] to true, and set 0 and 1 to false.",
    "p=2 を調べます（p*p=4 <= 30）": "Check p=2 (p*p=4 <= 30).",
    "p=2 の倍数 4 を合成数にします": "Mark multiple 4 of p=2 as composite.",
    "p=2 の倍数 6 を合成数にします": "Mark multiple 6 of p=2 as composite.",
    "p=2 の倍数 8 を合成数にします": "Mark multiple 8 of p=2 as composite.",
    "p=2 の倍数 10 を合成数にします": "Mark multiple 10 of p=2 as composite.",
    "p=2 の倍数 12 を合成数にします": "Mark multiple 12 of p=2 as composite.",
    "p=2 の倍数 14 を合成数にします": "Mark multiple 14 of p=2 as composite.",
    "p=2 の倍数 16 を合成数にします": "Mark multiple 16 of p=2 as composite.",
    "p=2 の倍数 18 を合成数にします": "Mark multiple 18 of p=2 as composite.",
    "p=2 の倍数 20 を合成数にします": "Mark multiple 20 of p=2 as composite.",
    "p=2 の倍数 22 を合成数にします": "Mark multiple 22 of p=2 as composite.",
    "p=2 の倍数 24 を合成数にします": "Mark multiple 24 of p=2 as composite.",
    "p=2 の倍数 26 を合成数にします": "Mark multiple 26 of p=2 as composite.",
    "p=2 の倍数 28 を合成数にします": "Mark multiple 28 of p=2 as composite.",
    "p=2 の倍数 30 を合成数にします": "Mark multiple 30 of p=2 as composite.",
    "p=3 を調べます（p*p=9 <= 30）": "Check p=3 (p*p=9 <= 30).",
    "p=3 の倍数 9 を合成数にします": "Mark multiple 9 of p=3 as composite.",
    "p=3 の倍数 12 を合成数にします（すでに false）": "Mark multiple 12 of p=3 as composite (already false).",
    "p=3 の倍数 15 を合成数にします": "Mark multiple 15 of p=3 as composite.",
    "p=3 の倍数 18 を合成数にします（すでに false）": "Mark multiple 18 of p=3 as composite (already false).",
    "p=3 の倍数 21 を合成数にします": "Mark multiple 21 of p=3 as composite.",
    "p=3 の倍数 24 を合成数にします（すでに false）": "Mark multiple 24 of p=3 as composite (already false).",
    "p=3 の倍数 27 を合成数にします": "Mark multiple 27 of p=3 as composite.",
    "p=3 の倍数 30 を合成数にします（すでに false）": "Mark multiple 30 of p=3 as composite (already false).",
    "p=4 を調べます（p*p=16 <= 30）": "Check p=4 (p*p=16 <= 30).",
    "p=4 はすでに合成数なのでスキップします": "p=4 is already composite, so skip it.",
    "p=5 を調べます（p*p=25 <= 30）": "Check p=5 (p*p=25 <= 30).",
    "p=5 の倍数 25 を合成数にします": "Mark multiple 25 of p=5 as composite.",
    "p=5 の倍数 30 を合成数にします（すでに false）": "Mark multiple 30 of p=5 as composite (already false).",
    "2 から 30 までで true の値を集めます": "Collect values that are true from 2 to 30.",
    "素数リストを返します": "Return the list of primes.",
    "n=1 は 2 未満なので素数はありません": "n=1 is less than 2, so there are no primes.",
    "isPrime[0..2] を true で初期化し、0 と 1 を false にします": "Initialize isPrime[0..2] to true, and set 0 and 1 to false.",
    "2 から 2 までで true の値を集めます": "Collect values that are true from 2 to 2.",
    "isPrime[0..20] を true で初期化し、0 と 1 を false にします": "Initialize isPrime[0..20] to true, and set 0 and 1 to false.",
    "p=2 を調べます（p*p=4 <= 20）": "Check p=2 (p*p=4 <= 20).",
    "p=3 を調べます（p*p=9 <= 20）": "Check p=3 (p*p=9 <= 20).",
    "p=4 を調べます（p*p=16 <= 20）": "Check p=4 (p*p=16 <= 20).",
    "2 から 20 までで true の値を集めます": "Collect values that are true from 2 to 20."
  },
  "details": {
    "0 と 1 は素数ではない": "0 and 1 are not prime",
    "素数は 10 個: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]": "There are 10 primes: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]",
    "素数は 2 以上の整数なので、n<2 なら空配列を返す": "Primes are integers >= 2, so return an empty array when n < 2",
    "素数は 1 個: [2]": "There is 1 prime: [2]",
    "素数は 8 個: [2, 3, 5, 7, 11, 13, 17, 19]": "There are 8 primes: [2, 3, 5, 7, 11, 13, 17, 19]"
  }
}
