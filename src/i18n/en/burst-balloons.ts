import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: 'Burst Balloons',
  summary: 'Replace the order of bursting balloons with an interval DP that tries all candidates for the balloon burst last, and compute the maximum coins.',
  pattern: 'Interval DP (try all candidates for the balloon burst last)',
  problem: 'A row of balloons has a value on each. When you burst one balloon, you earn `value_left × value_burst × value_right` coins. If there is no balloon on one side, treat that side as 1. Return the maximum coins you can obtain by bursting all balloons.\n\nInput is a comma-separated list of balloon values. Output is the maximum coins.',
  inputSpec: 'Input balloon values as comma-separated values on one line. Example: `3,1,5,8`',
  outputSpec: 'Return the maximum coins. Example: `167`',
  constraints: [
    'Number of balloons is 1–9',
    'Each value is 1–20'
  ],
  applicability: [
    'When the result depends on burst order and trying all permutations is impractical.',
    'When deciding “the last balloon burst” makes the left and right intervals independent.',
    'When only the values outside the interval matter at the moment the interval is closed.'
  ],
  counterexamples: [
    'If left and right intervals affect each other (neighbors are not determined by values outside the interval), this split does not apply.',
    'If it is pick/not-pick per item rather than burst order, use subset-sum style DP instead.'
  ],
  insight: 'If you think of “the first balloon burst,” the sides shrink, but if you think of “the last balloon burst k,” then at that time the neighbors are only `l` and `r`. So define `dp[l][r]` as the maximum coins for interval `(l, r)`, and for each possible `k` (burst last) try `dp[l][k] + dp[k][r] + a[l] × a[k] × a[r]`. Iterate intervals by increasing length so subintervals are already computed.',
  pitfalls: [
    'Thinking the neighbor of the last-burst balloon is the neighbor in the original array (the true neighbors are `l, r` outside the interval).',
    'Iterating intervals in decreasing length and referencing subintervals that have not been computed yet.',
    'Forgetting to add boundary sentinels `1`, forcing special cases for end balloons.'
  ],
  tags: [
    'dynamic-programming',
    'interval-dp',
    'divide-and-conquer',
    'maximization'
  ],
  presets: [
    'basic',
    '2 balloons',
    '1 balloon',
    '3 balloons'
  ],
  cases: [
    'basic',
    '2 balloons',
    '1 balloon',
    '3 balloons'
  ],
  complexityNote: 'n is the number of balloons excluding sentinels. O(n²) intervals × O(n) choices for the last burst.',
  bruteForceName: 'Try all burst orderings',
  bruteForce: 'Enumerate all permutations of burst order and sum coins to take the maximum. Even for n around 9 there are over 360k orderings (about 36 × 10⁴), much worse than the O(n³) interval DP.',
  steps: {
    "端に番兵 1 を足して a = [1, 3, 1, 5, 8, 1]。番兵は割らないが、最後の隣として使う。": "Add sentinels `1` at both ends so `a = [1, 3, 1, 5, 8, 1]`. Sentinels are never burst but are used as neighbors when closing intervals.",
    "dp[l][r] は区間 (l, r) の風船を全部割ったときの最大コイン。空の区間は 0。": "`dp[l][r]` is the maximum coins from bursting all balloons in interval `(l, r)`. Empty intervals give 0.",
    "区間を広げる: l=0, r=2（長さ 2）の最大コインを求める。": "Expand interval: find max coins for `l=0, r=2` (length 2).",
    "k=1 を最後に割ると、左右は独立。0 + 0 + 1×3×1 = 3。": "If `k=1` is burst last, sides are independent: `0 + 0 + 1×3×1 = 3`.",
    "区間を広げる: l=1, r=3（長さ 2）の最大コインを求める。": "Expand interval: find max coins for `l=1, r=3` (length 2).",
    "k=2 を最後に割ると、左右は独立。0 + 0 + 3×1×5 = 15。": "If `k=2` is burst last, sides are independent: `0 + 0 + 3×1×5 = 15`.",
    "区間を広げる: l=2, r=4（長さ 2）の最大コインを求める。": "Expand interval: find max coins for `l=2, r=4` (length 2).",
    "k=3 を最後に割ると、左右は独立。0 + 0 + 1×5×8 = 40。": "If `k=3` is burst last, sides are independent: `0 + 0 + 1×5×8 = 40`.",
    "区間を広げる: l=3, r=5（長さ 2）の最大コインを求める。": "Expand interval: find max coins for `l=3, r=5` (length 2).",
    "k=4 を最後に割ると、左右は独立。0 + 0 + 5×8×1 = 40。": "If `k=4` is burst last, sides are independent: `0 + 0 + 5×8×1 = 40`.",
    "区間を広げる: l=0, r=3（長さ 3）の最大コインを求める。": "Expand interval: find max coins for `l=0, r=3` (length 3).",
    "k=1 を最後に割ると、左右は独立。0 + 15 + 1×3×5 = 30。": "If `k=1` is burst last, sides are independent: `0 + 15 + 1×3×5 = 30`.",
    "k=2 を最後に割ると、左右は独立。3 + 0 + 1×1×5 = 8。": "If `k=2` is burst last, sides are independent: `3 + 0 + 1×1×5 = 8`.",
    "区間を広げる: l=1, r=4（長さ 3）の最大コインを求める。": "Expand interval: find max coins for `l=1, r=4` (length 3).",
    "k=2 を最後に割ると、左右は独立。0 + 40 + 3×1×8 = 64。": "If `k=2` is burst last, sides are independent: `0 + 40 + 3×1×8 = 64`.",
    "k=3 を最後に割ると、左右は独立。15 + 0 + 3×5×8 = 135。": "If `k=3` is burst last, sides are independent: `15 + 0 + 3×5×8 = 135`.",
    "区間を広げる: l=2, r=5（長さ 3）の最大コインを求める。": "Expand interval: find max coins for `l=2, r=5` (length 3).",
    "k=3 を最後に割ると、左右は独立。0 + 40 + 1×5×1 = 45。": "If `k=3` is burst last, sides are independent: `0 + 40 + 1×5×1 = 45`.",
    "k=4 を最後に割ると、左右は独立。40 + 0 + 1×8×1 = 48。": "If `k=4` is burst last, sides are independent: `40 + 0 + 1×8×1 = 48`.",
    "区間を広げる: l=0, r=4（長さ 4）の最大コインを求める。": "Expand interval: find max coins for `l=0, r=4` (length 4).",
    "k=1 を最後に割ると、左右は独立。0 + 135 + 1×3×8 = 159。": "If `k=1` is burst last, sides are independent: `0 + 135 + 1×3×8 = 159`.",
    "k=2 を最後に割ると、左右は独立。3 + 40 + 1×1×8 = 51。": "If `k=2` is burst last, sides are independent: `3 + 40 + 1×1×8 = 51`.",
    "k=3 を最後に割ると、左右は独立。30 + 0 + 1×5×8 = 70。": "If `k=3` is burst last, sides are independent: `30 + 0 + 1×5×8 = 70`.",
    "区間を広げる: l=1, r=5（長さ 4）の最大コインを求める。": "Expand interval: find max coins for `l=1, r=5` (length 4).",
    "k=2 を最後に割ると、左右は独立。0 + 48 + 3×1×1 = 51。": "If `k=2` is burst last, sides are independent: `0 + 48 + 3×1×1 = 51`.",
    "k=3 を最後に割ると、左右は独立。15 + 40 + 3×5×1 = 70。": "If `k=3` is burst last, sides are independent: `15 + 40 + 3×5×1 = 70`.",
    "k=4 を最後に割ると、左右は独立。135 + 0 + 3×8×1 = 159。": "If `k=4` is burst last, sides are independent: `135 + 0 + 3×8×1 = 159`.",
    "区間を広げる: l=0, r=5（長さ 5）の最大コインを求める。": "Expand interval: find max coins for `l=0, r=5` (length 5).",
    "k=1 を最後に割ると、左右は独立。0 + 159 + 1×3×1 = 162。": "If `k=1` is burst last, sides are independent: `0 + 159 + 1×3×1 = 162`.",
    "k=2 を最後に割ると、左右は独立。3 + 48 + 1×1×1 = 52。": "If `k=2` is burst last, sides are independent: `3 + 48 + 1×1×1 = 52`.",
    "k=3 を最後に割ると、左右は独立。30 + 40 + 1×5×1 = 75。": "If `k=3` is burst last, sides are independent: `30 + 40 + 1×5×1 = 75`.",
    "k=4 を最後に割ると、左右は独立。159 + 0 + 1×8×1 = 167。": "If `k=4` is burst last, sides are independent: `159 + 0 + 1×8×1 = 167`.",
    "すべての区間を計算した。全体 (0, 5) の最大コインは 167。": "All intervals computed. The maximum coins for the full interval `(0, 5)` is 167.",
    "端に番兵 1 を足して a = [1, 1, 5, 1]。番兵は割らないが、最後の隣として使う。": "Add sentinels `1` so `a = [1, 1, 5, 1]`.",
    "k=1 を最後に割ると、左右は独立。0 + 0 + 1×1×5 = 5。": "If `k=1` is burst last, sides are independent: `0 + 0 + 1×1×5 = 5`.",
    "k=2 を最後に割ると、左右は独立。0 + 0 + 1×5×1 = 5。": "If `k=2` is burst last, sides are independent: `0 + 0 + 1×5×1 = 5`.",
    "k=1 を最後に割ると、左右は独立。0 + 5 + 1×1×1 = 6。": "If `k=1` is burst last, sides are independent: `0 + 5 + 1×1×1 = 6`.",
    "k=2 を最後に割ると、左右は独立。5 + 0 + 1×5×1 = 10。": "If `k=2` is burst last, sides are independent: `5 + 0 + 1×5×1 = 10`.",
    "すべての区間を計算した。全体 (0, 3) の最大コインは 10。": "All intervals computed. The maximum coins for the full interval `(0, 3)` is 10.",
    "端に番兵 1 を足して a = [1, 2, 1]。番兵は割らないが、最後の隣として使う。": "Add sentinels `1` so `a = [1, 2, 1]`.",
    "k=1 を最後に割ると、左右は独立。0 + 0 + 1×2×1 = 2。": "If `k=1` is burst last, sides are independent: `0 + 0 + 1×2×1 = 2`.",
    "すべての区間を計算した。全体 (0, 2) の最大コインは 2。": "All intervals computed. The maximum coins for the full interval `(0, 2)` is 2.",
    "端に番兵 1 を足して a = [1, 1, 2, 3, 1]。番兵は割らないが、最後の隣として使う。": "Add sentinels `1` so `a = [1, 1, 2, 3, 1]`.",
    "k=1 を最後に割ると、左右は独立。0 + 0 + 1×1×2 = 2。": "If `k=1` is burst last, sides are independent: `0 + 0 + 1×1×2 = 2`.",
    "k=2 を最後に割ると、左右は独立。0 + 0 + 1×2×3 = 6。": "If `k=2` is burst last, sides are independent: `0 + 0 + 1×2×3 = 6`.",
    "k=3 を最後に割ると、左右は独立。0 + 0 + 2×3×1 = 6。": "If `k=3` is burst last, sides are independent: `0 + 0 + 2×3×1 = 6`.",
    "k=1 を最後に割ると、左右は独立。0 + 6 + 1×1×3 = 9。": "If `k=1` is burst last, sides are independent: `0 + 6 + 1×1×3 = 9`.",
    "k=2 を最後に割ると、左右は独立。2 + 0 + 1×2×3 = 8。": "If `k=2` is burst last, sides are independent: `2 + 0 + 1×2×3 = 8`.",
    "k=2 を最後に割ると、左右は独立。0 + 6 + 1×2×1 = 8。": "If `k=2` is burst last, sides are independent: `0 + 6 + 1×2×1 = 8`.",
    "k=3 を最後に割ると、左右は独立。6 + 0 + 1×3×1 = 9。": "If `k=3` is burst last, sides are independent: `6 + 0 + 1×3×1 = 9`.",
    "k=1 を最後に割ると、左右は独立。0 + 9 + 1×1×1 = 10。": "If `k=1` is burst last, sides are independent: `0 + 9 + 1×1×1 = 10`.",
    "k=2 を最後に割ると、左右は独立。2 + 6 + 1×2×1 = 10。": "If `k=2` is burst last, sides are independent: `2 + 6 + 1×2×1 = 10`.",
    "k=3 を最後に割ると、左右は独立。9 + 0 + 1×3×1 = 12。": "If `k=3` is burst last, sides are independent: `9 + 0 + 1×3×1 = 12`.",
    "すべての区間を計算した。全体 (0, 4) の最大コインは 12。": "All intervals computed. The maximum coins for the full interval `(0, 4)` is 12."
  },
  details: {

  }
};
