import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Min Cost Climbing Stairs lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Min Cost Climbing Stairs",
  "summary": "Decide the minimum cost to reach and step on each stair from the previous two. At the end, pick the stair you can leave from to the top in one step.",
  "pattern": "1D DP",
  "problem": "You are given a staircase where each step has a cost. Stepping on step i costs cost[i]. You can climb 1 or 2 steps at a time, and you may start from step 0 or step 1. Find the minimum cost to reach the top (just past the last step).",
  "inputSpec": "Cost of each step (comma-separated, 0-999, 2-10 steps)",
  "outputSpec": "Minimum cost to reach the top",
  "constraints": [
    "2 ≤ cost.length ≤ 10",
    "0 ≤ cost[i] ≤ 999",
    "You can move 1 or 2 steps at a time"
  ],
  "applicability": [
    "The ways to reach the current position reduce to only \"one before\" and \"two before\".",
    "The optimal solution at each step depends only on the optimal solutions before it (optimal substructure).",
    "The answer only needs the last two values, so you do not need to keep the whole array."
  ],
  "counterexamples": [
    "If transitions increase (e.g. a 3-step jump), the state you must keep also grows.",
    "If you need to reconstruct the actual sequence of steps taken, you need path information, not just values.",
    "If costs can be negative, situations arise where \"not stepping is better\", so the problem statement needs to be checked."
  ],
  "insight": "You can reach step i only from i-1 or i-2. So \"the minimum cost when stepping on i\" is cost[i] + min(dp[i-1], dp[i-2]). The top can be reached in one step from the last step or the one before it, so return the minimum of the last two.",
  "pitfalls": [
    "The answer is not the value of the last step, but min(last, second to last). The top is outside the steps.",
    "If you update prev2/prev1 in the wrong order you lose the previous value. Compute the new value, then shift.",
    "Since you may start at either step 0 or step 1, both initial values are 0."
  ],
  "tags": [
    "Dynamic Programming",
    "Minimization",
    "State Compression"
  ],
  "presets": [
    "Basic",
    "Longer",
    "2 steps"
  ],
  "cases": [
    "Basic",
    "Longer",
    "2 steps",
    "With zeros"
  ],
  "complexityNote": "No array is kept; only the minimum costs of the previous 2 steps are stored.",
  "bruteForceName": "Enumerate every way to climb",
  "bruteForce": "Try every 1-step/2-step branch at each step. The arrival cost of the same step is recomputed many times.",
  "steps": {
    "0 段目・1 段目からはコスト 0 で始められる": "You can start from step 0 or step 1 at cost 0",
    "直前 2 段分の最小コストを持つ": "Keep the minimum costs of the previous 2 steps",
    "段 0（コスト 10）を踏む場合を考える": "Consider stepping on step 0 (cost 10)",
    "1 つ前 0 / 2 つ前 0 の小さい方 0 に 10 を足す": "Add 10 to the smaller of prev1 0 / prev2 0, which is 0",
    "prev2 を prev1 にずらす": "Shift prev2 to prev1",
    "prev1 を 10 に更新する": "Update prev1 to 10",
    "段 1（コスト 15）を踏む場合を考える": "Consider stepping on step 1 (cost 15)",
    "1 つ前 10 / 2 つ前 0 の小さい方 0 に 15 を足す": "Add 15 to the smaller of prev1 10 / prev2 0, which is 0",
    "prev1 を 15 に更新する": "Update prev1 to 15",
    "段 2（コスト 20）を踏む場合を考える": "Consider stepping on step 2 (cost 20)",
    "1 つ前 15 / 2 つ前 10 の小さい方 10 に 20 を足す": "Add 20 to the smaller of prev1 15 / prev2 10, which is 10",
    "prev1 を 30 に更新する": "Update prev1 to 30",
    "頂上へは最後の 2 段から出られる。min(30, 15) = 15": "You can reach the top from the last 2 steps. min(30, 15) = 15",
    "段 0（コスト 1）を踏む場合を考える": "Consider stepping on step 0 (cost 1)",
    "1 つ前 0 / 2 つ前 0 の小さい方 0 に 1 を足す": "Add 1 to the smaller of prev1 0 / prev2 0, which is 0",
    "prev1 を 1 に更新する": "Update prev1 to 1",
    "段 1（コスト 100）を踏む場合を考える": "Consider stepping on step 1 (cost 100)",
    "1 つ前 1 / 2 つ前 0 の小さい方 0 に 100 を足す": "Add 100 to the smaller of prev1 1 / prev2 0, which is 0",
    "prev1 を 100 に更新する": "Update prev1 to 100",
    "段 2（コスト 1）を踏む場合を考える": "Consider stepping on step 2 (cost 1)",
    "1 つ前 100 / 2 つ前 1 の小さい方 1 に 1 を足す": "Add 1 to the smaller of prev1 100 / prev2 1, which is 1",
    "prev1 を 2 に更新する": "Update prev1 to 2",
    "段 3（コスト 1）を踏む場合を考える": "Consider stepping on step 3 (cost 1)",
    "1 つ前 2 / 2 つ前 100 の小さい方 2 に 1 を足す": "Add 1 to the smaller of prev1 2 / prev2 100, which is 2",
    "prev1 を 3 に更新する": "Update prev1 to 3",
    "段 4（コスト 1）を踏む場合を考える": "Consider stepping on step 4 (cost 1)",
    "1 つ前 3 / 2 つ前 2 の小さい方 2 に 1 を足す": "Add 1 to the smaller of prev1 3 / prev2 2, which is 2",
    "段 5（コスト 100）を踏む場合を考える": "Consider stepping on step 5 (cost 100)",
    "1 つ前 3 / 2 つ前 3 の小さい方 3 に 100 を足す": "Add 100 to the smaller of prev1 3 / prev2 3, which is 3",
    "prev1 を 103 に更新する": "Update prev1 to 103",
    "段 6（コスト 1）を踏む場合を考える": "Consider stepping on step 6 (cost 1)",
    "1 つ前 103 / 2 つ前 3 の小さい方 3 に 1 を足す": "Add 1 to the smaller of prev1 103 / prev2 3, which is 3",
    "prev1 を 4 に更新する": "Update prev1 to 4",
    "段 7（コスト 1）を踏む場合を考える": "Consider stepping on step 7 (cost 1)",
    "1 つ前 4 / 2 つ前 103 の小さい方 4 に 1 を足す": "Add 1 to the smaller of prev1 4 / prev2 103, which is 4",
    "prev1 を 5 に更新する": "Update prev1 to 5",
    "段 8（コスト 100）を踏む場合を考える": "Consider stepping on step 8 (cost 100)",
    "1 つ前 5 / 2 つ前 4 の小さい方 4 に 100 を足す": "Add 100 to the smaller of prev1 5 / prev2 4, which is 4",
    "prev1 を 104 に更新する": "Update prev1 to 104",
    "段 9（コスト 1）を踏む場合を考える": "Consider stepping on step 9 (cost 1)",
    "1 つ前 104 / 2 つ前 5 の小さい方 5 に 1 を足す": "Add 1 to the smaller of prev1 104 / prev2 5, which is 5",
    "prev1 を 6 に更新する": "Update prev1 to 6",
    "頂上へは最後の 2 段から出られる。min(6, 104) = 6": "You can reach the top from the last 2 steps. min(6, 104) = 6",
    "段 0（コスト 5）を踏む場合を考える": "Consider stepping on step 0 (cost 5)",
    "1 つ前 0 / 2 つ前 0 の小さい方 0 に 5 を足す": "Add 5 to the smaller of prev1 0 / prev2 0, which is 0",
    "段 1（コスト 1）を踏む場合を考える": "Consider stepping on step 1 (cost 1)",
    "1 つ前 5 / 2 つ前 0 の小さい方 0 に 1 を足す": "Add 1 to the smaller of prev1 5 / prev2 0, which is 0",
    "頂上へは最後の 2 段から出られる。min(1, 5) = 1": "You can reach the top from the last 2 steps. min(1, 5) = 1",
    "段 0（コスト 0）を踏む場合を考える": "Consider stepping on step 0 (cost 0)",
    "1 つ前 0 / 2 つ前 0 の小さい方 0 に 0 を足す": "Add 0 to the smaller of prev1 0 / prev2 0, which is 0",
    "prev1 を 0 に更新する": "Update prev1 to 0",
    "段 1（コスト 0）を踏む場合を考える": "Consider stepping on step 1 (cost 0)",
    "1 つ前 1 / 2 つ前 0 の小さい方 0 に 1 を足す": "Add 1 to the smaller of prev1 1 / prev2 0, which is 0",
    "頂上へは最後の 2 段から出られる。min(1, 1) = 1": "You can reach the top from the last 2 steps. min(1, 1) = 1"
  },
  "details": {}
}
