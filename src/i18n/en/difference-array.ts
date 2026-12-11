import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Range Updates with a Difference Array",
  summary:
    "Record range additions using only the start and end differences, then accumulate once at the end to apply them to the original array.",
  pattern: "Difference Array — Range updates",
  problem:
    "Given the change in attendance for each event period, you want to compute the final count for each day all at once. You are given an integer array nums and multiple updates that add delta to range [l, r]. Return the array after applying all updates.",
  inputSpec:
    "Format: \"array | l-r:delta, ...\". If there are no updates, use - on the right side. Example: 1, 2, 3, 4 | 1-2:3, 0-1:-1",
  outputSpec: "Return the updated array as comma-separated values.",
  constraints: [
    "1 ≤ array length ≤ 10,000 (lesson examples are short)",
    "0 ≤ l ≤ r < n",
    "The number of updates is 0 or more",
  ],
  applicability: [
    "Many range additions are applied to the same array.",
    "Updates can be processed in bulk, and only the final result matters.",
    "Applying each update directly to the whole range causes repeated work.",
  ],
  counterexamples: [
    "If you need to return the intermediate result immediately after each update, process it on the spot or consider a different data structure.",
    "It cannot be used as-is for problems that ask for range minimum or maximum.",
    "If there are only point updates, a simple assignment is often enough.",
  ],
  insight:
    "Adding +delta to range [l, r] means the effect starts at l and ends at r+1. So put +delta at diff[l] and -delta at diff[r+1], then accumulate from left to right to apply all overlapping updates at once.",
  pitfalls: [
    "Place the cancellation at r+1, the position after the end. Placing it at r shifts the range by one element.",
    "When r is the last index, r+1 is outside the array, so no cancellation is needed.",
    "The accumulated value in diff is the \"change from the original value\", not nums[i] itself.",
  ],
  tags: ["Difference Array", "Range Updates", "Prefix Sums"],
  presets: ["Basic", "To the end", "No updates"],
  cases: ["Basic", "To the end", "No updates", "Overlapping updates"],
  complexityNote:
    "q is the number of updates. Each update only requires writing to 2 positions.",
  bruteForceName: "Scan the range for each update",
  bruteForce:
    "For each update, add delta from l to r. When there are many updates, the same elements are touched over and over.",
  steps: {
    "配列長 n を確認し、差分配列 diff を 0 で初期化する。":
      "Check the array length n and initialize the difference array diff with zeros.",
    "更新 1: 区間 [1, 2] に +3 を加える。":
      "Update 1: Add +3 to range [1, 2].",
    "diff[1] に 3 を足して 3 にする。":
      "Add 3 to diff[1], making it 3.",
    "diff[3] に -3 を足して -3 にする（区間の外で打ち消す）。":
      "Add -3 to diff[3], making it -3 (to cancel outside the range).",
    "更新 2: 区間 [0, 1] に -1 を加える。":
      "Update 2: Add -1 to range [0, 1].",
    "diff[0] に -1 を足して -1 にする。":
      "Add -1 to diff[0], making it -1.",
    "diff[2] に 1 を足して 1 にする（区間の外で打ち消す）。":
      "Add 1 to diff[2], making it 1 (to cancel outside the range).",
    "running = 0 で累積を始める。diff を左から足していく。":
      "Start accumulating with running = 0. Add diff from left to right.",
    "running += diff[0] で running = -1。この位置に効く増減が分かる。":
      "running += diff[0] gives running = -1. This reveals the net change affecting this position.",
    "result[0] = nums[0] + running = 1 + -1 = 0。":
      "result[0] = nums[0] + running = 1 + -1 = 0.",
    "running += diff[1] で running = 2。この位置に効く増減が分かる。":
      "running += diff[1] gives running = 2. This reveals the net change affecting this position.",
    "result[1] = nums[1] + running = 2 + 2 = 4。":
      "result[1] = nums[1] + running = 2 + 2 = 4.",
    "running += diff[2] で running = 3。この位置に効く増減が分かる。":
      "running += diff[2] gives running = 3. This reveals the net change affecting this position.",
    "result[2] = nums[2] + running = 3 + 3 = 6。":
      "result[2] = nums[2] + running = 3 + 3 = 6.",
    "running += diff[3] で running = 0。この位置に効く増減が分かる。":
      "running += diff[3] gives running = 0. This reveals the net change affecting this position.",
    "result[3] = nums[3] + running = 4 + 0 = 4。":
      "result[3] = nums[3] + running = 4 + 0 = 4.",
    "すべての更新を反映した結果は [0, 4, 6, 4]。":
      "The result after applying all updates is [0, 4, 6, 4].",
    "更新 1: 区間 [1, 2] に +2 を加える。":
      "Update 1: Add +2 to range [1, 2].",
    "diff[1] に 2 を足して 2 にする。":
      "Add 2 to diff[1], making it 2.",
    "r+1 が配列末尾の外なので、打ち消しは不要。":
      "r+1 is past the end of the array, so no cancellation is needed.",
    "running += diff[0] で running = 0。この位置に効く増減が分かる。":
      "running += diff[0] gives running = 0. This reveals the net change affecting this position.",
    "result[0] = nums[0] + running = 5 + 0 = 5。":
      "result[0] = nums[0] + running = 5 + 0 = 5.",
    "result[1] = nums[1] + running = 5 + 2 = 7。":
      "result[1] = nums[1] + running = 5 + 2 = 7.",
    "running += diff[2] で running = 2。この位置に効く増減が分かる。":
      "running += diff[2] gives running = 2. This reveals the net change affecting this position.",
    "result[2] = nums[2] + running = 5 + 2 = 7。":
      "result[2] = nums[2] + running = 5 + 2 = 7.",
    "すべての更新を反映した結果は [5, 7, 7]。":
      "The result after applying all updates is [5, 7, 7].",
    "result[0] = nums[0] + running = 3 + 0 = 3。":
      "result[0] = nums[0] + running = 3 + 0 = 3.",
    "running += diff[1] で running = 0。この位置に効く増減が分かる。":
      "running += diff[1] gives running = 0. This reveals the net change affecting this position.",
    "result[1] = nums[1] + running = 3 + 0 = 1。":
      "result[1] = nums[1] + running = 3 + 0 = 1.",
    "running += diff[2] で running = 0。この位置に効く増減が分かる。":
      "running += diff[2] gives running = 0. This reveals the net change affecting this position.",
    "result[2] = nums[2] + running = 4 + 0 = 4。":
      "result[2] = nums[2] + running = 4 + 0 = 4.",
    "すべての更新を反映した結果は [3, 1, 4]。":
      "The result after applying all updates is [3, 1, 4].",
    "更新 1: 区間 [0, 2] に +1 を加える。":
      "Update 1: Add +1 to range [0, 2].",
    "diff[0] に 1 を足して 1 にする。":
      "Add 1 to diff[0], making it 1.",
    "diff[3] に -1 を足して -1 にする（区間の外で打ち消す）。":
      "Add -1 to diff[3], making it -1 (to cancel outside the range).",
    "更新 2: 区間 [1, 3] に +2 を加える。":
      "Update 2: Add +2 to range [1, 3].",
    "running += diff[0] で running = 1。この位置に効く増減が分かる。":
      "running += diff[0] gives running = 1. This reveals the net change affecting this position.",
    "result[0] = nums[0] + running = 0 + 1 = 1。":
      "result[0] = nums[0] + running = 0 + 1 = 1.",
    "running += diff[1] で running = 3。この位置に効く増減が分かる。":
      "running += diff[1] gives running = 3. This reveals the net change affecting this position.",
    "result[1] = nums[1] + running = 0 + 3 = 3。":
      "result[1] = nums[1] + running = 0 + 3 = 3.",
    "result[2] = nums[2] + running = 0 + 3 = 3。":
      "result[2] = nums[2] + running = 0 + 3 = 3.",
    "running += diff[3] で running = 2。この位置に効く増減が分かる。":
      "running += diff[3] gives running = 2. This reveals the net change affecting this position.",
    "result[3] = nums[3] + running = 0 + 2 = 2。":
      "result[3] = nums[3] + running = 0 + 2 = 2.",
    "すべての更新を反映した結果は [1, 3, 3, 2]。":
      "The result after applying all updates is [1, 3, 3, 2].",
      "result[1] = nums[1] + running = 1 + 0 = 1。": "result[1] = nums[1] + running = 1 + 0 = 1.",
},
  details: {
    "差分配列では区間の始点に +delta、終点の次に -delta を置く。":
      "In a difference array, place +delta at the start of the range and -delta at the position after the end.",
  },
};

