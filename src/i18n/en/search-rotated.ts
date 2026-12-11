import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Search in Rotated Sorted Array lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Search in Rotated Sorted Array",
  "summary": "Even when rotated, one side is always sorted. Identify which side is sorted and narrow the candidates by half.",
  "pattern": "Binary Search (variant)",
  "problem": "A sorted ascending array was rotated at some point, so for example [0,1,2,4,5,6,7] became [4,5,6,7,0,1,2]. There are no duplicates. Return the index if the target exists, otherwise return -1.",
  "inputSpec": "Write a comma-separated list of integers, then the separator \"|\", then the target value. Example: 4, 5, 6, 7, 0, 1, 2 | 0",
  "outputSpec": "The index of the target value (0-based). -1 if it does not exist.",
  "constraints": [
    "1 ≤ nums.length ≤ 10^4",
    "−10^4 ≤ nums[i], target ≤ 10^4",
    "Ascending before rotation with no duplicates (assumed)"
  ],
  "applicability": [
    "Even if the array is rotated, one half is always sorted.",
    "You can determine \"which side is sorted\" by comparing mid's value with an end value.",
    "You want to cut the search space in half each time."
  ],
  "counterexamples": [
    "When there are many duplicates, if nums[lo] == nums[mid] == nums[hi] you cannot tell which side is sorted and need extra handling.",
    "If the array is not rotated and is simply ascending, ordinary binary search is enough."
  ],
  "insight": "If lo..mid satisfies nums[lo] <= nums[mid], the left side is sorted. If the target falls within that range, discard the right side; if not, discard the left side. Conversely, if the left side is scrambled, the right side is sorted, so decide the same way. Each time you can surely exclude one half.",
  "pitfalls": [
    "Keep the boundary as lo <= hi (both ends included). Getting the target range check wrong as \"< mid\" or \"<= hi\" will miss values.",
    "Do not mistake the meaning of the equality in nums[lo] <= nums[mid] when handling the rotation point (when values are equal, it is treated as being on the left side).",
    "When not found, return -1. It is not an insertion position."
  ],
  "tags": [
    "Binary Search",
    "Rotated Array",
    "Search Range"
  ],
  "presets": [
    "Basic (exists)",
    "Does not exist",
    "Single element",
    "Rotated example"
  ],
  "cases": [
    "Basic (exists)",
    "Does not exist",
    "Single element (exists)",
    "Single element (does not exist)",
    "Rotated example (exists)"
  ],
  "complexityNote": "When there are no duplicates, the search range is halved each time.",
  "bruteForceName": "Linear scan from the start",
  "bruteForce": "Compare from the beginning in order. It does not use the rotation property, so it is slow for large arrays.",
  "steps": {
    "lo = 0、hi = 配列の末尾から開始する。探索範囲内には必ず片側が整列している性質を使う。": "Start with lo = 0, hi = the end of the array. Use the property that one side within the search range is always sorted.",
    "mid = ⌊(0 + 6) / 2⌋ = 3。nums[3] = 7 を確認する。": "mid = ⌊(0 + 6) / 2⌋ = 3. Check nums[3] = 7.",
    "左側 [0..3] は nums[0]=4 ≤ nums[3]=7 なので整列している。": "The left side [0..3] is sorted because nums[0]=4 ≤ nums[3]=7.",
    "target=0 は左側の整列区間に含まれないため、左半分を捨てて lo = 4 にする。": "target=0 is not in the left sorted interval, so discard the left half and set lo = 4.",
    "探索範囲を [4, 6] に更新した。": "Updated the search range to [4, 6].",
    "mid = ⌊(4 + 6) / 2⌋ = 5。nums[5] = 1 を確認する。": "mid = ⌊(4 + 6) / 2⌋ = 5. Check nums[5] = 1.",
    "左側 [4..5] は nums[4]=0 ≤ nums[5]=1 なので整列している。": "The left side [4..5] is sorted because nums[4]=0 ≤ nums[5]=1.",
    "target=0 は左側の整列区間 [0, 1) に含まれるため、右半分を捨てて hi = 4 にする。": "target=0 is in the left sorted interval [0, 1), so discard the right half and set hi = 4.",
    "探索範囲を [4, 4] に更新した。": "Updated the search range to [4, 4].",
    "mid = ⌊(4 + 4) / 2⌋ = 4。nums[4] = 0 を確認する。": "mid = ⌊(4 + 4) / 2⌋ = 4. Check nums[4] = 0.",
    "nums[4] = 0。目標値が見つかったので添字 4 を返す。": "nums[4] = 0. The target was found, so return index 4.",
    "target=3 は左側の整列区間に含まれないため、左半分を捨てて lo = 4 にする。": "target=3 is not in the left sorted interval, so discard the left half and set lo = 4.",
    "target=3 は左側の整列区間に含まれないため、左半分を捨てて lo = 6 にする。": "target=3 is not in the left sorted interval, so discard the left half and set lo = 6.",
    "探索範囲を [6, 6] に更新した。": "Updated the search range to [6, 6].",
    "mid = ⌊(6 + 6) / 2⌋ = 6。nums[6] = 2 を確認する。": "mid = ⌊(6 + 6) / 2⌋ = 6. Check nums[6] = 2.",
    "左側 [6..6] は nums[6]=2 ≤ nums[6]=2 なので整列している。": "The left side [6..6] is sorted because nums[6]=2 ≤ nums[6]=2.",
    "target=3 は左側の整列区間に含まれないため、左半分を捨てて lo = 7 にする。": "target=3 is not in the left sorted interval, so discard the left half and set lo = 7.",
    "lo = 7、hi = 6 となり探索範囲が空になった。": "lo = 7 and hi = 6, so the search range became empty.",
    "探索範囲が空になったため、目標値 3 は配列に存在しない。": "The search range became empty, so target value 3 does not exist in the array.",
    "mid = ⌊(0 + 0) / 2⌋ = 0。nums[0] = 1 を確認する。": "mid = ⌊(0 + 0) / 2⌋ = 0. Check nums[0] = 1.",
    "nums[0] = 1。目標値が見つかったので添字 0 を返す。": "nums[0] = 1. The target was found, so return index 0.",
    "mid = ⌊(0 + 5) / 2⌋ = 2。nums[2] = 5 を確認する。": "mid = ⌊(0 + 5) / 2⌋ = 2. Check nums[2] = 5.",
    "左側 [0..2] は nums[0]=3 ≤ nums[2]=5 なので整列している。": "The left side [0..2] is sorted because nums[0]=3 ≤ nums[2]=5.",
    "target=6 は左側の整列区間に含まれないため、左半分を捨てて lo = 3 にする。": "target=6 is not in the left sorted interval, so discard the left half and set lo = 3.",
    "探索範囲を [3, 5] に更新した。": "Updated the search range to [3, 5].",
    "mid = ⌊(3 + 5) / 2⌋ = 4。nums[4] = 1 を確認する。": "mid = ⌊(3 + 5) / 2⌋ = 4. Check nums[4] = 1.",
    "左側は乱れているため右側 [4..5] は nums[4]=1 ≤ nums[5]=2 で整列している。": "The left side is scrambled, so the right side [4..5] is sorted because nums[4]=1 ≤ nums[5]=2.",
    "target=6 は右側の整列区間に含まれないため、右半分を捨てて hi = 3 にする。": "target=6 is not in the right sorted interval, so discard the right half and set hi = 3.",
    "探索範囲を [3, 3] に更新した。": "Updated the search range to [3, 3].",
    "mid = ⌊(3 + 3) / 2⌋ = 3。nums[3] = 6 を確認する。": "mid = ⌊(3 + 3) / 2⌋ = 3. Check nums[3] = 6.",
    "nums[3] = 6。目標値が見つかったので添字 3 を返す。": "nums[3] = 6. The target was found, so return index 3.",
    "左側 [0..0] は nums[0]=1 ≤ nums[0]=1 なので整列している。": "The left side [0..0] is sorted because nums[0]=1 ≤ nums[0]=1.",
    "target=0 は左側の整列区間に含まれないため、左半分を捨てて lo = 1 にする。": "target=0 is not in the left sorted interval, so discard the left half and set lo = 1.",
    "lo = 1、hi = 0 となり探索範囲が空になった。": "lo = 1 and hi = 0, so the search range became empty.",
    "探索範囲が空になったため、目標値 0 は配列に存在しない。": "The search range became empty, so target value 0 does not exist in the array."
  },
  "details": {}
}
