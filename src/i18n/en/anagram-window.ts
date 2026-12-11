import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the anagram-window lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Anagram Window",
  "summary": "Slide a fixed-length window one character at a time and look for a position where the character frequencies match.",
  "pattern": "Sliding Window — fixed-length character frequency",
  "problem": "Given lowercase English strings s and p, return the starting index (0-based) of the first contiguous substring in s that is an anagram of p (matches when p is rearranged). If it does not exist, return -1.",
  "inputSpec": "Give strings s and p on one line separated by \"|\". Example: cbaebabacd | abc",
  "outputSpec": "The first starting index found. If not found, -1.",
  "constraints": [
    "1 ≤ s.length, p.length ≤ 10^4 (up to 20 characters in the diagram)",
    "s and p consist of lowercase English letters a-z only",
    "Return only the first occurrence"
  ],
  "applicability": [
    "You want to check whether the character composition (multiset) matches for a fixed-length substring.",
    "Each time the window slides by one, only 2 characters change: the one that enters and the one that leaves.",
    "The number of character types is small, like the alphabet, so you can keep a frequency table."
  ],
  "counterexamples": [
    "Problems where the window length is variable and you want the shortest/longest that satisfies a condition become an expanding/shrinking sliding window.",
    "If there are very many character types (general Unicode), hold frequencies in a hash map instead of an array."
  ],
  "insight": "When you slide a window of length p one step to the right, only 1 character enters and 1 character leaves, so you do not need to recount the whole window. If the frequencies of all 26 letters match, it is an anagram, so keeping match, the number of character types that match, makes the check lightweight.",
  "pitfalls": [
    "Before decreasing the character that leaves the window, check whether it breaks the match. If you get the order wrong, the match count goes off.",
    "Do not forget to check the first window (position 0) as well.",
    "If p is longer than s, return -1 immediately."
  ],
  "tags": [
    "Sliding Window",
    "String",
    "Frequency Count"
  ],
  "presets": [
    "Basic",
    "Match at start",
    "Not found"
  ],
  "cases": [
    "Basic",
    "Match in the middle",
    "Not found",
    "Same length"
  ],
  "complexityNote": "If there are k character types, space is O(k).",
  "bruteForceName": "Sort and compare for each window",
  "bruteForce": "At each position, extract the substring, sort it, and compare with the sorted result of p. Even when you slide the window, you cannot reuse information.",
  "steps": {
    "最初の窓 [0, 2] の文字数を数え、p の必要数 need と比べる準備をする。": "Count the characters in the first window [0, 2] and prepare to compare with p's required counts need.",
    "26 文字のうち、必要数と一致している種類数 match = 26。": "Out of 26 letters, the number of types whose counts match the required counts is match = 26.",
    "match が 26 なので、先頭の窓がアナグラム。index 0 を返す。": "Since match is 26, the first window is an anagram. Return index 0.",
    "26 文字のうち、必要数と一致している種類数 match = 20。": "Out of 26 letters, the number of types whose counts match the required counts is match = 20.",
    "窓を 1 つ右へずらす。右から 'l' を入れ、左から 'h' を出す。": "Slide the window one step to the right. Add 'l' from the right and remove 'h' from the left.",
    "文字数を更新したあとの match = 21。": "After updating the counts, match = 21.",
    "窓を 1 つ右へずらす。右から 'o' を入れ、左から 'e' を出す。": "Slide the window one step to the right. Add 'o' from the right and remove 'e' from the left.",
    "最後まで見ても一致しなかったので -1。": "No match was found even by the end, so -1.",
    "26 文字のうち、必要数と一致している種類数 match = 24。": "Out of 26 letters, the number of types whose counts match the required counts is match = 24.",
    "窓を 1 つ右へずらす。右から 'd' を入れ、左から 'x' を出す。": "Slide the window one step to the right. Add 'd' from the right and remove 'x' from the left.",
    "文字数を更新したあとの match = 26。": "After updating the counts, match = 26.",
    "match が 26 になった。開始位置 1 を返す。": "match became 26. Return starting index 1.",
    "最初の窓 [0, 3] の文字数を数え、p の必要数 need と比べる準備をする。": "Count the characters in the first window [0, 3] and prepare to compare with p's required counts need."
  },
  "details": {}
}
