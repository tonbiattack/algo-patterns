import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Jump Game II lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Jump Game II",
  "summary": "Expand the farthest reachable point from each position, and increment the jump count when you reach the end of the current jump range. Find the minimum number of jumps to reach the last index in O(n).",
  "pattern": "Greedy (layers of jump ranges)",
  "problem": "You are given an array nums where each element represents the maximum jump length from that position. Return the minimum number of jumps needed to reach the last index starting from the front (index 0). You may assume the last index is always reachable.",
  "inputSpec": "Number sequence (comma-separated) (e.g. 2, 3, 1, 1, 4)",
  "outputSpec": "Minimum number of jumps to reach the last index (integer)",
  "constraints": [
    "1 <= nums.length <= 12 (for illustration)",
    "0 <= nums[i] <= 20",
    "The last index is always reachable"
  ],
  "applicability": [
    "When you want to reach the goal in the fewest moves, but the reachable destinations from each position spread as an interval.",
    "When you want to handle BFS \"layers\" implicitly over an array and solve it without a queue.",
    "When you need the minimum number of jumps, not just whether the goal is reachable."
  ],
  "counterexamples": [
    "If you only need to know whether it is reachable, updating the farthest point as in Jump Game I is enough.",
    "If move costs are not uniform, this greedy approach does not work and something like Dijkstra is needed.",
    "If moves in the negative direction exist, the interval-layer idea cannot be used as-is."
  ],
  "insight": "Treat the range [i..currentEnd] reachable by the current jump as one layer. Scan through the layer to extend farthest = max(i + nums[i]), and when you reach the layer end currentEnd, commit \"the next jump\" and update currentEnd to farthest. Looking at each element once gives the minimum count.",
  "pitfalls": [
    "Loop only up to before nums.length - 1. Do not count an extra jump when you are already at the last element.",
    "Update farthest before the jump-commit check (because you can also extend from currentEnd itself).",
    "An array of length 1 has answer 0 (already at the goal)."
  ],
  "tags": [
    "greedy",
    "array",
    "bfs-like"
  ],
  "presets": [
    "Basic",
    "Another example",
    "Length 1"
  ],
  "cases": [
    "Basic",
    "Another example",
    "Length 1",
    "1 step each time"
  ],
  "complexityNote": "Just one pass through the array, with constant extra memory.",
  "bruteForceName": "Exhaustive DFS/BFS trying every jump from each position",
  "bruteForce": "Trying every possible jump destination causes branching to explode. BFS uses an explicit queue, but for this problem only the layer ends are enough.",
  "steps": {
    "ジャンプ回数 jumps = 0、現在の範囲の終端 currentEnd = 0、到達可能な最遠点 farthest = 0 で開始する。": "Start with jump count jumps = 0, current range end currentEnd = 0, and farthest reachable point farthest = 0.",
    "i=0（値 2）から届くのは i+nums[i]=2。farthest を 0 → 2 に更新。": "From i=0 (value 2), we can reach i+nums[i]=2. Update farthest from 0 → 2.",
    "i が currentEnd に到達したので、ここで 1 回ジャンプする。jumps=1。": "i reached currentEnd, so commit 1 jump here. jumps=1.",
    "次のジャンプで届く範囲の終端を farthest=2 に伸ばす。": "Extend the end of the range reachable by the next jump to farthest=2.",
    "i=1（値 3）から届くのは i+nums[i]=4。farthest を 2 → 4 に更新。": "From i=1 (value 3), we can reach i+nums[i]=4. Update farthest from 2 → 4.",
    "i=1 はまだ currentEnd=2 の手前。今のジャンプの範囲内なのでジャンプは増やさない。": "i=1 is still before currentEnd=2. It is within the current jump range, so do not increment the jump count.",
    "i=2（値 1）から届くのは i+nums[i]=3。farthest を 4 → 4 に更新。": "From i=2 (value 1), we can reach i+nums[i]=3. Update farthest from 4 → 4.",
    "i が currentEnd に到達したので、ここで 1 回ジャンプする。jumps=2。": "i reached currentEnd, so commit 1 jump here. jumps=2.",
    "次のジャンプで届く範囲の終端を farthest=4 に伸ばす。": "Extend the end of the range reachable by the next jump to farthest=4.",
    "currentEnd=4 が最後尾 4 以上に届いた。最小ジャンプ回数は 2。": "currentEnd=4 has reached at least the last index 4. The minimum number of jumps is 2.",
    "i=2（値 0）から届くのは i+nums[i]=2。farthest を 4 → 4 に更新。": "From i=2 (value 0), we can reach i+nums[i]=2. Update farthest from 4 → 4.",
    "配列の長さが 1 なので、すでにゴールにいる。ジャンプ回数は 0。": "The array length is 1, so we are already at the goal. The jump count is 0.",
    "i=0（値 1）から届くのは i+nums[i]=1。farthest を 0 → 1 に更新。": "From i=0 (value 1), we can reach i+nums[i]=1. Update farthest from 0 → 1.",
    "次のジャンプで届く範囲の終端を farthest=1 に伸ばす。": "Extend the end of the range reachable by the next jump to farthest=1.",
    "i=1（値 1）から届くのは i+nums[i]=2。farthest を 1 → 2 に更新。": "From i=1 (value 1), we can reach i+nums[i]=2. Update farthest from 1 → 2.",
    "i=2（値 1）から届くのは i+nums[i]=3。farthest を 2 → 3 に更新。": "From i=2 (value 1), we can reach i+nums[i]=3. Update farthest from 2 → 3.",
    "i が currentEnd に到達したので、ここで 1 回ジャンプする。jumps=3。": "i reached currentEnd, so commit 1 jump here. jumps=3.",
    "次のジャンプで届く範囲の終端を farthest=3 に伸ばす。": "Extend the end of the range reachable by the next jump to farthest=3.",
    "currentEnd=3 が最後尾 3 以上に届いた。最小ジャンプ回数は 3。": "currentEnd=3 has reached at least the last index 3. The minimum number of jumps is 3."
  },
  "details": {}
}
