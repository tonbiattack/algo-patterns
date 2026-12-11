import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Maximum Product Subarray lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Maximum Product Subarray",
  "summary": "Use the fact that a negative number flips the maximum and minimum, and update the maximum and minimum product at each position at the same time.",
  "pattern": "DP (1D) — keep max/min at the same time",
  "problem": "Given an integer array nums, return the product of the contiguous subarray whose product is maximum.\n\nExample: for [2,3,-2,4], the maximum-product subarray is [2,3] and the product is 6.",
  "inputSpec": "A comma-separated integer array (e.g. 2, 3, -2, 4).",
  "outputSpec": "Return the maximum product as an integer.",
  "constraints": [
    "1 <= nums.length <= 12 (for visualization)",
    "-10 <= nums[i] <= 10",
    "The product fits in a 32-bit integer"
  ],
  "applicability": [
    "You want to maximize the product of a contiguous subarray.",
    "Negative numbers are present, so sign flips must be considered.",
    "A DP that carries the 'optimal ending here' at each position works."
  ],
  "counterexamples": [
    "For maximum sum, Kadane's algorithm (keeping only the maximum) is enough. For product, you also need the minimum.",
    "If the subsequence does not need to be contiguous, it becomes a completely different problem."
  ],
  "insight": "Multiplying by a negative number swaps the maximum and minimum product. So at each position i, keep both the 'maximum product ending at i' and the 'minimum product ending at i'. When you see a negative number, swap the two first, then update with the max/min of (x, maxProd*x, minProd*x). The key is that a minimum product can turn into the maximum product at the next negative number.",
  "pitfalls": [
    "Keeping only the maximum product misses cases where negative × negative becomes large.",
    "If you do not swap on a negative number before updating, you use the same value twice and break the result.",
    "A 0 breaks the product chain. Including x itself as a candidate naturally resets it."
  ],
  "tags": [
    "Dynamic programming",
    "Array",
    "Subarray"
  ],
  "presets": [
    "Basic",
    "Flip by negative",
    "Contains 0",
    "All negative"
  ],
  "cases": [
    "Basic",
    "Flip by negative",
    "Contains 0",
    "All negative"
  ],
  "complexityNote": "n is the array length. Only a constant amount of work per position.",
  "bruteForceName": "Enumerate all intervals and compute the product",
  "bruteForce": "Compute the product for every (l, r) and take the maximum. A double loop is enough, but it becomes slow when n is large.",
  "steps": {
    "先頭の値 2 で初期化する。最大積・最小積・答えをすべて 2 にする。": "Initialize with the first value 2. Set the maximum product, minimum product, and answer all to 2.",
    "i=1、x=3 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=1, x=3. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=6, minProd=3。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=6, minProd=3.",
    "答えを更新する。ans = max(2, 6) = 6。": "Update the answer. ans = max(2, 6) = 6.",
    "i=2、x=-2 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=2, x=-2. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x が負なので最大と最小を入れ替える。負を掛けると大小が反転するため。": "Since x is negative, swap the maximum and minimum. Multiplying by a negative flips their order.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=-2, minProd=-12。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=-2, minProd=-12.",
    "答えを更新する。ans = max(6, -2) = 6。": "Update the answer. ans = max(6, -2) = 6.",
    "i=3、x=4 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=3, x=4. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=4, minProd=-48。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=4, minProd=-48.",
    "答えを更新する。ans = max(6, 4) = 6。": "Update the answer. ans = max(6, 4) = 6.",
    "走査完了。連続部分配列の最大積は 6。": "Scan complete. The maximum product of a contiguous subarray is 6.",
    "先頭の値 -2 で初期化する。最大積・最小積・答えをすべて -2 にする。": "Initialize with the first value -2. Set the maximum product, minimum product, and answer all to -2.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=3, minProd=-6。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=3, minProd=-6.",
    "答えを更新する。ans = max(-2, 3) = 3。": "Update the answer. ans = max(-2, 3) = 3.",
    "i=2、x=-4 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=2, x=-4. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=24, minProd=-12。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=24, minProd=-12.",
    "答えを更新する。ans = max(3, 24) = 24。": "Update the answer. ans = max(3, 24) = 24.",
    "走査完了。連続部分配列の最大積は 24。": "Scan complete. The maximum product of a contiguous subarray is 24.",
    "i=1、x=0 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=1, x=0. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=0, minProd=0。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=0, minProd=0.",
    "答えを更新する。ans = max(-2, 0) = 0。": "Update the answer. ans = max(-2, 0) = 0.",
    "i=2、x=-1 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=2, x=-1. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=0, minProd=-1。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=0, minProd=-1.",
    "答えを更新する。ans = max(0, 0) = 0。": "Update the answer. ans = max(0, 0) = 0.",
    "走査完了。連続部分配列の最大積は 0。": "Scan complete. The maximum product of a contiguous subarray is 0.",
    "i=1、x=-3 を見る。ここで終わる連続部分配列の最大積/最小積を更新する。": "Look at i=1, x=-3. Update the maximum/minimum product of a contiguous subarray ending here.",
    "x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=6, minProd=-3。": "Choose whether to restart with x alone or multiply it onto the previous product. maxProd=6, minProd=-3.",
    "答えを更新する。ans = max(-2, 6) = 6。": "Update the answer. ans = max(-2, 6) = 6.",
    "答えを更新する。ans = max(6, 3) = 6。": "Update the answer. ans = max(6, 3) = 6."
  },
  "details": {}
}
