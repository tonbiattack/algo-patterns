import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Minimum Window Substring lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Minimum Window Substring",
  "summary": "Use need/have counters to find a window that satisfies t, and while it remains valid shrink the left edge to update the minimum length.",
  "pattern": "Required-character-count window",
  "problem": "Given strings s and t, return the minimum window substring of s that contains every character of t (including duplicates). If none exists, return the empty string.",
  "inputSpec": "Format: \"s | t\". Example: ADOBECODEBANC | ABC",
  "outputSpec": "The minimum window substring. If none exists, the empty string.",
  "constraints": [
    "1 ≤ s.length, t.length ≤ 10^5",
    "s and t consist of English letters"
  ],
  "applicability": [
    "The satisfaction condition for required elements can be expressed with counters.",
    "There is monotonicity: extending the right end makes it easier to satisfy, and shrinking the left end makes it easier to fall short."
  ],
  "counterexamples": [
    "If you only need to count how many windows satisfy the condition rather than find the minimum, a different tally may be enough.",
    "Problems with strict order constraints (exact subsequence matching itself) are different from this window."
  ],
  "insight": "Keep the required count need for each character and the current window counts, and track have, the number of character kinds whose required count is satisfied. While have == needKinds the window is valid, so shrink the left edge and update the minimum.",
  "pitfalls": [
    "Limit have increments/decrements to the moment a character kind 'just reaches / falls below' its required count. Recounting every time is slow and error-prone.",
    "When t contains duplicate characters, you must satisfy the counts, not just the number of distinct kinds."
  ],
  "tags": [
    "string",
    "sliding-window",
    "hash-map"
  ],
  "presets": [
    "Basic",
    "Exact match",
    "None"
  ],
  "cases": [
    "Basic",
    "Exact match",
    "None"
  ],
  "complexityNote": "Each pointer moves at most once to the left and once to the right.",
  "bruteForceName": "Check all intervals",
  "bruteForce": "For every substring, count whether it satisfies t and pick the smallest.",
  "steps": {
    "need は t の文字必要数（種類数=3）。have=0、left=0 から右端を伸ばす。": "need is the required character counts of t (3 kinds). Starting with have=0 and left=0, extend the right end.",
    "right=0 ('A') を追加。have=1/3。": "Add right=0 ('A'). have=1/3.",
    "right=1 ('D') を追加。have=1/3。": "Add right=1 ('D'). have=1/3.",
    "right=2 ('O') を追加。have=1/3。": "Add right=2 ('O'). have=1/3.",
    "right=3 ('B') を追加。have=2/3。": "Add right=3 ('B'). have=2/3.",
    "right=4 ('E') を追加。have=2/3。": "Add right=4 ('E'). have=2/3.",
    "right=5 ('C') を追加。have=3/3。": "Add right=5 ('C'). have=3/3.",
    "条件を満たした。窓 [0, 5] 長さ=6 で best を更新。": "The condition is satisfied. Update best with window [0, 5], length=6.",
    "left=0 ('A') を外す。have=2/3。": "Remove left=0 ('A'). have=2/3.",
    "right=6 ('O') を追加。have=2/3。": "Add right=6 ('O'). have=2/3.",
    "right=7 ('D') を追加。have=2/3。": "Add right=7 ('D'). have=2/3.",
    "right=8 ('E') を追加。have=2/3。": "Add right=8 ('E'). have=2/3.",
    "right=9 ('B') を追加。have=2/3。": "Add right=9 ('B'). have=2/3.",
    "right=10 ('A') を追加。have=3/3。": "Add right=10 ('A'). have=3/3.",
    "条件を満たすが長さ=10 は best=6 より良くない。縮めて試す。": "The condition is satisfied, but length=10 is not better than best=6. Try shrinking.",
    "left=1 ('D') を外す。have=3/3。": "Remove left=1 ('D'). have=3/3.",
    "条件を満たすが長さ=9 は best=6 より良くない。縮めて試す。": "The condition is satisfied, but length=9 is not better than best=6. Try shrinking.",
    "left=2 ('O') を外す。have=3/3。": "Remove left=2 ('O'). have=3/3.",
    "条件を満たすが長さ=8 は best=6 より良くない。縮めて試す。": "The condition is satisfied, but length=8 is not better than best=6. Try shrinking.",
    "left=3 ('B') を外す。have=3/3。": "Remove left=3 ('B'). have=3/3.",
    "条件を満たすが長さ=7 は best=6 より良くない。縮めて試す。": "The condition is satisfied, but length=7 is not better than best=6. Try shrinking.",
    "left=4 ('E') を外す。have=3/3。": "Remove left=4 ('E'). have=3/3.",
    "条件を満たすが長さ=6 は best=6 より良くない。縮めて試す。": "The condition is satisfied, but length=6 is not better than best=6. Try shrinking.",
    "left=5 ('C') を外す。have=2/3。": "Remove left=5 ('C'). have=2/3.",
    "right=11 ('N') を追加。have=2/3。": "Add right=11 ('N'). have=2/3.",
    "right=12 ('C') を追加。have=3/3。": "Add right=12 ('C'). have=3/3.",
    "left=6 ('O') を外す。have=3/3。": "Remove left=6 ('O'). have=3/3.",
    "left=7 ('D') を外す。have=3/3。": "Remove left=7 ('D'). have=3/3.",
    "条件を満たした。窓 [8, 12] 長さ=5 で best を更新。": "The condition is satisfied. Update best with window [8, 12], length=5.",
    "left=8 ('E') を外す。have=3/3。": "Remove left=8 ('E'). have=3/3.",
    "条件を満たした。窓 [9, 12] 長さ=4 で best を更新。": "The condition is satisfied. Update best with window [9, 12], length=4.",
    "left=9 ('B') を外す。have=2/3。": "Remove left=9 ('B'). have=2/3.",
    "最小窓は \"BANC\"（[9, 12]）。": "The minimum window is \"BANC\" ([9, 12]).",
    "need は t の文字必要数（種類数=1）。have=0、left=0 から右端を伸ばす。": "need is the required character counts of t (1 kind). Starting with have=0 and left=0, extend the right end.",
    "right=0 ('a') を追加。have=1/1。": "Add right=0 ('a'). have=1/1.",
    "条件を満たした。窓 [0, 0] 長さ=1 で best を更新。": "The condition is satisfied. Update best with window [0, 0], length=1.",
    "left=0 ('a') を外す。have=0/1。": "Remove left=0 ('a'). have=0/1.",
    "最小窓は \"a\"（[0, 0]）。": "The minimum window is \"a\" ([0, 0]).",
    "right=0 ('a') を追加。have=0/1。": "Add right=0 ('a'). have=0/1.",
    "条件を満たす窓は見つからなかった。空文字を返す。": "No valid window was found. Return the empty string."
  },
  "details": {}
}
