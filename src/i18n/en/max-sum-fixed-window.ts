import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the max-sum fixed window lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Maximum Sum of a Fixed-Size Window",
  "summary": "Slide a window of width k one step to the right and update the sum by \"add the entering value, subtract the leaving value\".",
  "pattern": "Sliding Window — fixed size",
  "problem": "We want to know which period of k consecutive days has the largest total sales.\n\nGiven an integer array nums and a window width k, return the maximum sum of k consecutive elements.",
  "inputSpec": "Write a comma-separated integer array, then a \"|\" separator, then the window width k. Example: 2, 1, 5, 1, 3, 2 | 3",
  "outputSpec": "The maximum sum of k consecutive elements (an integer).",
  "constraints": [
    "1 ≤ k ≤ nums.length ≤ 10,000",
    "Each element is an integer"
  ],
  "applicability": [
    "The length k of the range you want is fixed.",
    "Adjacent ranges differ by only 1 element.",
    "You don't want to add up each range from scratch."
  ],
  "counterexamples": [
    "If the range length is variable and you want to grow/shrink it to satisfy a condition, use a variable-size sliding window.",
    "If you can pick non-consecutive elements, the window idea does not apply."
  ],
  "insight": "Two adjacent windows of length k are almost the same: only 1 element leaves on the left and 1 enters on the right. So instead of adding k elements every time, updating only the difference gives the same result in O(1).",
  "pitfalls": [
    "If you forget to build the sum of the first window, the updates for the 2nd and later windows do not work.",
    "The element to subtract is \"the one k positions before the element you just added\". Off-by-one subtracts a different value.",
    "When k equals the array length, check the loop bounds so it still works correctly."
  ],
  "tags": [
    "Sliding Window",
    "Fixed size",
    "Subarray"
  ],
  "presets": [
    "Basic",
    "Window width 1",
    "Whole array is the window"
  ],
  "cases": [
    "Basic",
    "Window width 1",
    "Whole array is the window",
    "Contains negatives"
  ],
  "complexityNote": "After summing the first k elements, each step does one addition and one subtraction.",
  "bruteForceName": "Re-sum each window from scratch",
  "bruteForce": "Sum k elements for every window. Correct, but it adds the overlapping part over and over.",
  "steps": {
    "最初の 3 個を足して、最初の窓の和を作る。windowSum = 8。": "Add the first 3 elements to build the sum of the first window. windowSum = 8.",
    "bestSum を最初の窓の和 8 にする。": "Set bestSum to the first window's sum, 8.",
    "窓を 1 つ右へずらす。右端の 1 を足し、左端の 2 を引く。": "Slide the window one step to the right. Add the right end 1 and subtract the left end 2.",
    "windowSum = 8 + 1 - 2 = 7。": "windowSum = 8 + 1 - 2 = 7.",
    "窓を 1 つ右へずらす。右端の 3 を足し、左端の 1 を引く。": "Slide the window one step to the right. Add the right end 3 and subtract the left end 1.",
    "windowSum = 7 + 3 - 1 = 9。": "windowSum = 7 + 3 - 1 = 9.",
    "今の窓の和が最大を更新した。bestSum = 9。": "The current window's sum updated the maximum. bestSum = 9.",
    "窓を 1 つ右へずらす。右端の 2 を足し、左端の 5 を引く。": "Slide the window one step to the right. Add the right end 2 and subtract the left end 5.",
    "windowSum = 9 + 2 - 5 = 6。": "windowSum = 9 + 2 - 5 = 6.",
    "最大の窓の和は 9。": "The maximum window sum is 9.",
    "最初の 1 個を足して、最初の窓の和を作る。windowSum = 4。": "Add the first 1 element to build the sum of the first window. windowSum = 4.",
    "bestSum を最初の窓の和 4 にする。": "Set bestSum to the first window's sum, 4.",
    "窓を 1 つ右へずらす。右端の 2 を足し、左端の 4 を引く。": "Slide the window one step to the right. Add the right end 2 and subtract the left end 4.",
    "windowSum = 4 + 2 - 4 = 2。": "windowSum = 4 + 2 - 4 = 2.",
    "窓を 1 つ右へずらす。右端の 9 を足し、左端の 2 を引く。": "Slide the window one step to the right. Add the right end 9 and subtract the left end 2.",
    "windowSum = 2 + 9 - 2 = 9。": "windowSum = 2 + 9 - 2 = 9.",
    "窓を 1 つ右へずらす。右端の 1 を足し、左端の 9 を引く。": "Slide the window one step to the right. Add the right end 1 and subtract the left end 9.",
    "windowSum = 9 + 1 - 9 = 1。": "windowSum = 9 + 1 - 9 = 1.",
    "最初の 3 個を足して、最初の窓の和を作る。windowSum = 10。": "Add the first 3 elements to build the sum of the first window. windowSum = 10.",
    "bestSum を最初の窓の和 10 にする。": "Set bestSum to the first window's sum, 10.",
    "最大の窓の和は 10。": "The maximum window sum is 10.",
    "最初の 2 個を足して、最初の窓の和を作る。windowSum = -3。": "Add the first 2 elements to build the sum of the first window. windowSum = -3.",
    "bestSum を最初の窓の和 -3 にする。": "Set bestSum to the first window's sum, -3.",
    "窓を 1 つ右へずらす。右端の -3 を足し、左端の -1 を引く。": "Slide the window one step to the right. Add the right end -3 and subtract the left end -1.",
    "windowSum = -3 + -3 - -1 = -5。": "windowSum = -3 + -3 - -1 = -5.",
    "窓を 1 つ右へずらす。右端の -4 を足し、左端の -2 を引く。": "Slide the window one step to the right. Add the right end -4 and subtract the left end -2.",
    "windowSum = -5 + -4 - -2 = -7。": "windowSum = -5 + -4 - -2 = -7.",
    "最大の窓の和は -3。": "The maximum window sum is -3."
  },
  "details": {}
}
