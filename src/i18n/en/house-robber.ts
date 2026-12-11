import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the House Robber lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Maximize Loot Without Picking Adjacent Houses",
  "summary": "At each point, keep the larger of \"pick this house / don't pick this house\". Only the last two values are needed.",
  "pattern": "DP — last two states",
  "problem": "Houses are lined up in a row, each with an amount of money. You cannot pick two adjacent houses at the same time. Find the maximum total amount of money you can collect from the houses you pick.",
  "inputSpec": "Amount for each house (comma-separated, 0-999, 1-8 houses)",
  "outputSpec": "The maximum total",
  "constraints": [
    "1 ≤ number of houses ≤ 8",
    "Each amount is 0-999",
    "You cannot pick adjacent houses at the same time",
    "You may skip houses"
  ],
  "applicability": [
    "Each element can be split into \"pick / don't pick\", and the constraint when picking reaches only the immediately previous one.",
    "Carrying forward just the previous state is enough (nothing earlier is needed).",
    "The same shape works for both maximization and minimization."
  ],
  "counterexamples": [
    "If the constraint widens, such as \"leave at least 3 houses between picks\", the last two are not enough.",
    "If the houses are arranged in a circle, the first and last become adjacent, so a simple one-way recurrence cannot solve it.",
    "If you also want to reconstruct which house numbers were picked, keeping only the maximum value is not enough."
  ],
  "insight": "When looking at house i, the choices are \"don't pick i = maximum up to i-1\" or \"pick i = maximum up to i-2 + amount i\", whichever is larger. You only need the answer for i-1 and the answer for i-2 to decide.",
  "pitfalls": [
    "When picking i, add the maximum up to i-2. Adding i-1 would mean picking an adjacent house.",
    "If you update in the wrong order, prev2 gets overwritten. Compute current first, then shift prev2 / prev1.",
    "Even when there is only 1 house, one loop iteration puts the answer in prev1."
  ],
  "tags": [
    "Dynamic Programming",
    "Maximization",
    "State compression"
  ],
  "presets": [
    "Alternating large",
    "2 houses",
    "1 house"
  ],
  "cases": [
    "Basic",
    "Small steps",
    "2 and 2",
    "1 house",
    "One big house"
  ],
  "complexityNote": "No array is kept; only the last two values are retained.",
  "bruteForceName": "Enumerate all pick/don't-pick choices",
  "bruteForce": "At each branch it computes the same \"maximum for the remaining houses\" many times. As n grows, the combinations double again and again.",
  "steps": {
    "1 軒前までで選べる最大は 0 から始める": "Start the maximum pickable up to 1 house back at 0",
    "さらに前の状態も 0": "The state even further back is also 0",
    "1 軒目（金額 2）を見る": "Look at house 1 (amount 2)",
    "選ばない 0 と、選ぶ 0 + 2 = 2 を比べる": "Compare don't pick 0 with pick 0 + 2 = 2",
    "prev2 を prev1 へずらす": "Shift prev2 to prev1",
    "prev1 を 2 にする": "Set prev1 to 2",
    "2 軒目（金額 7）を見る": "Look at house 2 (amount 7)",
    "選ばない 2 と、選ぶ 0 + 7 = 7 を比べる": "Compare don't pick 2 with pick 0 + 7 = 7",
    "prev1 を 7 にする": "Set prev1 to 7",
    "3 軒目（金額 9）を見る": "Look at house 3 (amount 9)",
    "選ばない 7 と、選ぶ 2 + 9 = 11 を比べる": "Compare don't pick 7 with pick 2 + 9 = 11",
    "prev1 を 11 にする": "Set prev1 to 11",
    "4 軒目（金額 3）を見る": "Look at house 4 (amount 3)",
    "選ばない 11 と、選ぶ 7 + 3 = 10 を比べる": "Compare don't pick 11 with pick 7 + 3 = 10",
    "5 軒目（金額 1）を見る": "Look at house 5 (amount 1)",
    "選ばない 11 と、選ぶ 11 + 1 = 12 を比べる": "Compare don't pick 11 with pick 11 + 1 = 12",
    "prev1 を 12 にする": "Set prev1 to 12",
    "最後の prev1 = 12 が答え": "The final prev1 = 12 is the answer",
    "1 軒目（金額 1）を見る": "Look at house 1 (amount 1)",
    "選ばない 0 と、選ぶ 0 + 1 = 1 を比べる": "Compare don't pick 0 with pick 0 + 1 = 1",
    "prev1 を 1 にする": "Set prev1 to 1",
    "2 軒目（金額 3）を見る": "Look at house 2 (amount 3)",
    "選ばない 1 と、選ぶ 0 + 3 = 3 を比べる": "Compare don't pick 1 with pick 0 + 3 = 3",
    "prev1 を 3 にする": "Set prev1 to 3",
    "3 軒目（金額 1）を見る": "Look at house 3 (amount 1)",
    "選ばない 3 と、選ぶ 1 + 1 = 2 を比べる": "Compare don't pick 3 with pick 1 + 1 = 2",
    "選ばない 3 と、選ぶ 3 + 3 = 6 を比べる": "Compare don't pick 3 with pick 3 + 3 = 6",
    "prev1 を 6 にする": "Set prev1 to 6",
    "5 軒目（金額 100）を見る": "Look at house 5 (amount 100)",
    "選ばない 6 と、選ぶ 3 + 100 = 103 を比べる": "Compare don't pick 6 with pick 3 + 100 = 103",
    "prev1 を 103 にする": "Set prev1 to 103",
    "最後の prev1 = 103 が答え": "The final prev1 = 103 is the answer",
    "2 軒目（金額 2）を見る": "Look at house 2 (amount 2)",
    "選ばない 1 と、選ぶ 0 + 2 = 2 を比べる": "Compare don't pick 1 with pick 0 + 2 = 2",
    "最後の prev1 = 2 が答え": "The final prev1 = 2 is the answer",
    "1 軒目（金額 5）を見る": "Look at house 1 (amount 5)",
    "選ばない 0 と、選ぶ 0 + 5 = 5 を比べる": "Compare don't pick 0 with pick 0 + 5 = 5",
    "prev1 を 5 にする": "Set prev1 to 5",
    "最後の prev1 = 5 が答え": "The final prev1 = 5 is the answer",
    "3 軒目（金額 3）を見る": "Look at house 3 (amount 3)",
    "選ばない 2 と、選ぶ 1 + 3 = 4 を比べる": "Compare don't pick 2 with pick 1 + 3 = 4",
    "prev1 を 4 にする": "Set prev1 to 4",
    "4 軒目（金額 1）を見る": "Look at house 4 (amount 1)",
    "選ばない 4 と、選ぶ 2 + 1 = 3 を比べる": "Compare don't pick 4 with pick 2 + 1 = 3",
    "最後の prev1 = 4 が答え": "The final prev1 = 4 is the answer",
    "2 軒目（金額 1）を見る": "Look at house 2 (amount 1)",
    "選ばない 2 と、選ぶ 0 + 1 = 1 を比べる": "Compare don't pick 2 with pick 0 + 1 = 1",
    "選ばない 2 と、選ぶ 2 + 1 = 3 を比べる": "Compare don't pick 2 with pick 2 + 1 = 3",
    "4 軒目（金額 2）を見る": "Look at house 4 (amount 2)",
    "選ばない 3 と、選ぶ 2 + 2 = 4 を比べる": "Compare don't pick 3 with pick 2 + 2 = 4"
  },
  "details": {}
}
