import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Palindrome Partitioning lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Palindrome Partitioning",
  "summary": "Enumerate all ways to partition a string into palindromic pieces by trying cut points from left to right with backtracking.",
  "pattern": "Palindrome check + partition backtracking",
  "problem": "You are given a lowercase English string s. Find all ways to partition s so that every substring in the partition is a palindrome.\n\nExample: \"aab\" yields [\"a\",\"a\",\"b\"] and [\"aa\",\"b\"].",
  "inputSpec": "One lowercase English string (e.g. \"aab\"). Length is assumed to be 1–6.",
  "outputSpec": "Output each partition in the form [a,a,b], separated by spaces (e.g. [a,a,b] [aa,b]).",
  "constraints": [
    "1 ≤ s.length ≤ 6",
    "s consists of lowercase English letters only"
  ],
  "applicability": [
    "Enumerating all splits of a string into pieces that satisfy a condition",
    "When you try cut points from left to right and can prune branches that do not satisfy the condition"
  ],
  "counterexamples": [
    "If you only want the number of partitions, counting with DP is lighter",
    "When the string is long, the number of partitions explodes (exponential)"
  ],
  "insight": "Extend end to the right from position start, and only when s[start..end] is a palindrome do you take it and move on to start=end+1. Cut points that are not palindromes do not need to be explored further, so this becomes pruning.",
  "pitfalls": [
    "It is easy to mix up the boundaries of the palindrome check (inclusive start/end)",
    "If you do not record a copy of current during backtracking, shared references break it",
    "Record a solution only when start has reached the length of the string"
  ],
  "tags": [
    "Backtracking",
    "Palindrome",
    "String",
    "Partitioning"
  ],
  "presets": [
    "Basic",
    "All same",
    "No palindrome"
  ],
  "cases": [
    "Basic",
    "All same",
    "No palindrome",
    "Single character"
  ],
  "complexityNote": "In the worst case it tries every possible cut. Recursion depth is n",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "文字列 \"aab\" を回文の断片に分割する全組み合わせを探す。": "Find all combinations that partition the string \"aab\" into palindromic pieces.",
    "\"a\" (s[0..0]) を確認: 回文なので進む。": "Check \"a\" (s[0..0]): it is a palindrome, so continue.",
    "\"a\" を選んで次の位置 1 へ。current=[a]": "Choose \"a\" and move to next position 1. current=[a]",
    "\"a\" (s[1..1]) を確認: 回文なので進む。": "Check \"a\" (s[1..1]): it is a palindrome, so continue.",
    "\"a\" を選んで次の位置 2 へ。current=[a,a]": "Choose \"a\" and move to next position 2. current=[a,a]",
    "\"b\" (s[2..2]) を確認: 回文なので進む。": "Check \"b\" (s[2..2]): it is a palindrome, so continue.",
    "\"b\" を選んで次の位置 3 へ。current=[a,a,b]": "Choose \"b\" and move to next position 3. current=[a,a,b]",
    "末尾に到達。分割 [a,a,b] を記録する。": "Reached the end. Record partition [a,a,b].",
    "バックトラック: \"b\" を外す。current=[a,a]": "Backtrack: remove \"b\". current=[a,a]",
    "バックトラック: \"a\" を外す。current=[a]": "Backtrack: remove \"a\". current=[a]",
    "\"ab\" (s[1..2]) を確認: 回文ではないので枝刈り。": "Check \"ab\" (s[1..2]): not a palindrome, so prune.",
    "バックトラック: \"a\" を外す。current=[]": "Backtrack: remove \"a\". current=[]",
    "\"aa\" (s[0..1]) を確認: 回文なので進む。": "Check \"aa\" (s[0..1]): it is a palindrome, so continue.",
    "\"aa\" を選んで次の位置 2 へ。current=[aa]": "Choose \"aa\" and move to next position 2. current=[aa]",
    "\"b\" を選んで次の位置 3 へ。current=[aa,b]": "Choose \"b\" and move to next position 3. current=[aa,b]",
    "末尾に到達。分割 [aa,b] を記録する。": "Reached the end. Record partition [aa,b].",
    "バックトラック: \"b\" を外す。current=[aa]": "Backtrack: remove \"b\". current=[aa]",
    "バックトラック: \"aa\" を外す。current=[]": "Backtrack: remove \"aa\". current=[]",
    "\"aab\" (s[0..2]) を確認: 回文ではないので枝刈り。": "Check \"aab\" (s[0..2]): not a palindrome, so prune.",
    "全探索完了。2 個の分割が見つかった。": "Search complete. Found 2 partitions.",
    "文字列 \"aaa\" を回文の断片に分割する全組み合わせを探す。": "Find all combinations that partition the string \"aaa\" into palindromic pieces.",
    "\"a\" (s[2..2]) を確認: 回文なので進む。": "Check \"a\" (s[2..2]): it is a palindrome, so continue.",
    "\"a\" を選んで次の位置 3 へ。current=[a,a,a]": "Choose \"a\" and move to next position 3. current=[a,a,a]",
    "末尾に到達。分割 [a,a,a] を記録する。": "Reached the end. Record partition [a,a,a].",
    "バックトラック: \"a\" を外す。current=[a,a]": "Backtrack: remove \"a\". current=[a,a]",
    "\"aa\" (s[1..2]) を確認: 回文なので進む。": "Check \"aa\" (s[1..2]): it is a palindrome, so continue.",
    "\"aa\" を選んで次の位置 3 へ。current=[a,aa]": "Choose \"aa\" and move to next position 3. current=[a,aa]",
    "末尾に到達。分割 [a,aa] を記録する。": "Reached the end. Record partition [a,aa].",
    "バックトラック: \"aa\" を外す。current=[a]": "Backtrack: remove \"aa\". current=[a]",
    "\"a\" を選んで次の位置 3 へ。current=[aa,a]": "Choose \"a\" and move to next position 3. current=[aa,a]",
    "末尾に到達。分割 [aa,a] を記録する。": "Reached the end. Record partition [aa,a].",
    "バックトラック: \"a\" を外す。current=[aa]": "Backtrack: remove \"a\". current=[aa]",
    "\"aaa\" (s[0..2]) を確認: 回文なので進む。": "Check \"aaa\" (s[0..2]): it is a palindrome, so continue.",
    "\"aaa\" を選んで次の位置 3 へ。current=[aaa]": "Choose \"aaa\" and move to next position 3. current=[aaa]",
    "末尾に到達。分割 [aaa] を記録する。": "Reached the end. Record partition [aaa].",
    "バックトラック: \"aaa\" を外す。current=[]": "Backtrack: remove \"aaa\". current=[]",
    "全探索完了。4 個の分割が見つかった。": "Search complete. Found 4 partitions.",
    "文字列 \"abc\" を回文の断片に分割する全組み合わせを探す。": "Find all combinations that partition the string \"abc\" into palindromic pieces.",
    "\"b\" (s[1..1]) を確認: 回文なので進む。": "Check \"b\" (s[1..1]): it is a palindrome, so continue.",
    "\"b\" を選んで次の位置 2 へ。current=[a,b]": "Choose \"b\" and move to next position 2. current=[a,b]",
    "\"c\" (s[2..2]) を確認: 回文なので進む。": "Check \"c\" (s[2..2]): it is a palindrome, so continue.",
    "\"c\" を選んで次の位置 3 へ。current=[a,b,c]": "Choose \"c\" and move to next position 3. current=[a,b,c]",
    "末尾に到達。分割 [a,b,c] を記録する。": "Reached the end. Record partition [a,b,c].",
    "バックトラック: \"c\" を外す。current=[a,b]": "Backtrack: remove \"c\". current=[a,b]",
    "バックトラック: \"b\" を外す。current=[a]": "Backtrack: remove \"b\". current=[a]",
    "\"bc\" (s[1..2]) を確認: 回文ではないので枝刈り。": "Check \"bc\" (s[1..2]): not a palindrome, so prune.",
    "\"ab\" (s[0..1]) を確認: 回文ではないので枝刈り。": "Check \"ab\" (s[0..1]): not a palindrome, so prune.",
    "\"abc\" (s[0..2]) を確認: 回文ではないので枝刈り。": "Check \"abc\" (s[0..2]): not a palindrome, so prune.",
    "全探索完了。1 個の分割が見つかった。": "Search complete. Found 1 partition.",
    "文字列 \"a\" を回文の断片に分割する全組み合わせを探す。": "Find all combinations that partition the string \"a\" into palindromic pieces.",
    "末尾に到達。分割 [a] を記録する。": "Reached the end. Record partition [a]."
  },
  "details": {}
}
