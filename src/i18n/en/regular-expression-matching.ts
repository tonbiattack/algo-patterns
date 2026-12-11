import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Regular Expression Matching lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Regular Expression Matching",
  "summary": "Determine whether the entire string matches a regex with \".\" and \"*\". Let dp[i][j] be the match between s[:i] and p[:j], handling \"*\" as 0 or more repetitions.",
  "pattern": "2D DP (pattern matching)",
  "problem": "You are given a string s and a pattern p. \".\" matches any single character, and \"*\" matches zero or more of the preceding element. Determine whether the pattern matches the entire string s (not a partial match).\n\nInput is two lines (line 1: s, line 2: p). An empty string is an empty line.",
  "inputSpec": "Line 1: s (lowercase English letters). Line 2: p (lowercase English letters, \".\", \"*\"). An empty string is an empty line.",
  "outputSpec": "Output 'true' if it matches the entire string, otherwise 'false'.",
  "constraints": [
    "0 <= s.length <= 6",
    "0 <= p.length <= 8",
    "\"*\" is always preceded by a valid character or \".\""
  ],
  "applicability": [
    "When you want to judge full-string matching against a pattern with wildcards.",
    "When \"*\" as \"0 times\" / \"1 or more times\" can be decomposed into transitions in DP."
  ],
  "counterexamples": [
    "\"*\" here means repetition of the preceding element, which is different from a glob wildcard that means any sequence.",
    "For substring search, a different automaton/search is used."
  ],
  "insight": "Let dp[i][j] be the match between s[:i] and p[:j]. For normal characters/\".\", consume one character and check dp[i-1][j-1]. If p[j-1]==\"*\", then if the preceding element is used 0 times it is dp[i][j-2]; if used 1 or more times, the preceding element matches s[i-1] and dp[i-1][j] (reuse the same pattern while extending s by one).",
  "pitfalls": [
    "\"*\" is treated as one token together with the preceding element (\"a*\"); do not look at it alone.",
    "Forgetting the 0-times case dp[i][j-2] means \"a*\" cannot match an empty string.",
    "For the 1-or-more case, use dp[i-1][j], not dp[i-1][j-2] (the same \"x*\" can be reused).",
    "Even if s is empty, the pattern \"a*b*c*\" can match (initializing row 0 is required)."
  ],
  "tags": [
    "Dynamic Programming",
    "String",
    "Regular Expression"
  ],
  "presets": [
    "Match",
    "No match",
    "Dot and *"
  ],
  "cases": [
    "Match",
    "No match",
    "Dot and *",
    "Empty and pattern"
  ],
  "complexityNote": "m=|s|, n=|p|.",
  "bruteForceName": "Recursive backtracking",
  "bruteForce": "If you try all 0-times/multiple-times branches for \"*\", it explodes. Memoize (i,j) with DP.",
  "steps": {
    "isMatch(s, p) を開始する。パターンが文字列全体に一致するか判定する。": "Start isMatch(s, p). Determine whether the pattern matches the entire string.",
    "dp[i][j] を「s の先頭 i 文字が p の先頭 j 文字に全体一致するか」とする。": "Let dp[i][j] be \"whether the first i characters of s fully match the first j characters of p\".",
    "空文字同士は一致。dp[0][0] = true。": "Two empty strings match. dp[0][0] = true.",
    "s が空のとき、\"x*\" は 0 回で消せるので dp[0][j] = dp[0][j-2]。単独文字や \".\" は一致しない。": "When s is empty, \"x*\" can be removed by using it 0 times, so dp[0][j] = dp[0][j-2]. A single character or \".\" does not match.",
    "遷移: 通常/ \".\" は1文字一致なら dp[i-1][j-1]。\"*\" は 0回(dp[i][j-2]) または 1回以上(直前一致かつ dp[i-1][j])。": "Transitions: for normal/\".\", if one character matches then dp[i-1][j-1]. For \"*\", either 0 times (dp[i][j-2]) or 1 or more times (preceding matches and dp[i-1][j]).",
    "i=1 ('a') 行を確定。\".\" は任意の1文字、\"x*\" は 0 回 (dp[i][j-2]) または 1 回以上 (一致なら dp[i-1][j])。": "Fix row i=1 ('a'). \".\" matches any single character; \"x*\" is 0 times (dp[i][j-2]) or 1 or more times (if it matches, then dp[i-1][j]).",
    "i=2 ('a') 行を確定。\".\" は任意の1文字、\"x*\" は 0 回 (dp[i][j-2]) または 1 回以上 (一致なら dp[i-1][j])。": "Fix row i=2 ('a'). \".\" matches any single character; \"x*\" is 0 times (dp[i][j-2]) or 1 or more times (if it matches, then dp[i-1][j]).",
    "i=3 ('b') 行を確定。\".\" は任意の1文字、\"x*\" は 0 回 (dp[i][j-2]) または 1 回以上 (一致なら dp[i-1][j])。": "Fix row i=3 ('b'). \".\" matches any single character; \"x*\" is 0 times (dp[i][j-2]) or 1 or more times (if it matches, then dp[i-1][j]).",
    "全セルが確定。dp[m][n] が「s 全体に p が一致するか」の答え。": "All cells are fixed. dp[m][n] is the answer to whether p matches the entire s.",
    "答えは dp[3][5] = true。": "The answer is dp[3][5] = true.",
    "答えは dp[2][1] = false。": "The answer is dp[2][1] = false.",
    "i=2 ('b') 行を確定。\".\" は任意の1文字、\"x*\" は 0 回 (dp[i][j-2]) または 1 回以上 (一致なら dp[i-1][j])。": "Fix row i=2 ('b'). \".\" matches any single character; \"x*\" is 0 times (dp[i][j-2]) or 1 or more times (if it matches, then dp[i-1][j]).",
    "答えは dp[2][2] = true。": "The answer is dp[2][2] = true.",
    "s が空なので行の走査はありません。0行目の結果がそのまま答え。": "Since s is empty, there are no rows to scan. The result of row 0 is the answer as is.",
    "答えは dp[0][4] = true。": "The answer is dp[0][4] = true."
  },
  "details": {
    "\"*\" は直前の文字を0回にできる点がポイント。": "The key point is that \"*\" allows the preceding character to appear 0 times.",
    "dp[1][*] = [F, F, F, T, T, F]": "dp[1][*] = [F, F, F, T, T, F]",
    "dp[2][*] = [F, F, F, F, T, F]": "dp[2][*] = [F, F, F, F, T, F]",
    "dp[3][*] = [F, F, F, F, F, T]": "dp[3][*] = [F, F, F, F, F, T]",
    "dp[1][*] = [F, T]": "dp[1][*] = [F, T]",
    "dp[2][*] = [F, F]": "dp[2][*] = [F, F]",
    "dp[1][*] = [F, T, T]": "dp[1][*] = [F, T, T]",
    "dp[2][*] = [F, F, T]": "dp[2][*] = [F, F, T]"
  }
}
