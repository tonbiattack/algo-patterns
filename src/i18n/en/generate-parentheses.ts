import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Generate Parentheses lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Generate Parentheses",
  "summary": "Backtrack while only enforcing the remaining open count and the condition that a close is allowed (close < open), to enumerate valid parentheses strings.",
  "pattern": "Backtracking by open/close counts",
  "problem": "Return all well-formed parentheses strings that can be made from n pairs of parentheses. Only strings where a closing parenthesis never overtakes an opening parenthesis at any point are valid.",
  "inputSpec": "An integer n (1-4).",
  "outputSpec": "Return the valid parentheses strings separated by spaces.",
  "constraints": [
    "1 <= n <= 4 (for visualization)"
  ],
  "applicability": [
    "When you want to build strings under constraints and prune invalid intermediate states early.",
    "When validity can be determined with two counters (open/close) for remaining counts."
  ],
  "counterexamples": [
    "When there are multiple kinds of brackets, managing the correspondence becomes more complex.",
    "If you only need to check validity, stack validation is enough and full enumeration is unnecessary."
  ],
  "insight": "The only invalid case is \"too many closes.\" If open < n, you can place \"(\". If close < open, there is a \"(\" waiting to be matched, so you can place \")\". With just these two conditions, you can enumerate all valid strings without generating invalid ones.",
  "pitfalls": [
    "Forgetting the condition close < open lets invalid strings like \")(\" slip in.",
    "Placing \"(\" beyond the upper limit n for open.",
    "The completion condition is length 2*n (or open==n && close==n)."
  ],
  "tags": [
    "backtracking",
    "string",
    "pruning"
  ],
  "presets": [
    "n=3",
    "n=2"
  ],
  "cases": [
    "n=3",
    "n=2",
    "n=1"
  ],
  "complexityNote": "C_n is the Catalan number. It grows in proportion to the number of outputs.",
  "bruteForceName": "Generate all strings and validate",
  "bruteForce": "Generate all parentheses strings of length 2n and check validity with a stack. This also generates many invalid strings.",
  "steps": {
    "n=3。開き括弧 '(' を n 個、閉じ括弧 ')' を n 個使って正しい列を作る。": "n=3. Build valid strings using n '(' opening parentheses and n ')' closing parentheses.",
    "open(0) < n(3) なので '(' を追加できる。": "open(0) < n(3), so we can add '('.",
    "open(1) < n(3) なので '(' を追加できる。": "open(1) < n(3), so we can add '('.",
    "open(2) < n(3) なので '(' を追加できる。": "open(2) < n(3), so we can add '('.",
    "open(3) == n(3) なので '(' はもう置けない。": "open(3) == n(3), so we can no longer place '('.",
    "close(0) < open(3) なので ')' を追加できる（対応する '(' が余っている）。": "close(0) < open(3), so we can add ')' (there are unmatched '(' remaining).",
    "close(1) < open(3) なので ')' を追加できる（対応する '(' が余っている）。": "close(1) < open(3), so we can add ')' (there are unmatched '(' remaining).",
    "close(2) < open(3) なので ')' を追加できる（対応する '(' が余っている）。": "close(2) < open(3), so we can add ')' (there are unmatched '(' remaining).",
    "長さが 6 に到達。完成した列 \"((()))\" を採用。": "Reached length 6. Accept the completed string \"((()))\".",
    "close(0) < open(2) なので ')' を追加できる（対応する '(' が余っている）。": "close(0) < open(2), so we can add ')' (there are unmatched '(' remaining).",
    "長さが 6 に到達。完成した列 \"(()())\" を採用。": "Reached length 6. Accept the completed string \"(()())\".",
    "close(1) < open(2) なので ')' を追加できる（対応する '(' が余っている）。": "close(1) < open(2), so we can add ')' (there are unmatched '(' remaining).",
    "長さが 6 に到達。完成した列 \"(())()\" を採用。": "Reached length 6. Accept the completed string \"(())()\".",
    "close(2) >= open(2) なので ')' は置けない（閉じすぎになる）。": "close(2) >= open(2), so we cannot place ')' (it would close too many).",
    "close(0) < open(1) なので ')' を追加できる（対応する '(' が余っている）。": "close(0) < open(1), so we can add ')' (there are unmatched '(' remaining).",
    "長さが 6 に到達。完成した列 \"()(())\" を採用。": "Reached length 6. Accept the completed string \"()(())\".",
    "長さが 6 に到達。完成した列 \"()()()\" を採用。": "Reached length 6. Accept the completed string \"()()()\".",
    "close(1) >= open(1) なので ')' は置けない（閉じすぎになる）。": "close(1) >= open(1), so we cannot place ')' (it would close too many).",
    "close(0) >= open(0) なので ')' は置けない（閉じすぎになる）。": "close(0) >= open(0), so we cannot place ')' (it would close too many).",
    "探索完了。5 個の正しい括弧列が得られた。": "Search complete. Obtained 5 valid parentheses strings.",
    "n=2。開き括弧 '(' を n 個、閉じ括弧 ')' を n 個使って正しい列を作る。": "n=2. Build valid strings using n '(' opening parentheses and n ')' closing parentheses.",
    "open(0) < n(2) なので '(' を追加できる。": "open(0) < n(2), so we can add '('.",
    "open(1) < n(2) なので '(' を追加できる。": "open(1) < n(2), so we can add '('.",
    "open(2) == n(2) なので '(' はもう置けない。": "open(2) == n(2), so we can no longer place '('.",
    "長さが 4 に到達。完成した列 \"(())\" を採用。": "Reached length 4. Accept the completed string \"(())\".",
    "長さが 4 に到達。完成した列 \"()()\" を採用。": "Reached length 4. Accept the completed string \"()()\".",
    "探索完了。2 個の正しい括弧列が得られた。": "Search complete. Obtained 2 valid parentheses strings.",
    "n=1。開き括弧 '(' を n 個、閉じ括弧 ')' を n 個使って正しい列を作る。": "n=1. Build valid strings using n '(' opening parentheses and n ')' closing parentheses.",
    "open(0) < n(1) なので '(' を追加できる。": "open(0) < n(1), so we can add '('.",
    "open(1) == n(1) なので '(' はもう置けない。": "open(1) == n(1), so we can no longer place '('.",
    "長さが 2 に到達。完成した列 \"()\" を採用。": "Reached length 2. Accept the completed string \"()\".",
    "探索完了。1 個の正しい括弧列が得られた。": "Search complete. Obtained 1 valid parentheses string."
  },
  "details": {
    "採用済み: ((()))": "Accepted: ((()))",
    "採用済み: ((())), (()())": "Accepted: ((())), (()())",
    "採用済み: ((())), (()()), (())()": "Accepted: ((())), (()()), (())()",
    "採用済み: ((())), (()()), (())(), ()(())": "Accepted: ((())), (()()), (())(), ()(())",
    "採用済み: ((())), (()()), (())(), ()(()), ()()()": "Accepted: ((())), (()()), (())(), ()(()), ()()()",
    "採用済み: (())": "Accepted: (())",
    "採用済み: (()), ()()": "Accepted: (()), ()()",
    "採用済み: ()": "Accepted: ()"
  }
}
