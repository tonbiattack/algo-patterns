import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Two Sum II (sorted array) lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Two Sum II - Input Array Is Sorted",
  "summary": "Use the sorted property: if the sum is too small move left forward; if too large move right back. Find the pair in one pass.",
  "pattern": "Two Pointers — squeeze from both ends",
  "problem": "You want to pick two books from a numbered shelf whose total is exactly the target. The shelf is already sorted by number in ascending order.\n\nGiven an integer list nums sorted in ascending order and a target value, return one pair of indices such that nums[left] + nums[right] = target. If none exists, return [-1].",
  "inputSpec": "Write a comma-separated ascending integer list, then \"|\" and the target. Example: 2, 7, 11, 15 | 9",
  "outputSpec": "Return the two found indices in the form \"left, right\". If not found, return \"[-1]\" (array).",
  "constraints": [
    "2 ≤ nums.length ≤ 10,000",
    "nums is sorted in ascending order",
    "Do not use the same element twice"
  ],
  "applicability": [
    "The array is sorted and you want to find two elements whose sum matches.",
    "You want to keep extra memory at O(1).",
    "There is a clear reason to move pointers based on whether the sum is larger or smaller."
  ],
  "counterexamples": [
    "If the array is not sorted, sort it first or use a hash map to look for the complement.",
    "If you need to enumerate all pairs, you must continue moving pointers after finding one."
  ],
  "insight": "Making the left end larger increases the sum; making the right end smaller decreases the sum. Because the list is ascending, when the current sum is too small moving the right end does nothing useful—only move the left end forward. The opposite holds as well, so each step reliably narrows the search by moving one pointer.",
  "pitfalls": [
    "Using this method when the array is not sorted can leave the answer on the side you discarded.",
    "Stop when left and right point to the same position; you must not use the same element twice.",
    "The sum comparison is done once per step, so do not recompute the same pair many times."
  ],
  "tags": [
    "Two Pointers",
    "Sorted",
    "Pair"
  ],
  "presets": [
    "Basic",
    "Match at the end",
    "Not found"
  ],
  "cases": [
    "Basic",
    "Match at the end",
    "Not found",
    "Adjacent"
  ],
  "complexityNote": "left moves only to the right, right moves only to the left, so at most n steps in total.",
  "bruteForceName": "Check all pairs with a double loop",
  "bruteForce": "Trying every pair is certain but ignores the fact that the array is sorted.",
  "steps": {
    "left を先頭、right を末尾に置く。両端から和を確かめる。": "Place left at the start and right at the end. Check the sum from both ends.",
    "nums[0] + nums[3] = 2 + 15 = 17 を計算する。": "Compute nums[0] + nums[3] = 2 + 15 = 17.",
    "和 17 は目標 9 より大きい。right を左へ戻して和を小さくする。": "The sum 17 is greater than the target 9. Move right left to make the sum smaller.",
    "right を 2 に戻した。left はまだ動かさない。": "Moved right back to 2. Do not move left yet.",
    "nums[0] + nums[2] = 2 + 11 = 13 を計算する。": "Compute nums[0] + nums[2] = 2 + 11 = 13.",
    "和 13 は目標 9 より大きい。right を左へ戻して和を小さくする。": "The sum 13 is greater than the target 9. Move right left to make the sum smaller.",
    "right を 1 に戻した。left はまだ動かさない。": "Moved right back to 1. Do not move left yet.",
    "nums[0] + nums[1] = 2 + 7 = 9 を計算する。": "Compute nums[0] + nums[1] = 2 + 7 = 9.",
    "和が 9 に一致した。位置 0 と 1 が答え。": "The sum matches 9. Positions 0 and 1 are the answer.",
    "nums[0] + nums[3] = 1 + 8 = 9 を計算する。": "Compute nums[0] + nums[3] = 1 + 8 = 9.",
    "和 9 は目標 12 より小さい。left を右へ進めて和を大きくする。": "The sum 9 is less than the target 12. Move left right to make the sum larger.",
    "left を 1 に進めた。right はまだ動かさない。": "Moved left to 1. Do not move right yet.",
    "nums[1] + nums[3] = 2 + 8 = 10 を計算する。": "Compute nums[1] + nums[3] = 2 + 8 = 10.",
    "和 10 は目標 12 より小さい。left を右へ進めて和を大きくする。": "The sum 10 is less than the target 12. Move left right to make the sum larger.",
    "left を 2 に進めた。right はまだ動かさない。": "Moved left to 2. Do not move right yet.",
    "nums[2] + nums[3] = 4 + 8 = 12 を計算する。": "Compute nums[2] + nums[3] = 4 + 8 = 12.",
    "和が 12 に一致した。位置 2 と 3 が答え。": "The sum matches 12. Positions 2 and 3 are the answer.",
    "nums[0] + nums[3] = 1 + 4 = 5 を計算する。": "Compute nums[0] + nums[3] = 1 + 4 = 5.",
    "和 5 は目標 10 より小さい。left を右へ進めて和を大きくする。": "The sum 5 is less than the target 10. Move left right to make the sum larger.",
    "nums[1] + nums[3] = 2 + 4 = 6 を計算する。": "Compute nums[1] + nums[3] = 2 + 4 = 6.",
    "和 6 は目標 10 より小さい。left を右へ進めて和を大きくする。": "The sum 6 is less than the target 10. Move left right to make the sum larger.",
    "nums[2] + nums[3] = 3 + 4 = 7 を計算する。": "Compute nums[2] + nums[3] = 3 + 4 = 7.",
    "和 7 は目標 10 より小さい。left を右へ進めて和を大きくする。": "The sum 7 is less than the target 10. Move left right to make the sum larger.",
    "left を 3 に進めた。right はまだ動かさない。": "Moved left to 3. Do not move right yet.",
    "left と right が交差した。目標値になる組は存在しない。": "left and right crossed. No pair sums to the target.",
    "nums[0] + nums[3] = 1 + 9 = 10 を計算する。": "Compute nums[0] + nums[3] = 1 + 9 = 10.",
    "和 10 は目標 11 より小さい。left を右へ進めて和を大きくする。": "The sum 10 is less than the target 11. Move left right to make the sum larger.",
    "nums[1] + nums[3] = 5 + 9 = 14 を計算する。": "Compute nums[1] + nums[3] = 5 + 9 = 14.",
    "和 14 は目標 11 より大きい。right を左へ戻して和を小さくする。": "The sum 14 is greater than the target 11. Move right left to make the sum smaller.",
    "nums[1] + nums[2] = 5 + 6 = 11 を計算する。": "Compute nums[1] + nums[2] = 5 + 6 = 11.",
    "和が 11 に一致した。位置 1 と 2 が答え。": "The sum matches 11. Positions 1 and 2 are the answer."
  },
  "details": {}
}
