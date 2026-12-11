import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Valid Parenthesis String lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Valid Parenthesis String",
  "summary": "Greedily keep the possible range [lo, hi] of open parentheses while interpreting '*' to decide whether a string of '(', ')', '*' can become a valid parenthesis string.",
  "pattern": "Greedy Range (lower/upper bound of open parentheses)",
  "problem": "You are given a string s consisting of only the three characters '(', ')', and '*'. A '*' can be replaced by '(', ')', or an empty string.\n\nReturn true if s can be made into a valid parenthesis string, otherwise return false. A valid parenthesis string is an empty string, or '(' + valid string + ')', or a concatenation of valid strings.",
  "inputSpec": "A single line string s (containing only '(', ')', '*'). Example: (*))",
  "outputSpec": "Return 'true' if it can be made valid, otherwise 'false'.",
  "constraints": [
    "1 <= s.length <= 100",
    "s[i] is one of '(', ')', '*'"
  ],
  "applicability": [
    "There is a character like '*' with multiple possible meanings, and the possible states can be summarized as a range.",
    "A single left-to-right scan is enough if you only need the minimum and maximum number of unresolved open parentheses.",
    "Trying all branches would be exponential, but the state can be compressed into an interval."
  ],
  "counterexamples": [
    "If there is no '*' and it is just a normal parenthesis check, a simple counter or stack is enough.",
    "If there are multiple kinds of brackets (such as () and []), this range management cannot be used as-is.",
    "If you need to construct one concrete valid transformed string, separate reconstruction is needed."
  ],
  "insight": "If we treat '*' as '(', the number of open parentheses increases; as ')', it decreases; as empty, it stays the same. At each position, the \"possible number of open parentheses\" becomes a contiguous range [lo, hi]. If hi < 0, there are too many closing parentheses under every interpretation, so return false immediately. Clamp lo below 0 to 0 (discard impossible interpretations), and if lo === 0 at the end, there exists an interpretation that makes the number of open parentheses exactly zero.",
  "pitfalls": [
    "If you leave lo negative, you carry along an interpretation that cannot exist and misjudge the result. Reset it to 0 when it goes below 0.",
    "Check hi < 0 before correcting lo. If hi is negative, there is no way to recover.",
    "At the end, check lo === 0, not hi >= 0. Even if hi remains, that may only mean \"open parentheses are left over\", which is not necessarily valid."
  ],
  "tags": [
    "String",
    "Greedy",
    "Stack",
    "DP"
  ],
  "presets": [
    "Basic (true)",
    "All stars",
    "Impossible (false)"
  ],
  "cases": [
    "Basic",
    "Simple parentheses",
    "Too many closes",
    "Adjusted by stars"
  ],
  "complexityNote": "n is the length of the string. Only lo and hi are kept.",
  "bruteForceName": "Try all assignments of '*'",
  "bruteForce": "If there are k '*' characters, branching into 3 choices each causes an explosion. Compressing into the range [lo, hi] makes it a single scan.",
  "steps": {
    "未確定の開き括弧数の下限 lo を 0 にする。": "Set lo, the lower bound of unresolved open parentheses, to 0.",
    "未確定の開き括弧数の上限 hi を 0 にする。": "Set hi, the upper bound of unresolved open parentheses, to 0.",
    "i=0 の文字 '(' を見る。": "Look at the character '(' at i=0.",
    "'(' なので開き括弧が1つ増える。lo, hi をそれぞれ +1 する。": "It is '(', so the number of open parentheses increases by 1. Add +1 to both lo and hi.",
    "lo は 1 のまま（負ではない）。この時点で可能な開き括弧数の範囲は [1, 1]。": "lo stays 1 (not negative). At this point the possible range of open parentheses is [1, 1].",
    "i=1 の文字 '*' を見る。": "Look at the character '*' at i=1.",
    "'*' は ')' にも '(' にも空文字にもなれる。下限は -1、上限は +1 する。": "'*' can become ')', '(', or an empty string. Decrease the lower bound by 1 and increase the upper bound by 1.",
    "lo は 0 のまま（負ではない）。この時点で可能な開き括弧数の範囲は [0, 2]。": "lo stays 0 (not negative). At this point the possible range of open parentheses is [0, 2].",
    "i=2 の文字 ')' を見る。": "Look at the character ')' at i=2.",
    "')' なので開き括弧を1つ閉じる。lo, hi をそれぞれ -1 する。": "It is ')', so close one open parenthesis. Subtract 1 from both lo and hi.",
    "lo < 0 なので 0 に切り上げる。開き括弧が足りない解釈は捨ててよい。": "lo < 0, so clamp it up to 0. Interpretations that lack open parentheses can be discarded.",
    "i=3 の文字 ')' を見る。": "Look at the character ')' at i=3.",
    "最後まで見て lo === 0。開き括弧をちょうど0にできる解釈があるので true。": "We reached the end and lo === 0. There is an interpretation that makes the number of open parentheses exactly 0, so return true.",
    "i=0 の文字 '*' を見る。": "Look at the character '*' at i=0.",
    "i=2 の文字 '*' を見る。": "Look at the character '*' at i=2.",
    "i=0 の文字 ')' を見る。": "Look at the character ')' at i=0.",
    "hi < 0 になった。\")\" が多すぎて \"*\" をどう解釈しても帳尻が合わない。false を返す。": "hi became < 0. There are too many \")\" characters, so no interpretation of \"*\" can make it balance. Return false.",
    "i=1 の文字 ')' を見る。": "Look at the character ')' at i=1.",
    "lo は 0 のまま（負ではない）。この時点で可能な開き括弧数の範囲は [0, 0]。": "lo stays 0 (not negative). At this point the possible range of open parentheses is [0, 0].",
    "i=2 の文字 '(' を見る。": "Look at the character '(' at i=2.",
    "lo は 1 のまま（負ではない）。この時点で可能な開き括弧数の範囲は [1, 3]。": "lo stays 1 (not negative). At this point the possible range of open parentheses is [1, 3]."
  },
  "details": {}
}
