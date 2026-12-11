import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Jump Game lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Jump Game",
  "summary": "Update the farthest reachable point from the left. If the current position goes past the farthest point, you are stuck; if you can reach the end, you succeed.",
  "pattern": "Greedy — extend the farthest reachable point",
  "problem": "Given an array nums where each element represents the maximum jump length from that position, determine whether you can reach the last element from the first while updating the reachable range.",
  "inputSpec": "Number sequence (comma-separated) (e.g. 2, 3, 1, 1, 4)",
  "outputSpec": "true if reachable, false otherwise",
  "constraints": [
    "1 ≤ nums.length ≤ 12 (for illustration)",
    "0 ≤ nums[i] ≤ 20"
  ],
  "applicability": [
    "You can decide by scanning from left to right using only \"how far can we reach now\".",
    "The greedy choice of locally extending the farthest matches the overall reachability.",
    "You want to avoid a DP table and use only O(1) extra memory."
  ],
  "counterexamples": [
    "If you want the minimum number of jumps, it becomes a different greedy/DP (BFS-like layers).",
    "If there are negative moves or moves with costs, this simple farthest update is not enough.",
    "If you need the actual path that reaches the end exactly, a different reconstruction is required."
  ],
  "insight": "If you can stand at position i, you can reach i+nums[i]. It is enough to keep maximizing farthest within the range reachable so far. The moment i exceeds farthest, nothing beyond that can ever be reached.",
  "pitfalls": [
    "First rule out the case where the current position i itself is unreachable (i > farthest).",
    "If farthest becomes greater than or equal to the last index, you can return true early.",
    "An array of length 1 is already at the goal, so it is true."
  ],
  "tags": [
    "Greedy",
    "Array",
    "Reachability"
  ],
  "presets": [
    "Basic (reachable)",
    "Unreachable",
    "Only zeros"
  ],
  "cases": [
    "Reachable",
    "Unreachable",
    "Only zeros",
    "Zero at start"
  ],
  "complexityNote": "Just one pass over the array.",
  "bruteForceName": "DFS trying every jump from each position",
  "bruteForce": "Trying every possible jump target causes branching to grow.",
  "steps": {
    "最遠到達点 farthest = 0 から始める": "Start with farthest reachable point farthest = 0",
    "位置 0（値 2）を見る": "Look at position 0 (value 2)",
    "ここから届く範囲は 0 + 2 = 2": "The range reachable from here is 0 + 2 = 2",
    "farthest を 2 に更新": "Update farthest to 2",
    "位置 1（値 3）を見る": "Look at position 1 (value 3)",
    "ここから届く範囲は 1 + 3 = 4": "The range reachable from here is 1 + 3 = 4",
    "farthest を 4 に更新": "Update farthest to 4",
    "farthest が最後尾 4 以上になったので到達可能": "farthest is at least the last index 4, so it is reachable",
    "位置 0（値 3）を見る": "Look at position 0 (value 3)",
    "ここから届く範囲は 0 + 3 = 3": "The range reachable from here is 0 + 3 = 3",
    "farthest を 3 に更新": "Update farthest to 3",
    "位置 1（値 2）を見る": "Look at position 1 (value 2)",
    "ここから届く範囲は 1 + 2 = 3": "The range reachable from here is 1 + 2 = 3",
    "位置 2（値 1）を見る": "Look at position 2 (value 1)",
    "ここから届く範囲は 2 + 1 = 3": "The range reachable from here is 2 + 1 = 3",
    "位置 3（値 0）を見る": "Look at position 3 (value 0)",
    "ここから届く範囲は 3 + 0 = 3": "The range reachable from here is 3 + 0 = 3",
    "位置 4（値 4）を見る": "Look at position 4 (value 4)",
    "i=4 が farthest=3 を超えた。ここには届かない": "i=4 exceeds farthest=3. This position cannot be reached",
    "位置 0（値 0）を見る": "Look at position 0 (value 0)",
    "ここから届く範囲は 0 + 0 = 0": "The range reachable from here is 0 + 0 = 0",
    "farthest が最後尾 0 以上になったので到達可能": "farthest is at least the last index 0, so it is reachable",
    "位置 1（値 1）を見る": "Look at position 1 (value 1)",
    "i=1 が farthest=0 を超えた。ここには届かない": "i=1 exceeds farthest=0. This position cannot be reached"
  },
  "details": {}
}
