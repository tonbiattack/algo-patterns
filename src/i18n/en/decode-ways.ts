import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the decode-ways lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Decode Ways",
  "summary": "Count how many ways a digit string can be split into 1–26 (A–Z) by DP over 1-digit and 2-digit choices.",
  "pattern": "DP (1D) — 1-digit / 2-digit transitions",
  "problem": "You are given a string s consisting of digits only. Mapping 'A' to 1, 'B' to 2, ..., 'Z' to 26, find how many ways there are to decode s into the original string.\n\nExample: \"226\" can be decoded as \"BZ\"(2,26), \"VF\"(22,6), \"BBF\"(2,2,6), so there are 3 ways.",
  "inputSpec": "A string consisting of digits only (example: 226). Quotes are optional.",
  "outputSpec": "Return the number of decode ways as an integer. Return 0 if it cannot be decoded.",
  "constraints": [
    "1 <= s.length <= 12 (for visualization)",
    "s contains only digits (0–9)"
  ],
  "applicability": [
    "Counting splits where the next state is determined only by the last 1–2 characters.",
    "There is a local validity check, such as '0' cannot be used alone.",
    "It reduces to a linear DP that adds up previous results."
  ],
  "counterexamples": [
    "If the mapping is not 1–26 and the digit-length condition changes, the transition condition also changes.",
    "If you want to enumerate the actual decoded strings, you need to keep paths, not just the count."
  ],
  "insight": "Let dp[i] be \"the number of decode ways for the first i characters.\" If the last 1 character is 1–9, it can carry over dp[i-1] ways. If the last 2 characters are 10–26, it can also add dp[i-2] ways. \"0\" is invalid by itself, but it is valid as the trailing digit of \"10\" or \"20\".",
  "pitfalls": [
    "Counting \"0\" as a 1-digit value (it cannot be decoded alone).",
    "Treating a 2-digit value with a leading 0 like \"06\" as valid (reject it by the 10–26 range).",
    "Forgetting the initialization dp[0]=1 makes cases that are valid only as a 2-digit value uncounted."
  ],
  "tags": [
    "Dynamic Programming",
    "String",
    "DP"
  ],
  "presets": [
    "Basic",
    "Contains 0",
    "Impossible",
    "One way"
  ],
  "cases": [
    "Basic",
    "Single character",
    "Contains 0",
    "Impossible"
  ],
  "complexityNote": "n is the string length. If you keep only the last two values, it can be done in O(1) space.",
  "bruteForceName": "Try every split recursively",
  "bruteForce": "At each position, branch on whether to cut 1 digit or 2 digits and count. The same suffix is recomputed many times.",
  "steps": {
    "dp 配列を用意する。dp[i] は先頭 i 文字のデコード方法数。": "Prepare the dp array. dp[i] is the number of decode ways for the first i characters.",
    "空文字は 1 通り（何もしない）と数えるので dp[0] = 1。": "Count the empty string as 1 way (do nothing), so dp[0] = 1.",
    "先頭 1 文字 \"2\" は有効なので dp[1] = 1。": "The first 1 character \"2\" is valid, so dp[1] = 1.",
    "i=2（文字 \"2\"）を調べる。1桁と2桁の両方を確認する。": "Check i=2 (character \"2\"). Check both 1 digit and 2 digits.",
    "1桁 \"2\" は 1〜9 なので有効。dp[2] += dp[1] = 1。": "1 digit \"2\" is in 1–9, so it is valid. dp[2] += dp[1] = 1.",
    "2桁 \"22\" は 10〜26 なので有効。dp[2] += dp[0] = 2。": "2 digits \"22\" are in 10–26, so it is valid. dp[2] += dp[0] = 2.",
    "i=3（文字 \"6\"）を調べる。1桁と2桁の両方を確認する。": "Check i=3 (character \"6\"). Check both 1 digit and 2 digits.",
    "1桁 \"6\" は 1〜9 なので有効。dp[3] += dp[2] = 2。": "1 digit \"6\" is in 1–9, so it is valid. dp[3] += dp[2] = 2.",
    "2桁 \"26\" は 10〜26 なので有効。dp[3] += dp[1] = 3。": "2 digits \"26\" are in 10–26, so it is valid. dp[3] += dp[1] = 3.",
    "全文字を処理した。答えは dp[3] = 3。": "All characters have been processed. The answer is dp[3] = 3.",
    "先頭 1 文字 \"1\" は有効なので dp[1] = 1。": "The first 1 character \"1\" is valid, so dp[1] = 1.",
    "i=2（文字 \"0\"）を調べる。1桁と2桁の両方を確認する。": "Check i=2 (character \"0\"). Check both 1 digit and 2 digits.",
    "1桁 \"0\" は 0 なので単独ではデコードできない。": "1 digit \"0\" is 0, so it cannot be decoded by itself.",
    "2桁 \"10\" は 10〜26 なので有効。dp[2] += dp[0] = 1。": "2 digits \"10\" are in 10–26, so it is valid. dp[2] += dp[0] = 1.",
    "1桁 \"6\" は 1〜9 なので有効。dp[3] += dp[2] = 1。": "1 digit \"6\" is in 1–9, so it is valid. dp[3] += dp[2] = 1.",
    "2桁 \"06\" は 10〜26 の範囲外なので使えない。": "2 digits \"06\" are outside the 10–26 range, so they cannot be used.",
    "全文字を処理した。答えは dp[3] = 1。": "All characters have been processed. The answer is dp[3] = 1.",
    "先頭が 0 なので、どの文字にも対応できずデコード不能。": "The first character is 0, so it cannot correspond to any letter and cannot be decoded.",
    "i=2（文字 \"7\"）を調べる。1桁と2桁の両方を確認する。": "Check i=2 (character \"7\"). Check both 1 digit and 2 digits.",
    "1桁 \"7\" は 1〜9 なので有効。dp[2] += dp[1] = 1。": "1 digit \"7\" is in 1–9, so it is valid. dp[2] += dp[1] = 1.",
    "2桁 \"27\" は 10〜26 の範囲外なので使えない。": "2 digits \"27\" are outside the 10–26 range, so they cannot be used.",
    "全文字を処理した。答えは dp[2] = 1。": "All characters have been processed. The answer is dp[2] = 1.",
    "2桁 \"12\" は 10〜26 なので有効。dp[2] += dp[0] = 2。": "2 digits \"12\" are in 10–26, so it is valid. dp[2] += dp[0] = 2.",
    "全文字を処理した。答えは dp[2] = 2。": "All characters have been processed. The answer is dp[2] = 2."
  },
  "details": {}
}
