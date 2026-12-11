import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Kadane's Algorithm (Maximum Subarray Sum)",
  summary:
    "Discard a negative running sum and update the best subarray ending at the current position in a single pass.",
  pattern: "Kadane — Maximum contiguous subarray sum",
  problem:
    "You are given a sequence of integers representing daily gains and losses. When choosing one contiguous interval, return the largest possible sum. You must choose at least one element.",
  inputSpec:
    "Enter a comma-separated integer sequence. Example: -2, 1, -3, 4, -1, 2, 1, -5, 4",
  outputSpec: "The maximum subarray sum (an integer).",
  constraints: [
    "1 ≤ number of elements ≤ 10^4 (lesson examples are short)",
    "Each element is an integer (negative values are allowed)",
    "An empty interval cannot be chosen",
  ],
  applicability: [
    "You want to maximize the sum of a contiguous interval.",
    "You can decide left to right whether to cut here.",
    "Trying every interval causes a lot of repeated computation.",
  ],
  counterexamples: [
    "If you can choose non-contiguous elements, it becomes a subset problem, not a subarray problem.",
    "If there are strong extra constraints on interval length (such as upper or lower bounds), you need to handle those constraints separately.",
    "If you need to count intervals whose sum is exactly k rather than the maximum sum, a different technique is required.",
  ],
  insight:
    "The best interval ending at position i is either \"start at i alone\" or \"extend the best interval ending at i-1 by adding i\". If the sum up to the previous position is negative, there is no benefit in extending it, so it can be discarded.",
  pitfalls: [
    "When all elements are negative, the answer is the maximum element (the negative number closest to 0), not 0.",
    "When you discard current, reset the interval start position to i as well.",
    "Update best after updating current.",
  ],
  tags: ["Kadane", "DP", "Subarray"],
  presets: ["Basic", "All negative", "Mixed"],
  cases: ["Basic", "All negative", "Single element", "Mixed"],
  complexityNote:
    "The scan runs once, and only a few variables of state are kept.",
  bruteForceName: "Try all intervals",
  bruteForce:
    "Try every pair of start and end points and compare their sums. Correct, but it recomputes the same intervals repeatedly.",
  steps: {
    "最初の要素 -2 を現在の和・最大の和として始める。":
      "Start with the first element -2 as both the current sum and the maximum sum.",
    "i=1（値 1）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=1 (value 1). Decide whether to extend the current interval or start over here.",
    "current が負なので捨てて、1 から新しく始める。current=1。":
      "current is negative, so discard it and start fresh at 1. current=1.",
    "current が best を超えたので最大区間を更新。best=1（[1, 1]）。":
      "current exceeds best, so update the maximum interval. best=1 ([1, 1]).",
    "i=2（値 -3）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=2 (value -3). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[2] を足す。current=-2。":
      "current is not negative, so add nums[2]. current=-2.",
    "best=1 の方が大きいので更新しない。":
      "best=1 is larger, so do not update.",
    "i=3（値 4）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=3 (value 4). Decide whether to extend the current interval or start over here.",
    "current が負なので捨てて、3 から新しく始める。current=4。":
      "current is negative, so discard it and start fresh at 3. current=4.",
    "current が best を超えたので最大区間を更新。best=4（[3, 3]）。":
      "current exceeds best, so update the maximum interval. best=4 ([3, 3]).",
    "i=4（値 -1）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=4 (value -1). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[4] を足す。current=3。":
      "current is not negative, so add nums[4]. current=3.",
    "best=4 の方が大きいので更新しない。":
      "best=4 is larger, so do not update.",
    "i=5（値 2）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=5 (value 2). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[5] を足す。current=5。":
      "current is not negative, so add nums[5]. current=5.",
    "current が best を超えたので最大区間を更新。best=5（[3, 5]）。":
      "current exceeds best, so update the maximum interval. best=5 ([3, 5]).",
    "i=6（値 1）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=6 (value 1). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[6] を足す。current=6。":
      "current is not negative, so add nums[6]. current=6.",
    "current が best を超えたので最大区間を更新。best=6（[3, 6]）。":
      "current exceeds best, so update the maximum interval. best=6 ([3, 6]).",
    "i=7（値 -5）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=7 (value -5). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[7] を足す。current=1。":
      "current is not negative, so add nums[7]. current=1.",
    "best=6 の方が大きいので更新しない。":
      "best=6 is larger, so do not update.",
    "i=8（値 4）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=8 (value 4). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[8] を足す。current=5。":
      "current is not negative, so add nums[8]. current=5.",
    "最大部分配列和は 6。区間 [3, 6] が答えになる。":
      "The maximum subarray sum is 6. The interval [3, 6] is the answer.",
    "最初の要素 -3 を現在の和・最大の和として始める。":
      "Start with the first element -3 as both the current sum and the maximum sum.",
    "i=1（値 -4）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=1 (value -4). Decide whether to extend the current interval or start over here.",
    "current が負なので捨てて、1 から新しく始める。current=-4。":
      "current is negative, so discard it and start fresh at 1. current=-4.",
    "best=-3 の方が大きいので更新しない。":
      "best=-3 is larger, so do not update.",
    "i=2（値 -2）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=2 (value -2). Decide whether to extend the current interval or start over here.",
    "current が負なので捨てて、2 から新しく始める。current=-2。":
      "current is negative, so discard it and start fresh at 2. current=-2.",
    "current が best を超えたので最大区間を更新。best=-2（[2, 2]）。":
      "current exceeds best, so update the maximum interval. best=-2 ([2, 2]).",
    "i=3（値 -8）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=3 (value -8). Decide whether to extend the current interval or start over here.",
    "current が負なので捨てて、3 から新しく始める。current=-8。":
      "current is negative, so discard it and start fresh at 3. current=-8.",
    "best=-2 の方が大きいので更新しない。":
      "best=-2 is larger, so do not update.",
    "最大部分配列和は -2。区間 [2, 2] が答えになる。":
      "The maximum subarray sum is -2. The interval [2, 2] is the answer.",
    "最初の要素 5 を現在の和・最大の和として始める。":
      "Start with the first element 5 as both the current sum and the maximum sum.",
    "i=1（値 -1）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=1 (value -1). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[1] を足す。current=4。":
      "current is not negative, so add nums[1]. current=4.",
    "best=5 の方が大きいので更新しない。":
      "best=5 is larger, so do not update.",
    "i=2（値 5）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=2 (value 5). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[2] を足す。current=9。":
      "current is not negative, so add nums[2]. current=9.",
    "current が best を超えたので最大区間を更新。best=9（[0, 2]）。":
      "current exceeds best, so update the maximum interval. best=9 ([0, 2]).",
    "i=3（値 -10）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=3 (value -10). Decide whether to extend the current interval or start over here.",
    "current は負ではないので nums[3] を足す。current=-1。":
      "current is not negative, so add nums[3]. current=-1.",
    "best=9 の方が大きいので更新しない。":
      "best=9 is larger, so do not update.",
    "i=4（値 3）を見る。現在の区間に足すか、ここからやり直すか決める。":
      "Look at i=4 (value 3). Decide whether to extend the current interval or start over here.",
    "current が負なので捨てて、4 から新しく始める。current=3。":
      "current is negative, so discard it and start fresh at 4. current=3.",
    "最大部分配列和は 9。区間 [0, 2] が答えになる。":
      "The maximum subarray sum is 9. The interval [0, 2] is the answer.",
    "最初の要素 7 を現在の和・最大の和として始める。":
      "Start with the first element 7 as both the current sum and the maximum sum.",
    "最大部分配列和は 7。区間 [0, 0] が答えになる。":
      "The maximum subarray sum is 7. The interval [0, 0] is the answer.",
  },
  details: {
    "current が負なら、ここまでを引きずるより今の要素だけで始めた方が良い。":
      "If current is negative, it is better to start from just the current element than to carry the negative sum forward.",
  },
};

