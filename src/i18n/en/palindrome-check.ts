import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the palindrome-check lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Check Whether a String Is a Palindrome from Both Ends",
  "summary": "Compare the string from both ends toward the center, and return false as soon as any pair differs.",
  "pattern": "Two Pointers — compare both ends",
  "problem": "You want to check whether a secret note reads the same forward and backward.\n\nGiven a string s consisting of lowercase English letters, return true if s is a palindrome, and false otherwise.",
  "inputSpec": "Give one line containing a string of lowercase English letters (no spaces). Example: level",
  "outputSpec": "Return \"true\" if it is a palindrome, otherwise \"false\".",
  "constraints": [
    "1 ≤ s.length ≤ 12",
    "s consists of lowercase English letters only",
    "It contains no spaces"
  ],
  "applicability": [
    "You want to check whether something is symmetric front-to-back.",
    "You want to decide without creating a new reversed string.",
    "You can stop as soon as a mismatch is found."
  ],
  "counterexamples": [
    "For a palindrome check that ignores case or punctuation, a separate preprocessing (normalization) step is needed.",
    "Problems like the longest palindromic subsequence, where deletions are allowed, cannot be solved by this simple end-to-end comparison."
  ],
  "insight": "A palindrome is left-right symmetric, so the i-th character from the left and the i-th character from the right must always be the same. By checking from the outside in, if every pair matches you know it is symmetric all the way to the middle. Conversely, if even one pair mismatches, the whole string is not a palindrome.",
  "pitfalls": [
    "If you forget to move left and right, you get an infinite loop.",
    "The single middle character (for odd length) is compared with itself, so it does not need to be checked.",
    "You could also solve this by creating a reversed string and comparing, but here we learn the end-to-end comparison that uses no extra memory."
  ],
  "tags": [
    "Two Pointers",
    "String",
    "Palindrome"
  ],
  "presets": [
    "Palindrome",
    "Not a palindrome",
    "Even length"
  ],
  "cases": [
    "Palindrome",
    "Not a palindrome",
    "Even-length palindrome",
    "Single character"
  ],
  "complexityNote": "It just moves once from both ends toward the middle and creates no extra array.",
  "bruteForceName": "Reverse the string and compare",
  "bruteForce": "Create a reversed string and compare the whole thing. It is easy to understand, but it holds one more string of the same length as the original.",
  "steps": {
    "left を先頭、right を末尾に置く。両端から同じ文字か確かめる。": "Place left at the start and right at the end. Check whether the characters at both ends are the same.",
    "chars[0] = \"l\" と chars[4] = \"l\" を比べる。": "Compare chars[0] = \"l\" and chars[4] = \"l\".",
    "同じ文字だったので、内側へ 1 つ進める。": "They were the same character, so move one step inward.",
    "left = 1、right = 3 になった。": "Now left = 1 and right = 3.",
    "chars[1] = \"e\" と chars[3] = \"e\" を比べる。": "Compare chars[1] = \"e\" and chars[3] = \"e\".",
    "left = 2、right = 2 になった。": "Now left = 2 and right = 2.",
    "中央まで食い違いが無かった。回文である。": "There was no mismatch up to the middle. It is a palindrome.",
    "chars[0] = \"a\" と chars[4] = \"e\" を比べる。": "Compare chars[0] = \"a\" and chars[4] = \"e\".",
    "\"a\" と \"e\" が違うので、回文ではない。": "\"a\" and \"e\" are different, so it is not a palindrome.",
    "chars[0] = \"a\" と chars[5] = \"a\" を比べる。": "Compare chars[0] = \"a\" and chars[5] = \"a\".",
    "left = 1、right = 4 になった。": "Now left = 1 and right = 4.",
    "chars[1] = \"b\" と chars[4] = \"b\" を比べる。": "Compare chars[1] = \"b\" and chars[4] = \"b\".",
    "left = 2、right = 3 になった。": "Now left = 2 and right = 3.",
    "chars[2] = \"c\" と chars[3] = \"c\" を比べる。": "Compare chars[2] = \"c\" and chars[3] = \"c\".",
    "left = 3、right = 2 になった。": "Now left = 3 and right = 2."
  },
  "details": {}
}
