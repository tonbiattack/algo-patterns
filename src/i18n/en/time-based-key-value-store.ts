import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Time Based Key-Value Store lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Time Based Key Value Store",
  "summary": "For each key, keep an ascending array of (timestamp, value), and on get use binary search to find the largest timestamp that is <= the query.",
  "pattern": "Hash Map + Binary Search — timestamped history",
  "problem": "Design a time-based key-value store. set(key, value, timestamp) stores the value. get(key, timestamp) returns the value with the largest timestamp that is <= timestamp for that key. If none exists, return an empty string.",
  "inputSpec": "One operation per line. set: \"set key value timestamp\", get: \"get key timestamp\". Lines are separated by a newline or ;. Example: set foo bar 1; get foo 1; get foo 3",
  "outputSpec": "Output the results of get operations in order, comma-separated (empty string is \"\")",
  "constraints": [
    "1 ≤ number of operations ≤ 12",
    "key, value are strings without whitespace",
    "timestamp is an integer >= 1",
    "set timestamps are strictly increasing for the same key"
  ],
  "applicability": [
    "Values are accumulated for the same key over time and you need to look up a past point in time.",
    "Because set timestamps arrive in ascending order, each key's history array is naturally sorted.",
    "You want to retrieve \"the latest at or before the given time\" quickly (binary search instead of linear scan)."
  ],
  "counterexamples": [
    "If timestamps do not arrive in ascending order, the array's sorted order breaks and binary search cannot be used.",
    "If you only need to retrieve \"exactly that time\", a single-level hash map is enough.",
    "If deletions/updates to history happen frequently, the cost of maintaining the array structure changes."
  ],
  "insight": "Look up by key in a dictionary, and store the value as a history array sorted by time ascending. set is an O(1) append to the end. get is O(log n) because it binary-searches for \"the rightmost position with timestamp <= query\". The choice of data structure determines the cost of each operation.",
  "pitfalls": [
    "get is \"the largest at or below\", not \"an exact match\". You need an upper-bound-style check.",
    "If the key does not exist / no timestamp satisfies the condition, return an empty string.",
    "The premise that set timestamps are ascending is the basis for binary search. If that premise breaks, it breaks."
  ],
  "tags": [
    "Hash Map",
    "Binary Search",
    "Design"
  ],
  "presets": [
    "Basic",
    "Unregistered/past"
  ],
  "cases": [
    "Basic",
    "Unregistered/past",
    "Multiple keys"
  ],
  "complexityNote": "n is the number of entries stored for that key.",
  "bruteForceName": "Linear scan on get",
  "bruteForce": "Scanning backward through the history is correct, but get becomes slow when the history is long.",
  "steps": {
    "空のストアを用意する。各キーに (timestamp, value) の配列を持つ。": "Prepare an empty store. Each key holds an array of (timestamp, value).",
    "set foo = \"bar\" @1。配列末尾に追加（timestampは昇順で来る）。": "set foo = \"bar\" @1. Append to the end of the array (timestamps arrive in ascending order).",
    "get foo @1。timestamp <= 1 の最大位置は 0（t=1）。値 \"bar\"。": "get foo @1. The rightmost position with timestamp <= 1 is 0 (t=1). Value \"bar\".",
    "get foo @3。timestamp <= 3 の最大位置は 0（t=1）。値 \"bar\"。": "get foo @3. The rightmost position with timestamp <= 3 is 0 (t=1). Value \"bar\".",
    "set foo = \"bar2\" @4。配列末尾に追加（timestampは昇順で来る）。": "set foo = \"bar2\" @4. Append to the end of the array (timestamps arrive in ascending order).",
    "get foo @4。timestamp <= 4 の最大位置は 1（t=4）。値 \"bar2\"。": "get foo @4. The rightmost position with timestamp <= 4 is 1 (t=4). Value \"bar2\".",
    "get foo @5。timestamp <= 5 の最大位置は 1（t=4）。値 \"bar2\"。": "get foo @5. The rightmost position with timestamp <= 5 is 1 (t=4). Value \"bar2\".",
    "全操作完了。get の結果: bar, bar, bar2, bar2": "All operations complete. get results: bar, bar, bar2, bar2",
    "set a = \"x\" @2。配列末尾に追加（timestampは昇順で来る）。": "set a = \"x\" @2. Append to the end of the array (timestamps arrive in ascending order).",
    "get a @1。timestamp <= 1 の値は存在しない。空文字。": "get a @1. No value exists with timestamp <= 1. Empty string.",
    "get a @2。timestamp <= 2 の最大位置は 0（t=2）。値 \"x\"。": "get a @2. The rightmost position with timestamp <= 2 is 0 (t=2). Value \"x\".",
    "get b @2。timestamp <= 2 の値は存在しない。空文字。": "get b @2. No value exists with timestamp <= 2. Empty string.",
    "全操作完了。get の結果: \"\", x, \"\"": "All operations complete. get results: \"\", x, \"\"",
    "set k1 = \"v1\" @1。配列末尾に追加（timestampは昇順で来る）。": "set k1 = \"v1\" @1. Append to the end of the array (timestamps arrive in ascending order).",
    "set k2 = \"v2\" @2。配列末尾に追加（timestampは昇順で来る）。": "set k2 = \"v2\" @2. Append to the end of the array (timestamps arrive in ascending order).",
    "get k1 @2。timestamp <= 2 の最大位置は 0（t=1）。値 \"v1\"。": "get k1 @2. The rightmost position with timestamp <= 2 is 0 (t=1). Value \"v1\".",
    "get k2 @2。timestamp <= 2 の最大位置は 0（t=2）。値 \"v2\"。": "get k2 @2. The rightmost position with timestamp <= 2 is 0 (t=2). Value \"v2\".",
    "全操作完了。get の結果: v1, v2": "All operations complete. get results: v1, v2"
  },
  "details": {}
}
