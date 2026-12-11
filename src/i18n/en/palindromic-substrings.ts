import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the palindromic-substrings lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Palindromic Substrings",
  "summary": "Expand left and right from each center, and count one palindrome each time the characters match. Try every center for both odd-length and even-length palindromes.",
  "pattern": "Count by expanding from the center",
  "problem": "Given a string s, count how many contiguous substrings of s are palindromes. Even if the string content is the same, count it separately when the position is different.",
  "inputSpec": "An alphanumeric string (1-20 characters)",
  "outputSpec": "The number of palindromic substrings",
  "constraints": [
    "1 ≤ s.length ≤ 20",
    "s consists of alphanumeric characters only",
    "If the positions differ, count as different even if the content is the same"
  ],
  "applicability": [
    "You want to count palindromes without generating every substring.",
    "Expanding symmetrically left and right from a center enumerates palindromes without duplication.",
    "You can reuse the same \"expand around center\" idea used for the longest palindrome, but for counting."
  ],
  "counterexamples": [
    "This method cannot count palindromic subsequences (non-contiguous).",
    "If you need to return every palindromic string itself, the output size can become large.",
    "For very long strings, O(n^2) may still be heavy and another method should be considered."
  ],
  "insight": "Every palindrome expands symmetrically left and right from some center (a single character or the gap between two characters). If you fix a center and expand while the characters match, each time you find a new palindrome is confirmed. Doing this for all centers gives no omissions and no duplicates.",
  "pitfalls": [
    "If you forget the even-length center (i, i+1), you will miss palindromes like \"aa\".",
    "Once the characters no longer match, stop that center immediately. The outside of a non-palindrome can no longer be a palindrome.",
    "Even when the same character repeats, palindromes at different positions are counted separately (\"aaa\" gives 6)."
  ],
  "tags": [
    "String",
    "Palindrome",
    "Expand Around Center",
    "Counting"
  ],
  "presets": [
    "Same characters",
    "Mixed",
    "Has even length"
  ],
  "cases": [
    "Same characters",
    "Mixed",
    "Has even length",
    "Single character"
  ],
  "complexityNote": "It only expands left and right for each center, so extra memory is constant.",
  "bruteForceName": "Check every substring for being a palindrome",
  "bruteForce": "Try every (l, r) and test whether it is a palindrome. There is a lot of repeated checking.",
  "steps": {
    "回文の個数を 0 から数え始める": "Start counting the number of palindromes from 0",
    "i=0 を中心に調べる": "Examine with i=0 as the center",
    "中心 奇数 (0, 0) から拡張を始める": "Start expanding from odd center (0, 0)",
    "s[0]='a' と s[0]='a' が一致。回文 \"a\" をカウント。": "s[0]='a' and s[0]='a' match. Count the palindrome \"a\".",
    "端に到達したのでこの中心は終了": "Reached the edge, so this center is finished",
    "中心 偶数 (0, 1) から拡張を始める": "Start expanding from even center (0, 1)",
    "s[0]='a' と s[1]='a' が一致。回文 \"aa\" をカウント。": "s[0]='a' and s[1]='a' match. Count the palindrome \"aa\".",
    "i=1 を中心に調べる": "Examine with i=1 as the center",
    "中心 奇数 (1, 1) から拡張を始める": "Start expanding from odd center (1, 1)",
    "s[1]='a' と s[1]='a' が一致。回文 \"a\" をカウント。": "s[1]='a' and s[1]='a' match. Count the palindrome \"a\".",
    "s[0]='a' と s[2]='a' が一致。回文 \"aaa\" をカウント。": "s[0]='a' and s[2]='a' match. Count the palindrome \"aaa\".",
    "中心 偶数 (1, 2) から拡張を始める": "Start expanding from even center (1, 2)",
    "s[1]='a' と s[2]='a' が一致。回文 \"aa\" をカウント。": "s[1]='a' and s[2]='a' match. Count the palindrome \"aa\".",
    "i=2 を中心に調べる": "Examine with i=2 as the center",
    "中心 奇数 (2, 2) から拡張を始める": "Start expanding from odd center (2, 2)",
    "s[2]='a' と s[2]='a' が一致。回文 \"a\" をカウント。": "s[2]='a' and s[2]='a' match. Count the palindrome \"a\".",
    "中心 偶数 (2, 3) から拡張を始める": "Start expanding from even center (2, 3)",
    "回文部分文字列は全部で 6 個": "There are 6 palindromic substrings in total",
    "s[0]='a' と s[1]='b' は不一致。拡張を止める。": "s[0]='a' and s[1]='b' do not match. Stop expanding.",
    "s[1]='b' と s[1]='b' が一致。回文 \"b\" をカウント。": "s[1]='b' and s[1]='b' match. Count the palindrome \"b\".",
    "s[0]='a' と s[2]='c' は不一致。拡張を止める。": "s[0]='a' and s[2]='c' do not match. Stop expanding.",
    "s[1]='b' と s[2]='c' は不一致。拡張を止める。": "s[1]='b' and s[2]='c' do not match. Stop expanding.",
    "s[2]='c' と s[2]='c' が一致。回文 \"c\" をカウント。": "s[2]='c' and s[2]='c' match. Count the palindrome \"c\".",
    "回文部分文字列は全部で 3 個": "There are 3 palindromic substrings in total",
    "s[0]='a' と s[2]='b' は不一致。拡張を止める。": "s[0]='a' and s[2]='b' do not match. Stop expanding.",
    "s[1]='b' と s[2]='b' が一致。回文 \"bb\" をカウント。": "s[1]='b' and s[2]='b' match. Count the palindrome \"bb\".",
    "s[0]='a' と s[3]='a' が一致。回文 \"abba\" をカウント。": "s[0]='a' and s[3]='a' match. Count the palindrome \"abba\".",
    "s[2]='b' と s[2]='b' が一致。回文 \"b\" をカウント。": "s[2]='b' and s[2]='b' match. Count the palindrome \"b\".",
    "s[1]='b' と s[3]='a' は不一致。拡張を止める。": "s[1]='b' and s[3]='a' do not match. Stop expanding.",
    "s[2]='b' と s[3]='a' は不一致。拡張を止める。": "s[2]='b' and s[3]='a' do not match. Stop expanding.",
    "i=3 を中心に調べる": "Examine with i=3 as the center",
    "中心 奇数 (3, 3) から拡張を始める": "Start expanding from odd center (3, 3)",
    "s[3]='a' と s[3]='a' が一致。回文 \"a\" をカウント。": "s[3]='a' and s[3]='a' match. Count the palindrome \"a\".",
    "中心 偶数 (3, 4) から拡張を始める": "Start expanding from even center (3, 4)",
    "回文部分文字列は全部で 1 個": "There is 1 palindromic substring in total"
  },
  "details": {}
}
