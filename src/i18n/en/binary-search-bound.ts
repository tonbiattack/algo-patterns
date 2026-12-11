import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Binary Search Bound lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Search for a Target in a Sorted Array",
  "summary": "Compare with the middle and discard half the candidates. Only the boundary handling keeps the search range exact.",
  "pattern": "Binary search — halving the range",
  "problem": "A bookshelf has books arranged in ascending order by the number on their spines. You want to decide whether the book with the target number exists without checking from one end in order.\n\nGiven an ascending sorted integer array nums and a target value, return the index of target if it exists, or −1 if it does not.",
  "inputSpec": "Write a comma-separated integer list, then the target value after the \"|\" separator. The input is automatically sorted in ascending order. Example: 1, 3, 5, 7, 9 | 6",
  "outputSpec": "The index of target (0-based). −1 if it does not exist.",
  "constraints": [
    "1 ≤ nums.length ≤ 10,000",
    "−10,000 ≤ nums[i], target ≤ 10,000",
    "nums is ascending (duplicates allowed)"
  ],
  "applicability": [
    "The search target is sorted, or has a monotonic property.",
    "You can make a decision that \"by looking at the middle, you can definitely discard half the candidates\".",
    "The number of elements is large and linear search O(n) is not enough."
  ],
  "counterexamples": [
    "If the array is not sorted → there is no basis for discarding half by comparing with the middle. Sort first or use linear search.",
    "If there are duplicates and you need \"the first position\" → don't stop on a match; keep searching the left side (the lower_bound form).",
    "If there is no monotonicity in the decision (e.g. larger/smaller alternates) → binary search cannot be used."
  ],
  "insight": "If it is sorted in ascending order, then when nums[mid] < target, everything left of mid is smaller than target. Therefore you can conclude there is no answer in the left half. One comparison cuts the candidates roughly in half, so n candidates become 1 or fewer in ⌈log₂ n⌉ steps.",
  "pitfalls": [
    "Whether `hi` is inclusive or exclusive changes both the update formula and the loop condition. This implementation is inclusive on both ends, so `lo <= hi` and the update is `mid ± 1`.",
    "If you don't make `mid = (lo + hi) / 2` an integer, it cannot be an index.",
    "Returning `lo` when not found gives the \"insertion position\". Existence check and insertion position are different questions, so don't confuse what to return."
  ],
  "tags": [
    "Binary Search",
    "Sorting",
    "Search range",
    "Boundary"
  ],
  "presets": [
    "Basic (missing)",
    "First",
    "Last",
    "Single element"
  ],
  "cases": [
    "Not found",
    "First",
    "Last",
    "Single element",
    "Single element (missing)"
  ],
  "complexityNote": "The search range is roughly halved on each iteration.",
  "bruteForceName": "Linear scan from the start",
  "bruteForce": "Compare in order from the start. It does not use the fact that the array is sorted, so for n = 10,000 it takes up to 10,000 comparisons in the worst case.",
  "steps": {
    "lo = 0、hi = 5 から始める。範囲 [lo, hi] は「答えがまだ残っている可能性がある区間」。": "Start with lo = 0, hi = 5. The range [lo, hi] is \"the interval where the answer may still remain\".",
    "mid = ⌊(0 + 5) / 2⌋ = 2。中央の値 nums[2] = 5 を見る。": "mid = ⌊(0 + 5) / 2⌋ = 2. Look at the middle value nums[2] = 5.",
    "nums[2] = 5 は 6 より小さい。mid 以下はすべて目標値より小さいので、範囲を右半分 [3, 5] に狭める。": "nums[2] = 5 is smaller than 6. Everything at or below mid is smaller than the target, so narrow the range to the right half [3, 5].",
    "新しい探索範囲は [3, 5]。候補は 3 個に減った。": "The new search range is [3, 5]. The candidates dropped to 3.",
    "mid = ⌊(3 + 5) / 2⌋ = 4。中央の値 nums[4] = 9 を見る。": "mid = ⌊(3 + 5) / 2⌋ = 4. Look at the middle value nums[4] = 9.",
    "nums[4] = 9 は 6 より大きい。mid 以上はすべて目標値より大きいので、範囲を左半分 [3, 3] に狭める。": "nums[4] = 9 is larger than 6. Everything at or above mid is larger than the target, so narrow the range to the left half [3, 3].",
    "新しい探索範囲は [3, 3]。候補は 1 個に減った。": "The new search range is [3, 3]. The candidates dropped to 1.",
    "mid = ⌊(3 + 3) / 2⌋ = 3。中央の値 nums[3] = 7 を見る。": "mid = ⌊(3 + 3) / 2⌋ = 3. Look at the middle value nums[3] = 7.",
    "nums[3] = 7 は 6 より大きい。mid 以上はすべて目標値より大きいので、範囲を左半分 [3, 2] に狭める。": "nums[3] = 7 is larger than 6. Everything at or above mid is larger than the target, so narrow the range to the left half [3, 2].",
    "lo = 3、hi = 2 となり、lo > hi。候補は空になった。": "lo = 3, hi = 2, so lo > hi. The candidates became empty.",
    "lo = 3 > hi = 2。探索範囲が空になったので、目標値は配列に存在しない。": "lo = 3 > hi = 2. The search range became empty, so the target does not exist in the array.",
    "lo = 0、hi = 4 から始める。範囲 [lo, hi] は「答えがまだ残っている可能性がある区間」。": "Start with lo = 0, hi = 4. The range [lo, hi] is \"the interval where the answer may still remain\".",
    "mid = ⌊(0 + 4) / 2⌋ = 2。中央の値 nums[2] = 5 を見る。": "mid = ⌊(0 + 4) / 2⌋ = 2. Look at the middle value nums[2] = 5.",
    "nums[2] = 5 は 1 より大きい。mid 以上はすべて目標値より大きいので、範囲を左半分 [0, 1] に狭める。": "nums[2] = 5 is larger than 1. Everything at or above mid is larger than the target, so narrow the range to the left half [0, 1].",
    "新しい探索範囲は [0, 1]。候補は 2 個に減った。": "The new search range is [0, 1]. The candidates dropped to 2.",
    "mid = ⌊(0 + 1) / 2⌋ = 0。中央の値 nums[0] = 1 を見る。": "mid = ⌊(0 + 1) / 2⌋ = 0. Look at the middle value nums[0] = 1.",
    "nums[0] = 1。目標値と一致したので、答えの位置は 0。": "nums[0] = 1. It matches the target, so the answer is index 0.",
    "nums[2] = 5 は 9 より小さい。mid 以下はすべて目標値より小さいので、範囲を右半分 [3, 4] に狭める。": "nums[2] = 5 is smaller than 9. Everything at or below mid is smaller than the target, so narrow the range to the right half [3, 4].",
    "新しい探索範囲は [3, 4]。候補は 2 個に減った。": "The new search range is [3, 4]. The candidates dropped to 2.",
    "mid = ⌊(3 + 4) / 2⌋ = 3。中央の値 nums[3] = 7 を見る。": "mid = ⌊(3 + 4) / 2⌋ = 3. Look at the middle value nums[3] = 7.",
    "nums[3] = 7 は 9 より小さい。mid 以下はすべて目標値より小さいので、範囲を右半分 [4, 4] に狭める。": "nums[3] = 7 is smaller than 9. Everything at or below mid is smaller than the target, so narrow the range to the right half [4, 4].",
    "新しい探索範囲は [4, 4]。候補は 1 個に減った。": "The new search range is [4, 4]. The candidates dropped to 1.",
    "mid = ⌊(4 + 4) / 2⌋ = 4。中央の値 nums[4] = 9 を見る。": "mid = ⌊(4 + 4) / 2⌋ = 4. Look at the middle value nums[4] = 9.",
    "nums[4] = 9。目標値と一致したので、答えの位置は 4。": "nums[4] = 9. It matches the target, so the answer is index 4.",
    "lo = 0、hi = 0 から始める。範囲 [lo, hi] は「答えがまだ残っている可能性がある区間」。": "Start with lo = 0, hi = 0. The range [lo, hi] is \"the interval where the answer may still remain\".",
    "mid = ⌊(0 + 0) / 2⌋ = 0。中央の値 nums[0] = 42 を見る。": "mid = ⌊(0 + 0) / 2⌋ = 0. Look at the middle value nums[0] = 42.",
    "nums[0] = 42。目標値と一致したので、答えの位置は 0。": "nums[0] = 42. It matches the target, so the answer is index 0.",
    "nums[0] = 42 は 7 より大きい。mid 以上はすべて目標値より大きいので、範囲を左半分 [0, -1] に狭める。": "nums[0] = 42 is larger than 7. Everything at or above mid is larger than the target, so narrow the range to the left half [0, -1].",
    "lo = 0、hi = -1 となり、lo > hi。候補は空になった。": "lo = 0, hi = -1, so lo > hi. The candidates became empty.",
    "lo = 0 > hi = -1。探索範囲が空になったので、目標値は配列に存在しない。": "lo = 0 > hi = -1. The search range became empty, so the target does not exist in the array."
  },
  "details": {}
}
