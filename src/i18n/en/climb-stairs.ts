import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Climbing Stairs lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Climbing Stairs",
  "summary": "When you can climb 1 or 2 steps at a time, build up the number of ways to reach step n from the previous two values.",
  "pattern": "DP (1D)",
  "problem": "There are n stairs. When you can climb 1 or 2 steps in one move, how many sequences of moves reach the top? Even for the same number of steps, sequences with a different order of 1-step climbs are counted as different ways.",
  "inputSpec": "Number of steps n (integer 1–15)",
  "outputSpec": "Number of ways to climb",
  "constraints": [
    "1 ≤ n ≤ 15",
    "Moves are only 1 or 2 steps",
    "Different orders count as different ways"
  ],
  "applicability": [
    "Can be split by \"the last move\" (was the last move 1 step or 2 steps?)",
    "The same subproblem answer is used many times",
    "The state is determined only by \"which step\""
  ],
  "counterexamples": [
    "If you can choose 1, 2, or 3 steps per move, it becomes the sum of the previous three and the recurrence changes",
    "If a constraint like \"you cannot climb adjacent steps in a row\" is added, the step number alone cannot represent the state"
  ],
  "insight": "The last move to step n is either climbing 1 step from step n−1 or climbing 2 steps from step n−2. These two do not overlap, so the number of ways is dp[n−1] + dp[n−2].",
  "pitfalls": [
    "Whether dp[0] is set to 1 or 0 changes how n = 1 is handled. This diagram version starts from dp[1] = 1, dp[2] = 2",
    "The number of ways grows quickly. For large n, many problems take the remainder."
  ],
  "tags": [
    "Dynamic Programming",
    "Recurrence",
    "1D DP"
  ],
  "presets": [
    "1 step",
    "5 steps",
    "10 steps"
  ],
  "cases": [
    "1 step",
    "2 steps",
    "3 steps",
    "5 steps",
    "10 steps"
  ],
  "complexityNote": "An implementation that keeps the table uses O(n) space.",
  "bruteForceName": "Enumerate every way to climb",
  "bruteForce": "Following the 2-way branch of 1 step or 2 steps at each step recounts the same subtree many times.",
  "steps": {
    "n が 2 以下なら、上り方はその段数と同じ": "If n is 2 or less, the number of ways is the same as the step number",
    "dp[1] = 1（1 段だけ上がる）": "dp[1] = 1 (climb 1 step only)",
    "dp[2] = 2（1+1 か 2）": "dp[2] = 2 (1+1 or 2)",
    "3 段目を考える": "Consider step 3",
    "dp[3] = 2 + 1 = 3": "dp[3] = 2 + 1 = 3",
    "dp[1] はもう使わないので、prev2 を prev1 に置き換える": "dp[1] is no longer needed, so replace prev2 with prev1",
    "prev1 を今の値に更新し、次の段へ": "Update prev1 to the current value and move to the next step",
    "4 段目を考える": "Consider step 4",
    "dp[4] = 3 + 2 = 5": "dp[4] = 3 + 2 = 5",
    "dp[2] はもう使わないので、prev2 を prev1 に置き換える": "dp[2] is no longer needed, so replace prev2 with prev1",
    "5 段目を考える": "Consider step 5",
    "dp[5] = 5 + 3 = 8": "dp[5] = 5 + 3 = 8",
    "dp[3] はもう使わないので、prev2 を prev1 に置き換える": "dp[3] is no longer needed, so replace prev2 with prev1",
    "最後に残った prev1 が答え": "The remaining prev1 is the answer",
    "6 段目を考える": "Consider step 6",
    "dp[6] = 8 + 5 = 13": "dp[6] = 8 + 5 = 13",
    "dp[4] はもう使わないので、prev2 を prev1 に置き換える": "dp[4] is no longer needed, so replace prev2 with prev1",
    "7 段目を考える": "Consider step 7",
    "dp[7] = 13 + 8 = 21": "dp[7] = 13 + 8 = 21",
    "dp[5] はもう使わないので、prev2 を prev1 に置き換える": "dp[5] is no longer needed, so replace prev2 with prev1",
    "8 段目を考える": "Consider step 8",
    "dp[8] = 21 + 13 = 34": "dp[8] = 21 + 13 = 34",
    "dp[6] はもう使わないので、prev2 を prev1 に置き換える": "dp[6] is no longer needed, so replace prev2 with prev1",
    "9 段目を考える": "Consider step 9",
    "dp[9] = 34 + 21 = 55": "dp[9] = 34 + 21 = 55",
    "dp[7] はもう使わないので、prev2 を prev1 に置き換える": "dp[7] is no longer needed, so replace prev2 with prev1",
    "10 段目を考える": "Consider step 10",
    "dp[10] = 55 + 34 = 89": "dp[10] = 55 + 34 = 89",
    "dp[8] はもう使わないので、prev2 を prev1 に置き換える": "dp[8] is no longer needed, so replace prev2 with prev1"
  },
  "details": {
    "直前の 2 つの値 2 と 1 を使う。": "Use the previous two values, 2 and 1.",
    "最後の一手が 1 段か 2 段かで場合分けした和。": "The sum split by whether the last move was 1 step or 2 steps.",
    "直前の 2 つの値 3 と 2 を使う。": "Use the previous two values, 3 and 2.",
    "直前の 2 つの値 5 と 3 を使う。": "Use the previous two values, 5 and 3.",
    "直前の 2 つの値 8 と 5 を使う。": "Use the previous two values, 8 and 5.",
    "直前の 2 つの値 13 と 8 を使う。": "Use the previous two values, 13 and 8.",
    "直前の 2 つの値 21 と 13 を使う。": "Use the previous two values, 21 and 13.",
    "直前の 2 つの値 34 と 21 を使う。": "Use the previous two values, 34 and 21.",
    "直前の 2 つの値 55 と 34 を使う。": "Use the previous two values, 55 and 34."
  }
}
