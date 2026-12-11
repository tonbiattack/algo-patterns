import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the find-minimum-in-rotated-sorted-array lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find Minimum in Rotated Sorted Array",
  "summary": "In a rotated ascending array, comparing mid and hi tells you which side the pivot (minimum) is on.",
  "pattern": "Binary Search — minimum in a rotated array",
  "problem": "An array that was originally sorted in ascending order has been rotated at some point (example: [0,1,2,4,5,6,7] → [4,5,6,7,0,1,2]). Return the minimum value of this array. Assume elements are distinct.",
  "inputSpec": "Comma-separated integers. Example: 3,4,5,1,2",
  "outputSpec": "The minimum value (integer)",
  "constraints": [
    "1 ≤ array length ≤ 14",
    "-1000 ≤ nums[i] ≤ 1000",
    "Elements are distinct",
    "The array is a rotated ascending array"
  ],
  "applicability": [
    "An ascending array is rotated and you only want to know the position (pivot) of the minimum value",
    "By comparing mid with an end, you can monotonically determine which side the minimum is on",
    "You want to reduce linear search O(n) to O(log n)"
  ],
  "counterexamples": [
    "If there are duplicate elements, the case nums[mid] == nums[hi] cannot safely narrow the range and requires different handling",
    "It also works on a normal unrotated ascending array, but the minimum is the first element",
    "The problem of \"finding a specific value\" becomes a different binary search that accounts for the rotation boundary"
  ],
  "insight": "If nums[mid] > nums[hi], then mid is in the larger left run and the minimum is on the right side. Otherwise, mid is on the left side that contains the minimum (or is the minimum itself). Moving hi toward mid halves the candidates without discarding the answer.",
  "pitfalls": [
    "Compare against nums[hi]. Comparing against nums[lo] tends to break the decision in the unrotated case",
    "When nums[mid] <= nums[hi], set hi = mid (do not discard mid). Setting mid-1 can drop the minimum",
    "The loop condition is lo < hi. Using lo <= hi with wrong updates tends to cause an infinite loop"
  ],
  "tags": [
    "Binary Search",
    "Rotated Array",
    "Boundary"
  ],
  "presets": [
    "Basic",
    "Not rotated",
    "2 elements"
  ],
  "cases": [
    "Basic",
    "Not rotated",
    "2 elements",
    "1 element"
  ],
  "complexityNote": "The search range is halved each time.",
  "bruteForceName": "Linear scan",
  "bruteForce": "Scan from the beginning to find the minimum. Correct, but it does not use the monotonicity of the rotated array.",
  "steps": {
    "lo=0, hi=4。回転した昇順配列の最小値（折れ目）を探す。": "lo=0, hi=4. Find the minimum value (pivot) in the rotated ascending array.",
    "mid=2。nums[mid]=5 と nums[hi]=2 を比較する。": "mid=2. Compare nums[mid]=5 and nums[hi]=2.",
    "nums[mid] (5) > nums[hi] (2)。最小値は右側（midの後ろ）にある。lo = mid + 1 = 3。": "nums[mid] (5) > nums[hi] (2). The minimum is on the right side (after mid). lo = mid + 1 = 3.",
    "mid=3。nums[mid]=1 と nums[hi]=2 を比較する。": "mid=3. Compare nums[mid]=1 and nums[hi]=2.",
    "nums[mid] (1) <= nums[hi] (2)。最小値は mid を含む左側にある。hi = mid = 3。": "nums[mid] (1) <= nums[hi] (2). The minimum is on the left side including mid. hi = mid = 3.",
    "lo == hi == 3。ここが最小値。答えは 1。": "lo == hi == 3. This is the minimum. The answer is 1.",
    "mid=2。nums[mid]=3 と nums[hi]=5 を比較する。": "mid=2. Compare nums[mid]=3 and nums[hi]=5.",
    "nums[mid] (3) <= nums[hi] (5)。最小値は mid を含む左側にある。hi = mid = 2。": "nums[mid] (3) <= nums[hi] (5). The minimum is on the left side including mid. hi = mid = 2.",
    "mid=1。nums[mid]=2 と nums[hi]=3 を比較する。": "mid=1. Compare nums[mid]=2 and nums[hi]=3.",
    "nums[mid] (2) <= nums[hi] (3)。最小値は mid を含む左側にある。hi = mid = 1。": "nums[mid] (2) <= nums[hi] (3). The minimum is on the left side including mid. hi = mid = 1.",
    "mid=0。nums[mid]=1 と nums[hi]=2 を比較する。": "mid=0. Compare nums[mid]=1 and nums[hi]=2.",
    "nums[mid] (1) <= nums[hi] (2)。最小値は mid を含む左側にある。hi = mid = 0。": "nums[mid] (1) <= nums[hi] (2). The minimum is on the left side including mid. hi = mid = 0.",
    "lo == hi == 0。ここが最小値。答えは 1。": "lo == hi == 0. This is the minimum. The answer is 1.",
    "lo=0, hi=1。回転した昇順配列の最小値（折れ目）を探す。": "lo=0, hi=1. Find the minimum value (pivot) in the rotated ascending array.",
    "mid=0。nums[mid]=2 と nums[hi]=1 を比較する。": "mid=0. Compare nums[mid]=2 and nums[hi]=1.",
    "nums[mid] (2) > nums[hi] (1)。最小値は右側（midの後ろ）にある。lo = mid + 1 = 1。": "nums[mid] (2) > nums[hi] (1). The minimum is on the right side (after mid). lo = mid + 1 = 1.",
    "lo == hi == 1。ここが最小値。答えは 1。": "lo == hi == 1. This is the minimum. The answer is 1.",
    "lo=0, hi=0。回転した昇順配列の最小値（折れ目）を探す。": "lo=0, hi=0. Find the minimum value (pivot) in the rotated ascending array.",
    "lo == hi == 0。ここが最小値。答えは 7。": "lo == hi == 0. This is the minimum. The answer is 7."
  },
  "details": {}
}
