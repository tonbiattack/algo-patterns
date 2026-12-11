import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Longest Common Subsequence",
  summary:
    "Find the maximum number of characters that can be chosen in the same order from two strings by building a table of prefix comparisons.",
  pattern: "DP (2D)",
  problem:
    "Given two strings a and b, find the length of the longest string that can be formed by choosing characters from both while preserving order. The characters do not need to be contiguous (a subsequence).",
  inputSpec: "String A | String B (English letters, up to 10 characters each)",
  outputSpec: "The length of the longest common subsequence",
  constraints: [
    "Strings contain only English letters",
    "Each subsequence preserves order",
    "It does not need to be contiguous",
  ],
  applicability: [
    "When you want to compare the common part of two sequences (diff, DNA sequences, basis of edit distance)",
    "When it can be decomposed into comparing one character at a time from the front",
    "When the optimal solution can be built from optimal solutions of subproblems",
  ],
  counterexamples: [
    "If you want the longest common contiguous substring, you need a different recurrence that resets to 0 on mismatch (not a subsequence)",
    "If you want to see a match by rearrangement without allowing duplicate characters, that is anagram checking, not LCS",
  ],
  insight:
    "If the i-th character of a and the j-th character of b match, it is best to use that 1 character, and the rest is the LCS of i-1, j-1. If they do not match, take the larger of the two options that drop 1 character from either side. The table can be filled with just these 2 branches.",
  pitfalls: [
    "The indices of dp[i][j] mean 'up to the i-th character'. Look at a[i-1], not a[i]",
    "Row 0 and column 0 of the table being 0 is the base of the recurrence",
    "Confusing subsequence with contiguous substring leads to the wrong recurrence",
  ],
  tags: ["Dynamic programming", "LCS", "Subsequence"],
  presets: ["Basic", "Match", "No common"],
  cases: ["1 character", "No common", "Short common sequence", "Basic"],
  complexityNote:
    "You can compute it in O(n) space by keeping only the previous row.",
  bruteForceName: "Enumerate all subsequences and compare",
  bruteForce:
    "Generate all subsequences of one side and check whether each is contained in the other. Not practical once strings exceed 10 characters.",
  steps: {
    "a の長さは 7": "The length of a is 7.",
    "b の長さは 6": "The length of b is 6.",
    "dp を 0 で初期化（0 行目・0 列目が基底）":
      "Initialize dp with 0 (row 0 and column 0 are the base).",
    "a の 1 文字目 A を見る": "Look at the 1st character of a: A.",
    "b の 1 文字目 B と比べる": "Compare with the 1st character of b: B.",
    "一致しないので dp[1][1] = max(0, 0) = 0":
      "No match, so dp[1][1] = max(0, 0) = 0.",
    "b の 2 文字目 D と比べる": "Compare with the 2nd character of b: D.",
    "一致しないので dp[1][2] = max(0, 0) = 0":
      "No match, so dp[1][2] = max(0, 0) = 0.",
    "b の 3 文字目 C と比べる": "Compare with the 3rd character of b: C.",
    "一致しないので dp[1][3] = max(0, 0) = 0":
      "No match, so dp[1][3] = max(0, 0) = 0.",
    "b の 4 文字目 A と比べる": "Compare with the 4th character of b: A.",
    "一致したので dp[1][4] = dp[0][3] + 1 = 1":
      "Match, so dp[1][4] = dp[0][3] + 1 = 1.",
    "b の 5 文字目 B と比べる": "Compare with the 5th character of b: B.",
    "一致しないので dp[1][5] = max(0, 1) = 1":
      "No match, so dp[1][5] = max(0, 1) = 1.",
    "b の 6 文字目 A と比べる": "Compare with the 6th character of b: A.",
    "一致したので dp[1][6] = dp[0][5] + 1 = 1":
      "Match, so dp[1][6] = dp[0][5] + 1 = 1.",
    "a の 2 文字目 B を見る": "Look at the 2nd character of a: B.",
    "一致したので dp[2][1] = dp[1][0] + 1 = 1":
      "Match, so dp[2][1] = dp[1][0] + 1 = 1.",
    "一致しないので dp[2][2] = max(0, 1) = 1":
      "No match, so dp[2][2] = max(0, 1) = 1.",
    "一致しないので dp[2][3] = max(0, 1) = 1":
      "No match, so dp[2][3] = max(0, 1) = 1.",
    "一致しないので dp[2][4] = max(1, 1) = 1":
      "No match, so dp[2][4] = max(1, 1) = 1.",
    "一致したので dp[2][5] = dp[1][4] + 1 = 2":
      "Match, so dp[2][5] = dp[1][4] + 1 = 2.",
    "一致しないので dp[2][6] = max(1, 2) = 2":
      "No match, so dp[2][6] = max(1, 2) = 2.",
    "a の 3 文字目 C を見る": "Look at the 3rd character of a: C.",
    "一致しないので dp[3][1] = max(1, 0) = 1":
      "No match, so dp[3][1] = max(1, 0) = 1.",
    "一致しないので dp[3][2] = max(1, 1) = 1":
      "No match, so dp[3][2] = max(1, 1) = 1.",
    "一致したので dp[3][3] = dp[2][2] + 1 = 2":
      "Match, so dp[3][3] = dp[2][2] + 1 = 2.",
    "一致しないので dp[3][4] = max(1, 2) = 2":
      "No match, so dp[3][4] = max(1, 2) = 2.",
    "一致しないので dp[3][5] = max(2, 2) = 2":
      "No match, so dp[3][5] = max(2, 2) = 2.",
    "一致しないので dp[3][6] = max(2, 2) = 2":
      "No match, so dp[3][6] = max(2, 2) = 2.",
    "a の 4 文字目 B を見る": "Look at the 4th character of a: B.",
    "一致したので dp[4][1] = dp[3][0] + 1 = 1":
      "Match, so dp[4][1] = dp[3][0] + 1 = 1.",
    "一致しないので dp[4][2] = max(1, 1) = 1":
      "No match, so dp[4][2] = max(1, 1) = 1.",
    "一致しないので dp[4][3] = max(2, 1) = 2":
      "No match, so dp[4][3] = max(2, 1) = 2.",
    "一致しないので dp[4][4] = max(2, 2) = 2":
      "No match, so dp[4][4] = max(2, 2) = 2.",
    "一致したので dp[4][5] = dp[3][4] + 1 = 3":
      "Match, so dp[4][5] = dp[3][4] + 1 = 3.",
    "一致しないので dp[4][6] = max(2, 3) = 3":
      "No match, so dp[4][6] = max(2, 3) = 3.",
    "a の 5 文字目 D を見る": "Look at the 5th character of a: D.",
    "一致しないので dp[5][1] = max(1, 0) = 1":
      "No match, so dp[5][1] = max(1, 0) = 1.",
    "一致したので dp[5][2] = dp[4][1] + 1 = 2":
      "Match, so dp[5][2] = dp[4][1] + 1 = 2.",
    "一致しないので dp[5][3] = max(2, 2) = 2":
      "No match, so dp[5][3] = max(2, 2) = 2.",
    "一致しないので dp[5][4] = max(2, 2) = 2":
      "No match, so dp[5][4] = max(2, 2) = 2.",
    "一致しないので dp[5][5] = max(3, 2) = 3":
      "No match, so dp[5][5] = max(3, 2) = 3.",
    "一致しないので dp[5][6] = max(3, 3) = 3":
      "No match, so dp[5][6] = max(3, 3) = 3.",
    "a の 6 文字目 A を見る": "Look at the 6th character of a: A.",
    "一致しないので dp[6][1] = max(1, 0) = 1":
      "No match, so dp[6][1] = max(1, 0) = 1.",
    "一致しないので dp[6][2] = max(2, 1) = 2":
      "No match, so dp[6][2] = max(2, 1) = 2.",
    "一致しないので dp[6][3] = max(2, 2) = 2":
      "No match, so dp[6][3] = max(2, 2) = 2.",
    "一致したので dp[6][4] = dp[5][3] + 1 = 3":
      "Match, so dp[6][4] = dp[5][3] + 1 = 3.",
    "一致しないので dp[6][5] = max(3, 3) = 3":
      "No match, so dp[6][5] = max(3, 3) = 3.",
    "一致したので dp[6][6] = dp[5][5] + 1 = 4":
      "Match, so dp[6][6] = dp[5][5] + 1 = 4.",
    "a の 7 文字目 B を見る": "Look at the 7th character of a: B.",
    "一致したので dp[7][1] = dp[6][0] + 1 = 1":
      "Match, so dp[7][1] = dp[6][0] + 1 = 1.",
    "一致しないので dp[7][2] = max(2, 1) = 2":
      "No match, so dp[7][2] = max(2, 1) = 2.",
    "一致しないので dp[7][3] = max(2, 2) = 2":
      "No match, so dp[7][3] = max(2, 2) = 2.",
    "一致しないので dp[7][4] = max(3, 2) = 3":
      "No match, so dp[7][4] = max(3, 2) = 3.",
    "一致したので dp[7][5] = dp[6][4] + 1 = 4":
      "Match, so dp[7][5] = dp[6][4] + 1 = 4.",
    "一致しないので dp[7][6] = max(4, 4) = 4":
      "No match, so dp[7][6] = max(4, 4) = 4.",
    "右下の値が最長共通部分列の長さ":
      "The bottom-right value is the length of the longest common subsequence.",
    "a の長さは 4": "The length of a is 4.",
    "b の長さは 4": "The length of b is 4.",
    "b の 1 文字目 A と比べる": "Compare with the 1st character of b: A.",
    "一致したので dp[1][1] = dp[0][0] + 1 = 1":
      "Match, so dp[1][1] = dp[0][0] + 1 = 1.",
    "b の 2 文字目 B と比べる": "Compare with the 2nd character of b: B.",
    "一致しないので dp[1][2] = max(0, 1) = 1":
      "No match, so dp[1][2] = max(0, 1) = 1.",
    "一致しないので dp[1][3] = max(0, 1) = 1":
      "No match, so dp[1][3] = max(0, 1) = 1.",
    "b の 4 文字目 D と比べる": "Compare with the 4th character of b: D.",
    "一致しないので dp[1][4] = max(0, 1) = 1":
      "No match, so dp[1][4] = max(0, 1) = 1.",
    "一致しないので dp[2][1] = max(1, 0) = 1":
      "No match, so dp[2][1] = max(1, 0) = 1.",
    "一致したので dp[2][2] = dp[1][1] + 1 = 2":
      "Match, so dp[2][2] = dp[1][1] + 1 = 2.",
    "一致しないので dp[2][3] = max(1, 2) = 2":
      "No match, so dp[2][3] = max(1, 2) = 2.",
    "一致しないので dp[2][4] = max(1, 2) = 2":
      "No match, so dp[2][4] = max(1, 2) = 2.",
    "一致しないので dp[3][2] = max(2, 1) = 2":
      "No match, so dp[3][2] = max(2, 1) = 2.",
    "一致したので dp[3][3] = dp[2][2] + 1 = 3":
      "Match, so dp[3][3] = dp[2][2] + 1 = 3.",
    "一致しないので dp[3][4] = max(2, 3) = 3":
      "No match, so dp[3][4] = max(2, 3) = 3.",
    "a の 4 文字目 D を見る": "Look at the 4th character of a: D.",
    "一致しないので dp[4][1] = max(1, 0) = 1":
      "No match, so dp[4][1] = max(1, 0) = 1.",
    "一致しないので dp[4][2] = max(2, 1) = 2":
      "No match, so dp[4][2] = max(2, 1) = 2.",
    "一致しないので dp[4][3] = max(3, 2) = 3":
      "No match, so dp[4][3] = max(3, 2) = 3.",
    "一致したので dp[4][4] = dp[3][3] + 1 = 4":
      "Match, so dp[4][4] = dp[3][3] + 1 = 4.",
    "a の長さは 3": "The length of a is 3.",
    "b の長さは 3": "The length of b is 3.",
    "b の 1 文字目 D と比べる": "Compare with the 1st character of b: D.",
    "b の 2 文字目 E と比べる": "Compare with the 2nd character of b: E.",
    "b の 3 文字目 F と比べる": "Compare with the 3rd character of b: F.",
    "一致しないので dp[2][1] = max(0, 0) = 0":
      "No match, so dp[2][1] = max(0, 0) = 0.",
    "一致しないので dp[2][2] = max(0, 0) = 0":
      "No match, so dp[2][2] = max(0, 0) = 0.",
    "一致しないので dp[2][3] = max(0, 0) = 0":
      "No match, so dp[2][3] = max(0, 0) = 0.",
    "一致しないので dp[3][1] = max(0, 0) = 0":
      "No match, so dp[3][1] = max(0, 0) = 0.",
    "一致しないので dp[3][2] = max(0, 0) = 0":
      "No match, so dp[3][2] = max(0, 0) = 0.",
    "一致しないので dp[3][3] = max(0, 0) = 0":
      "No match, so dp[3][3] = max(0, 0) = 0.",
    "a の長さは 1": "The length of a is 1.",
    "b の長さは 1": "The length of b is 1.",
    "b の長さは 2": "The length of b is 2.",
    "b の 2 文字目 C と比べる": "Compare with the 2nd character of b: C.",
    "一致しないので dp[2][2] = max(1, 1) = 1":
      "No match, so dp[2][2] = max(1, 1) = 1.",
    "一致したので dp[3][2] = dp[2][1] + 1 = 2":
      "Match, so dp[3][2] = dp[2][1] + 1 = 2.",
  },
  details: {
    "どちらか 1 文字を捨てた 2 通りのうち、大きい方を採る。":
      "Take the larger of the two options that drop 1 character from either side.",
    "この 1 文字を使うのが最善。左上の値に 1 を足す。":
      "It is best to use this 1 character. Add 1 to the upper-left value.",
  },
};

