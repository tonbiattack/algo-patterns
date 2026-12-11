import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the edit distance lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Edit Distance",
  "summary": "Find the minimum number of insertions, deletions, and substitutions needed to transform string A into string B.",
  "pattern": "2D DP",
  "problem": "You are given two strings A and B. In one operation you can do any of: “insert 1 character”, “delete 1 character”, or “replace 1 character”. Find the minimum number of operations (Levenshtein distance) to change A into B.",
  "inputSpec": "String A | String B (each 0–8 characters, no spaces)",
  "outputSpec": "Minimum number of operations (integer)",
  "constraints": [
    "Each string is 0–8 characters",
    "Operations are insertion, deletion, and substitution (3 types)"
  ],
  "applicability": [
    "You can decompose the cost of aligning two sequences into subproblems for their prefixes",
    "The operation cost is decided locally"
  ],
  "counterexamples": [
    "Damerau–Levenshtein, which also allows adjacent transposition, adds more transitions",
    "If the strings are very long, O(mn) memory can be heavy"
  ],
  "insight": "If dp[i][j] is “the minimum number of operations to turn the first i characters of A into the first j characters of B”, then when the last characters are the same you inherit the diagonal; when they differ you take the minimum of delete, insert, and replace plus 1.",
  "pitfalls": [
    "The distance to an empty string is the length of the other (do not forget initialization)",
    "When they match, do not add cost and use dp[i-1][j-1] as is"
  ],
  "tags": [
    "Dynamic Programming",
    "String",
    "Edit Distance"
  ],
  "presets": [
    "Basic",
    "Empty string",
    "Same"
  ],
  "cases": [
    "Empty string",
    "Same",
    "Basic",
    "1 character"
  ],
  "complexityNote": "m,n are string lengths. With a rolling array it can also be done in O(min(m,n)) space.",
  "bruteForceName": "Recursion trying all operations",
  "bruteForce": "Branching into insert/delete/replace at each position in full search grows exponentially.",
  "steps": {
    "空文字との距離で 0 行・0 列を初期化する。": "Initialize row 0 and column 0 with distances from the empty string.",
    "'k' != 's'。削除 2/挿入 2/置換 1 の最小を取る。": "'k' != 's'. Take the minimum of delete 2 / insert 2 / replace 1.",
    "'k' != 'i'。削除 3/挿入 2/置換 2 の最小を取る。": "'k' != 'i'. Take the minimum of delete 3 / insert 2 / replace 2.",
    "'k' != 't'。削除 4/挿入 3/置換 3 の最小を取る。": "'k' != 't'. Take the minimum of delete 4 / insert 3 / replace 3.",
    "'k' != 't'。削除 5/挿入 4/置換 4 の最小を取る。": "'k' != 't'. Take the minimum of delete 5 / insert 4 / replace 4.",
    "'k' != 'i'。削除 6/挿入 5/置換 5 の最小を取る。": "'k' != 'i'. Take the minimum of delete 6 / insert 5 / replace 5.",
    "'k' != 'n'。削除 7/挿入 6/置換 6 の最小を取る。": "'k' != 'n'. Take the minimum of delete 7 / insert 6 / replace 6.",
    "'k' != 'g'。削除 8/挿入 7/置換 7 の最小を取る。": "'k' != 'g'. Take the minimum of delete 8 / insert 7 / replace 7.",
    "'i' != 's'。削除 2/挿入 3/置換 2 の最小を取る。": "'i' != 's'. Take the minimum of delete 2 / insert 3 / replace 2.",
    "A[1]='i' と B[1]='i' は一致。斜めを引き継ぐ。": "A[1]='i' and B[1]='i' match. Inherit the diagonal.",
    "'i' != 't'。削除 4/挿入 2/置換 3 の最小を取る。": "'i' != 't'. Take the minimum of delete 4 / insert 2 / replace 3.",
    "'i' != 't'。削除 5/挿入 3/置換 4 の最小を取る。": "'i' != 't'. Take the minimum of delete 5 / insert 3 / replace 4.",
    "A[1]='i' と B[4]='i' は一致。斜めを引き継ぐ。": "A[1]='i' and B[4]='i' match. Inherit the diagonal.",
    "'i' != 'n'。削除 7/挿入 5/置換 6 の最小を取る。": "'i' != 'n'. Take the minimum of delete 7 / insert 5 / replace 6.",
    "'i' != 'g'。削除 8/挿入 6/置換 7 の最小を取る。": "'i' != 'g'. Take the minimum of delete 8 / insert 6 / replace 7.",
    "'t' != 's'。削除 3/挿入 4/置換 3 の最小を取る。": "'t' != 's'. Take the minimum of delete 3 / insert 4 / replace 3.",
    "'t' != 'i'。削除 2/挿入 4/置換 3 の最小を取る。": "'t' != 'i'. Take the minimum of delete 2 / insert 4 / replace 3.",
    "A[2]='t' と B[2]='t' は一致。斜めを引き継ぐ。": "A[2]='t' and B[2]='t' match. Inherit the diagonal.",
    "A[2]='t' と B[3]='t' は一致。斜めを引き継ぐ。": "A[2]='t' and B[3]='t' match. Inherit the diagonal.",
    "'t' != 'i'。削除 5/挿入 3/置換 4 の最小を取る。": "'t' != 'i'. Take the minimum of delete 5 / insert 3 / replace 4.",
    "'t' != 'n'。削除 6/挿入 4/置換 5 の最小を取る。": "'t' != 'n'. Take the minimum of delete 6 / insert 4 / replace 5.",
    "'t' != 'g'。削除 7/挿入 5/置換 6 の最小を取る。": "'t' != 'g'. Take the minimum of delete 7 / insert 5 / replace 6.",
    "'t' != 's'。削除 4/挿入 5/置換 4 の最小を取る。": "'t' != 's'. Take the minimum of delete 4 / insert 5 / replace 4.",
    "'t' != 'i'。削除 3/挿入 5/置換 4 の最小を取る。": "'t' != 'i'. Take the minimum of delete 3 / insert 5 / replace 4.",
    "A[3]='t' と B[2]='t' は一致。斜めを引き継ぐ。": "A[3]='t' and B[2]='t' match. Inherit the diagonal.",
    "A[3]='t' と B[3]='t' は一致。斜めを引き継ぐ。": "A[3]='t' and B[3]='t' match. Inherit the diagonal.",
    "'t' != 'i'。削除 4/挿入 2/置換 3 の最小を取る。": "'t' != 'i'. Take the minimum of delete 4 / insert 2 / replace 3.",
    "'t' != 'n'。削除 5/挿入 3/置換 4 の最小を取る。": "'t' != 'n'. Take the minimum of delete 5 / insert 3 / replace 4.",
    "'t' != 'g'。削除 6/挿入 4/置換 5 の最小を取る。": "'t' != 'g'. Take the minimum of delete 6 / insert 4 / replace 5.",
    "'e' != 's'。削除 5/挿入 6/置換 5 の最小を取る。": "'e' != 's'. Take the minimum of delete 5 / insert 6 / replace 5.",
    "'e' != 'i'。削除 4/挿入 6/置換 5 の最小を取る。": "'e' != 'i'. Take the minimum of delete 4 / insert 6 / replace 5.",
    "'e' != 't'。削除 3/挿入 5/置換 4 の最小を取る。": "'e' != 't'. Take the minimum of delete 3 / insert 5 / replace 4.",
    "'e' != 't'。削除 2/挿入 4/置換 3 の最小を取る。": "'e' != 't'. Take the minimum of delete 2 / insert 4 / replace 3.",
    "'e' != 'i'。削除 3/挿入 3/置換 2 の最小を取る。": "'e' != 'i'. Take the minimum of delete 3 / insert 3 / replace 2.",
    "'e' != 'n'。削除 4/挿入 3/置換 3 の最小を取る。": "'e' != 'n'. Take the minimum of delete 4 / insert 3 / replace 3.",
    "'e' != 'g'。削除 5/挿入 4/置換 4 の最小を取る。": "'e' != 'g'. Take the minimum of delete 5 / insert 4 / replace 4.",
    "'n' != 's'。削除 6/挿入 7/置換 6 の最小を取る。": "'n' != 's'. Take the minimum of delete 6 / insert 7 / replace 6.",
    "'n' != 'i'。削除 5/挿入 7/置換 6 の最小を取る。": "'n' != 'i'. Take the minimum of delete 5 / insert 7 / replace 6.",
    "'n' != 't'。削除 4/挿入 6/置換 5 の最小を取る。": "'n' != 't'. Take the minimum of delete 4 / insert 6 / replace 5.",
    "'n' != 't'。削除 3/挿入 5/置換 4 の最小を取る。": "'n' != 't'. Take the minimum of delete 3 / insert 5 / replace 4.",
    "'n' != 'i'。削除 3/挿入 4/置換 3 の最小を取る。": "'n' != 'i'. Take the minimum of delete 3 / insert 4 / replace 3.",
    "A[5]='n' と B[5]='n' は一致。斜めを引き継ぐ。": "A[5]='n' and B[5]='n' match. Inherit the diagonal.",
    "'n' != 'g'。削除 5/挿入 3/置換 4 の最小を取る。": "'n' != 'g'. Take the minimum of delete 5 / insert 3 / replace 4.",
    "編集距離は 3。": "The edit distance is 3.",
    "A[0]='s' と B[0]='s' は一致。斜めを引き継ぐ。": "A[0]='s' and B[0]='s' match. Inherit the diagonal.",
    "'s' != 'a'。削除 3/挿入 1/置換 2 の最小を取る。": "'s' != 'a'. Take the minimum of delete 3 / insert 1 / replace 2.",
    "'s' != 'm'。削除 4/挿入 2/置換 3 の最小を取る。": "'s' != 'm'. Take the minimum of delete 4 / insert 2 / replace 3.",
    "'s' != 'e'。削除 5/挿入 3/置換 4 の最小を取る。": "'s' != 'e'. Take the minimum of delete 5 / insert 3 / replace 4.",
    "'a' != 's'。削除 1/挿入 3/置換 2 の最小を取る。": "'a' != 's'. Take the minimum of delete 1 / insert 3 / replace 2.",
    "A[1]='a' と B[1]='a' は一致。斜めを引き継ぐ。": "A[1]='a' and B[1]='a' match. Inherit the diagonal.",
    "'a' != 'm'。削除 3/挿入 1/置換 2 の最小を取る。": "'a' != 'm'. Take the minimum of delete 3 / insert 1 / replace 2.",
    "'a' != 'e'。削除 4/挿入 2/置換 3 の最小を取る。": "'a' != 'e'. Take the minimum of delete 4 / insert 2 / replace 3.",
    "'m' != 's'。削除 2/挿入 4/置換 3 の最小を取る。": "'m' != 's'. Take the minimum of delete 2 / insert 4 / replace 3.",
    "'m' != 'a'。削除 1/挿入 3/置換 2 の最小を取る。": "'m' != 'a'. Take the minimum of delete 1 / insert 3 / replace 2.",
    "A[2]='m' と B[2]='m' は一致。斜めを引き継ぐ。": "A[2]='m' and B[2]='m' match. Inherit the diagonal.",
    "'m' != 'e'。削除 3/挿入 1/置換 2 の最小を取る。": "'m' != 'e'. Take the minimum of delete 3 / insert 1 / replace 2.",
    "'e' != 's'。削除 3/挿入 5/置換 4 の最小を取る。": "'e' != 's'. Take the minimum of delete 3 / insert 5 / replace 4.",
    "'e' != 'a'。削除 2/挿入 4/置換 3 の最小を取る。": "'e' != 'a'. Take the minimum of delete 2 / insert 4 / replace 3.",
    "'e' != 'm'。削除 1/挿入 3/置換 2 の最小を取る。": "'e' != 'm'. Take the minimum of delete 1 / insert 3 / replace 2.",
    "A[3]='e' と B[3]='e' は一致。斜めを引き継ぐ。": "A[3]='e' and B[3]='e' match. Inherit the diagonal.",
    "編集距離は 0。": "The edit distance is 0.",
    "'a' != 'b'。削除 2/挿入 2/置換 1 の最小を取る。": "'a' != 'b'. Take the minimum of delete 2 / insert 2 / replace 1.",
    "編集距離は 1。": "The edit distance is 1."
  },
  "details": {}
}
