import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Interleaving String lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Interleaving String",
  "summary": "Determine whether s3 can be formed by interleaving s1 and s2 while preserving the order of each. Let dp[i][j] be whether s3[:i+j] can be formed from s1[:i] and s2[:j].",
  "pattern": "2D DP (reachability)",
  "problem": "You are given three strings s1, s2, and s3. Determine whether s3 is an interleaving of s1 and s2 (they are merged alternately while preserving the order of characters in each).\n\nInput is three lines (s1, s2, s3). An empty string is an empty line.",
  "inputSpec": "Line 1: s1, line 2: s2, line 3: s3 (an empty string is an empty line).",
  "outputSpec": "Output 'true' if it is an interleaving, otherwise 'false'.",
  "constraints": [
    "0 <= s1.length, s2.length <= 6",
    "0 <= s3.length <= 12",
    "Letters only"
  ],
  "applicability": [
    "When you want to determine whether two sequences can be merged while preserving their order.",
    "When the state depends on \"which tail was used\" and becomes (i,j)."
  ],
  "counterexamples": [
    "If you may reorder characters, this becomes only an anagram check (frequency count).",
    "The generalization to mixing three or more strings increases the state."
  ],
  "insight": "The first i+j characters of s3 are the result of using i characters of s1 and j of s2. If the last character comes from s1[i-1], then dp[i-1][j] is true and it matches; if it comes from s2[j-1], then dp[i][j-1] is true and it matches. If either is true, it is reachable.",
  "pitfalls": [
    "If the total lengths do not match, return false immediately (forgetting this causes out-of-range access).",
    "Do not confuse the s3 index: it is i+j-1 (0-based).",
    "Do not forget to initialize dp[0][0]."
  ],
  "tags": [
    "Dynamic Programming",
    "String",
    "Reachability"
  ],
  "presets": [
    "Matches",
    "Does not match",
    "Empty string"
  ],
  "cases": [
    "Matches",
    "Does not match",
    "Empty string",
    "Length mismatch"
  ],
  "complexityNote": "m=|s1|, n=|s2|. It can be reduced to O(n) with 1D rolling.",
  "bruteForceName": "Try all branches by recursion",
  "bruteForce": "Branching at each position by taking from s1 or s2 is exponential. DP collapses duplicates of (i,j).",
  "steps": {
    "dp[i][j] を「s1 の先頭 i 文字と s2 の先頭 j 文字で s3 の先頭 i+j 文字を作れるか」とする。": "Let dp[i][j] be \"whether the first i+j characters of s3 can be formed from the first i characters of s1 and the first j characters of s2\".",
    "長さを確認する。|s1|+|s2| = 10、|s3| = 10。": "Check lengths. |s1|+|s2| = 10, |s3| = 10.",
    "空文字どうしなら空文字を作れる。dp[0][0] = true。": "Two empty strings can form an empty string. dp[0][0] = true.",
    "s2 を使わない場合（0列目）を埋める。s1 の接頭辞が s3 の接頭辞と一致する間だけ true。": "Fill the case of using no s2 (column 0). It is true only while prefixes of s1 match prefixes of s3.",
    "s1 を使わない場合（0行目）を埋める。s2 の接頭辞が s3 の接頭辞と一致する間だけ true。": "Fill the case of using no s1 (row 0). It is true only while prefixes of s2 match prefixes of s3.",
    "i=1 ('a') 行を確定。各セルで s1 由来 / s2 由来のどちらかが成り立てば true。": "Fix row i=1 ('a'). In each cell, it is true if either the value comes from s1 or from s2 holds.",
    "i=2 ('a') 行を確定。各セルで s1 由来 / s2 由来のどちらかが成り立てば true。": "Fix row i=2 ('a'). In each cell, it is true if either the value comes from s1 or from s2 holds.",
    "i=3 ('b') 行を確定。各セルで s1 由来 / s2 由来のどちらかが成り立てば true。": "Fix row i=3 ('b'). In each cell, it is true if either the value comes from s1 or from s2 holds.",
    "i=4 ('c') 行を確定。各セルで s1 由来 / s2 由来のどちらかが成り立てば true。": "Fix row i=4 ('c'). In each cell, it is true if either the value comes from s1 or from s2 holds.",
    "i=5 ('c') 行を確定。各セルで s1 由来 / s2 由来のどちらかが成り立てば true。": "Fix row i=5 ('c'). In each cell, it is true if either the value comes from s1 or from s2 holds.",
    "遷移の確認: s3 の各位置は s1 または s2 のどちらかの「次の文字」と一致する必要がある。": "Transition check: each position of s3 must match the \"next character\" of either s1 or s2.",
    "答えは dp[5][5] = true。": "The answer is dp[5][5] = true.",
    "答えは dp[5][5] = false。": "The answer is dp[5][5] = false.",
    "長さを確認する。|s1|+|s2| = 0、|s3| = 0。": "Check lengths. |s1|+|s2| = 0, |s3| = 0.",
    "片方が空文字なので、もう片方が s3 と一致するかどうかだけが答えになる。": "Since one is empty, the answer depends only on whether the other matches s3.",
    "答えは dp[0][0] = true。": "The answer is dp[0][0] = true.",
    "長さを確認する。|s1|+|s2| = 2、|s3| = 3。": "Check lengths. |s1|+|s2| = 2, |s3| = 3.",
    "長さが違うので交互文字列にはなれない。": "Lengths differ, so it cannot be an interleaved string.",
    "長さが一致しない場合、どのように混ぜても文字数が合わない。": "If lengths do not match, no mixing will have the right character counts.",
    "dp テーブルを埋める必要はない。即座に false を返せる。": "There is no need to fill the DP table. Return false immediately.",
    "空文字のケースでも |s1|+|s2|==|s3| のチェックは同じ。": "Even for the empty-string case, the check |s1|+|s2|==|s3| is the same.",
    "長さが一致しても、文字の並びが合わなければ false になる。": "Even if lengths match, false if the character sequence does not match.",
    "この入力では長さ不一致が確定したので false。": "For this input, length mismatch is certain, so false."
  },
  "details": {
    "dp[1][*] = [T, F, F, F, F, F]": "dp[1][*] = [T, F, F, F, F, F]",
    "dp[2][*] = [T, T, T, T, T, F]": "dp[2][*] = [T, T, T, T, T, F]",
    "dp[3][*] = [F, T, T, F, T, F]": "dp[3][*] = [F, T, T, F, T, F]",
    "dp[4][*] = [F, F, T, T, T, T]": "dp[4][*] = [F, F, T, T, T, T]",
    "dp[5][*] = [F, F, F, T, F, T]": "dp[5][*] = [F, F, F, T, F, T]",
    "dp[2][*] = [T, T, T, T, F, F]": "dp[2][*] = [T, T, T, T, F, F]",
    "dp[3][*] = [F, T, T, T, F, F]": "dp[3][*] = [F, T, T, T, F, F]",
    "dp[4][*] = [F, F, F, F, F, F]": "dp[4][*] = [F, F, F, F, F, F]",
    "dp[5][*] = [F, F, F, F, F, F]": "dp[5][*] = [F, F, F, F, F, F]"
  }
}
