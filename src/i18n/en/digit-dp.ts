import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Digit DP lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Digit DP (Numbers Without 4)",
  "summary": "Count from the most significant digit with a tight constraint to find how many numbers do not contain the digit 4.",
  "pattern": "DP (digit)",
  "problem": "Among integers from 1 to n, how many do not contain the digit 4 at all in their base-10 representation? Treat n as a string, decide digits from the top, and count with whether we are tight to the upper bound (tight) as state.",
  "inputSpec": "Upper bound n (integer 1-9999)",
  "outputSpec": "The number of numbers that do not contain 4 (from 1 to n)",
  "constraints": [
    "1 ≤ n ≤ 9999",
    "Count 0 as a candidate as well, and subtract 0 at the end"
  ],
  "applicability": [
    "Counting with per-digit constraints under \"<= n\"",
    "Transitions depend on whether we are tight to the upper bound (tight)"
  ],
  "counterexamples": [
    "If the constraint becomes a complex dependency between digits (such as difference between adjacent digits), you need to add more state",
    "If n is very large it is proportional to the number of digits, but state design becomes harder"
  ],
  "insight": "When deciding from the top digit, only when tight=1 is the current digit limited up to the digit of n. Forbid digit 4 and sum up the remaining combinations from the DP of lower digits.",
  "pitfalls": [
    "Only when tight does the upper limit become limit (if tight is off, 0-9)",
    "Since 0 is counted as a \"number\", subtract 1 from the final result"
  ],
  "tags": [
    "Digit DP",
    "Counting",
    "Dynamic Programming"
  ],
  "presets": [
    "Basic",
    "Boundary",
    "3 digits"
  ],
  "cases": [
    "Boundary 4",
    "Basic",
    "1 digit",
    "3 digits"
  ],
  "complexityNote": "D is the number of digits. For each digit, 2 tight states x at most 10 choices.",
  "bruteForceName": "Scan from 1 to n and check",
  "bruteForce": "Convert each number to a string and check whether it contains 4. Slow when n is large.",
  "steps": {
    "末尾（pos=len）の空文字は 1 通りとして初期化する。": "Initialize the empty string at the end (pos=len) as 1 way.",
    "tight=0/1 どちらも空の残りは 1 通り。": "For both tight=0/1, an empty remainder is 1 way.",
    "pos=1（桁=5）tight=0 を計算する。上限は 9。": "Compute pos=1 (digit=5) tight=0. The upper limit is 9.",
    "0〜9 のうち 4 以外を置ける。合計 9 通り。": "We can place any of 0-9 except 4. Total 9 ways.",
    "pos=1（桁=5）tight=1 を計算する。上限は 5。": "Compute pos=1 (digit=5) tight=1. The upper limit is 5.",
    "0〜5 のうち 4 以外を置ける。合計 5 通り。": "We can place any of 0-5 except 4. Total 5 ways.",
    "pos=0（桁=3）tight=0 を計算する。上限は 9。": "Compute pos=0 (digit=3) tight=0. The upper limit is 9.",
    "0〜9 のうち 4 以外を置ける。合計 81 通り。": "We can place any of 0-9 except 4. Total 81 ways.",
    "pos=0（桁=3）tight=1 を計算する。上限は 3。": "Compute pos=0 (digit=3) tight=1. The upper limit is 3.",
    "0〜3 のうち 4 以外を置ける。合計 32 通り。": "We can place any of 0-3 except 4. Total 32 ways.",
    "0 を除くので dp[0][1] - 1 = 32 - 1 = 31。": "Subtract 0, so dp[0][1] - 1 = 32 - 1 = 31.",
    "pos=0（桁=4）tight=0 を計算する。上限は 9。": "Compute pos=0 (digit=4) tight=0. The upper limit is 9.",
    "pos=0（桁=4）tight=1 を計算する。上限は 4。": "Compute pos=0 (digit=4) tight=1. The upper limit is 4.",
    "0〜4 のうち 4 以外を置ける。合計 4 通り。": "We can place any of 0-4 except 4. Total 4 ways.",
    "0 を除くので dp[0][1] - 1 = 4 - 1 = 3。": "Subtract 0, so dp[0][1] - 1 = 4 - 1 = 3.",
    "pos=2（桁=3）tight=0 を計算する。上限は 9。": "Compute pos=2 (digit=3) tight=0. The upper limit is 9.",
    "pos=2（桁=3）tight=1 を計算する。上限は 3。": "Compute pos=2 (digit=3) tight=1. The upper limit is 3.",
    "0〜3 のうち 4 以外を置ける。合計 4 通り。": "We can place any of 0-3 except 4. Total 4 ways.",
    "pos=1（桁=2）tight=0 を計算する。上限は 9。": "Compute pos=1 (digit=2) tight=0. The upper limit is 9.",
    "pos=1（桁=2）tight=1 を計算する。上限は 2。": "Compute pos=1 (digit=2) tight=1. The upper limit is 2.",
    "0〜2 のうち 4 以外を置ける。合計 22 通り。": "We can place any of 0-2 except 4. Total 22 ways.",
    "pos=0（桁=1）tight=0 を計算する。上限は 9。": "Compute pos=0 (digit=1) tight=0. The upper limit is 9.",
    "0〜9 のうち 4 以外を置ける。合計 729 通り。": "We can place any of 0-9 except 4. Total 729 ways.",
    "pos=0（桁=1）tight=1 を計算する。上限は 1。": "Compute pos=0 (digit=1) tight=1. The upper limit is 1.",
    "0〜1 のうち 4 以外を置ける。合計 103 通り。": "We can place any of 0-1 except 4. Total 103 ways.",
    "0 を除くので dp[0][1] - 1 = 103 - 1 = 102。": "Subtract 0, so dp[0][1] - 1 = 103 - 1 = 102.",
    "pos=0（桁=9）tight=0 を計算する。上限は 9。": "Compute pos=0 (digit=9) tight=0. The upper limit is 9.",
    "pos=0（桁=9）tight=1 を計算する。上限は 9。": "Compute pos=0 (digit=9) tight=1. The upper limit is 9.",
    "0 を除くので dp[0][1] - 1 = 9 - 1 = 8。": "Subtract 0, so dp[0][1] - 1 = 9 - 1 = 8."
  },
  "details": {
    "d==4 は禁止。tight が維持されるのは上限ちょうどを選んだときだけ。": "d==4 is forbidden. tight is kept only when you choose exactly the upper limit."
  }
}

