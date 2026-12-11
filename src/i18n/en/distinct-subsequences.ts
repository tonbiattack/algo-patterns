import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Distinct Subsequences lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Distinct Subsequences",
  "summary": "Count how many ways t can be formed as a subsequence of string s. For each character, combine \"use / don't use\" with DP.",
  "pattern": "2D DP (subsequence counting)",
  "problem": "You are given two strings s and t. Find how many subsequences of s (delete some characters while preserving order) are equal to t.\n\nThe input is 2 lines (line 1: s, line 2: t). An empty string is an empty line.",
  "inputSpec": "Line 1: s, line 2: t (an empty string is an empty line).",
  "outputSpec": "Return the count as an integer.",
  "constraints": [
    "0 <= s.length <= 8",
    "0 <= t.length <= 6",
    "English letters only"
  ],
  "applicability": [
    "When you want to count the number of matching subsequences.",
    "When you want to fold the \"use / don't use\" branch on match/mismatch with DP."
  ],
  "counterexamples": [
    "For a contiguous substring, it becomes a different DP/string algorithm.",
    "If you only need an existence check, a greedy/two-pointer approach may be enough without a full search."
  ],
  "insight": "Let dp[i][j] be the number of ways to form t[:j] from s[:i]. If we don't use s[i-1], we get dp[i-1][j]. If s[i-1]==t[j-1], we can also add dp[i-1][j-1] for using it. An empty t can always be formed in 1 way.",
  "pitfalls": [
    "Do not forget the initialization dp[i][0] = 1 (empty string).",
    "When the characters do not match, you must not add the \"use it\" transition.",
    "Do not confuse the indices of s[i-1] and t[j-1] (1-based dp vs. 0-based strings)."
  ],
  "tags": [
    "Dynamic Programming",
    "String",
    "Subsequence",
    "Counting"
  ],
  "presets": [
    "Basic",
    "Many",
    "Empty t"
  ],
  "cases": [
    "Basic",
    "Many",
    "Empty t",
    "No match"
  ],
  "complexityNote": "m=|s|, n=|t|. Can be reduced to O(n) space with a 1D array.",
  "bruteForceName": "Enumerate all subsequences of s",
  "bruteForce": "Enumerate all subsequences by taking/not taking each character and count those equal to t; this is exponential. DP shares the work.",
  "steps": {
    "numDistinct(s, t) を開始する。s の部分列で t を作る通り数を数える。": "Start numDistinct(s, t). Count how many subsequences of s form t.",
    "dp[i][j] を「s の先頭 i 文字から t の先頭 j 文字を作る部分列の通り数」とする。": "Let dp[i][j] be \"the number of subsequences that form the first j characters of t from the first i characters of s.\"",
    "t が空文字のときは何も選ばない 1 通り。dp[i][0] = 1。": "When t is the empty string, there is 1 way: choose nothing. dp[i][0] = 1.",
    "遷移: dp[i][j] = dp[i-1][j]（s[i-1]を使わない）。文字が一致すれば dp[i-1][j-1] も足す。": "Transition: dp[i][j] = dp[i-1][j] (don't use s[i-1]). If the characters match, also add dp[i-1][j-1].",
    "列 j=1 ('r') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=1 ('r'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "列 j=2 ('a') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=2 ('a'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "列 j=3 ('b') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=3 ('b'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "列 j=4 ('b') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=4 ('b'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "列 j=5 ('i') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=5 ('i'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "列 j=6 ('t') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=6 ('t'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "全セルが埋まった。右下 dp[m][n] が求める通り数。": "All cells are filled. The bottom-right dp[m][n] is the answer.",
    "答えは dp[7][6] = 3 通り。": "The answer is dp[7][6] = 3 ways.",
    "列 j=1 ('b') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=1 ('b'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "列 j=3 ('g') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=3 ('g'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "答えは dp[7][3] = 5 通り。": "The answer is dp[7][3] = 5 ways.",
    "t が空なので列の走査はない。任意の s[:i] から空文字は 1 通りで作れる。": "t is empty, so there is no column scan. An empty string can be formed from any s[:i] in 1 way.",
    "答えは dp[3][0] = 1 通り。": "The answer is dp[3][0] = 1 way.",
    "列 j=1 ('d') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。": "Fix column j=1 ('d'). For each row, take \"don't use: dp[i-1][j]\" and, if the characters match, add \"use: dp[i-1][j-1]\".",
    "答えは dp[3][1] = 0 通り。": "The answer is dp[3][1] = 0 ways."
  },
  "details": {
    "dp[*][1] = [0, 1, 1, 1, 1, 1, 1, 1]": "dp[*][1] = [0, 1, 1, 1, 1, 1, 1, 1]",
    "dp[*][2] = [0, 0, 1, 1, 1, 1, 1, 1]": "dp[*][2] = [0, 0, 1, 1, 1, 1, 1, 1]",
    "dp[*][3] = [0, 0, 0, 1, 2, 3, 3, 3]": "dp[*][3] = [0, 0, 0, 1, 2, 3, 3, 3]",
    "dp[*][4] = [0, 0, 0, 0, 1, 3, 3, 3]": "dp[*][4] = [0, 0, 0, 0, 1, 3, 3, 3]",
    "dp[*][5] = [0, 0, 0, 0, 0, 0, 3, 3]": "dp[*][5] = [0, 0, 0, 0, 0, 0, 3, 3]",
    "dp[*][6] = [0, 0, 0, 0, 0, 0, 0, 3]": "dp[*][6] = [0, 0, 0, 0, 0, 0, 0, 3]",
    "dp[*][1] = [0, 1, 1, 2, 2, 3, 3, 3]": "dp[*][1] = [0, 1, 1, 2, 2, 3, 3, 3]",
    "dp[*][2] = [0, 0, 1, 1, 1, 1, 4, 4]": "dp[*][2] = [0, 0, 1, 1, 1, 1, 4, 4]",
    "dp[*][3] = [0, 0, 0, 0, 1, 1, 1, 5]": "dp[*][3] = [0, 0, 0, 0, 1, 1, 1, 5]",
    "dp[*][1] = [0, 0, 0, 0]": "dp[*][1] = [0, 0, 0, 0]"
  }
}
