import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Valid Anagram lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Valid Anagram",
  "summary": "Count occurrences of each character to determine whether two strings have the same composition.",
  "pattern": "Character counting",
  "problem": "Given two strings s and t, return true if t is an anagram of s (a rearrangement of its characters), and false otherwise.",
  "inputSpec": "Pass two strings in the form \"s | t\". Example: anagram | nagaram",
  "outputSpec": "Return true if they are anagrams, otherwise false.",
  "constraints": [
    "1 <= s.length, t.length <= 5 * 10^4 (visualization input is up to 20 characters)",
    "s and t consist of lowercase English letters (generalizable)"
  ],
  "applicability": [
    "When you want to compare composition (counts), not order of elements.",
    "When you want to compare occurrence counts per character type."
  ],
  "counterexamples": [
    "If Unicode normalization or case-insensitive comparison is needed, preprocessing is required.",
    "To find an anagram of a substring, you need a fixed-window count."
  ],
  "insight": "An anagram means the occurrence count of each character matches exactly. Increment counts for s and decrement for t; then either you run short partway through, or everything is zero at the end.",
  "pitfalls": [
    "If the lengths differ, you can return false immediately. Forgetting this adds unnecessary work.",
    "When using an array instead of a Map, be careful not to get the character range wrong."
  ],
  "tags": [
    "hash-map",
    "string",
    "counting"
  ],
  "presets": [
    "Match",
    "Mismatch",
    "Different lengths"
  ],
  "cases": [
    "Match",
    "Mismatch",
    "Different lengths"
  ],
  "complexityNote": "If the character set is fixed to the alphabet, the Map size is constant. For a general character set it is O(k).",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "s=\"anagram\", t=\"nagaram\"。文字の出現回数が一致するか確かめる。": "s=\"anagram\", t=\"nagaram\". Check whether the character counts match.",
    "長さは同じ。s の各文字を数える Map を作る。": "The lengths are the same. Build a Map that counts each character in s.",
    "s[0]='a' をカウントする。": "Count s[0]='a'.",
    "s[1]='n' をカウントする。": "Count s[1]='n'.",
    "s[2]='a' をカウントする。": "Count s[2]='a'.",
    "s[3]='g' をカウントする。": "Count s[3]='g'.",
    "s[4]='r' をカウントする。": "Count s[4]='r'.",
    "s[5]='a' をカウントする。": "Count s[5]='a'.",
    "s[6]='m' をカウントする。": "Count s[6]='m'.",
    "t[0]='n'。残りカウントは 1。": "t[0]='n'. Remaining count is 1.",
    "'n' のカウントを 1 減らす。": "Decrement the count of 'n' by 1.",
    "t[1]='a'。残りカウントは 3。": "t[1]='a'. Remaining count is 3.",
    "'a' のカウントを 1 減らす。": "Decrement the count of 'a' by 1.",
    "t[2]='g'。残りカウントは 1。": "t[2]='g'. Remaining count is 1.",
    "'g' のカウントを 1 減らす。": "Decrement the count of 'g' by 1.",
    "t[3]='a'。残りカウントは 2。": "t[3]='a'. Remaining count is 2.",
    "t[4]='r'。残りカウントは 1。": "t[4]='r'. Remaining count is 1.",
    "'r' のカウントを 1 減らす。": "Decrement the count of 'r' by 1.",
    "t[5]='a'。残りカウントは 1。": "t[5]='a'. Remaining count is 1.",
    "t[6]='m'。残りカウントは 1。": "t[6]='m'. Remaining count is 1.",
    "'m' のカウントを 1 減らす。": "Decrement the count of 'm' by 1.",
    "すべての文字が打ち消せた。アナグラムなので true。": "All characters canceled out. It is an anagram, so true.",
    "s=\"rat\", t=\"car\"。文字の出現回数が一致するか確かめる。": "s=\"rat\", t=\"car\". Check whether the character counts match.",
    "s[0]='r' をカウントする。": "Count s[0]='r'.",
    "s[1]='a' をカウントする。": "Count s[1]='a'.",
    "s[2]='t' をカウントする。": "Count s[2]='t'.",
    "t[0]='c'。残りカウントは 0。": "t[0]='c'. Remaining count is 0.",
    "'c' の残りが 0。t に余分な文字があるので false。": "The remaining count for 'c' is 0. t has an extra character, so false.",
    "s=\"ab\", t=\"abb\"。文字の出現回数が一致するか確かめる。": "s=\"ab\", t=\"abb\". Check whether the character counts match.",
    "長さが違うのでアナグラムにはなれない。false。": "The lengths differ, so it cannot be an anagram. false."
  },
  "details": {}
}
