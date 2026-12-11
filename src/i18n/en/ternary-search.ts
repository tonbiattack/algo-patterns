import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the ternary-search lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find the Peak of a Mountain with Ternary Search",
  "summary": "In a unimodal sequence that goes up then down, compare two points and discard the side that cannot contain the peak to narrow down the maximum position.",
  "pattern": "Ternary Search — unimodal maximum",
  "problem": "An integer array nums strictly increases up to some position and then strictly decreases (unimodal). Return the index of the maximum value (0-based). Consider reaching the peak with fewer comparisons than a full scan, using only value comparisons.",
  "inputSpec": "Give one line with a unimodal integer sequence separated by commas. Example: 1, 3, 8, 12, 9, 5, 2",
  "outputSpec": "The index of the maximum value (a 0-based integer).",
  "constraints": [
    "3 ≤ nums.length ≤ 10^5 (up to 15 elements in the diagram)",
    "The maximum value is inside, not at an end, and there is only one",
    "Adjacent values are not equal"
  ],
  "applicability": [
    "The sequence (or function) is unimodal: it increases up to some point, then decreases.",
    "You do not know the slope, but you can compare the values of two points.",
    "You only need to know the position of the maximum (or the inverted form for a minimum)."
  ],
  "counterexamples": [
    "It cannot be used on a sequence with multiple peaks (repeated up and down). You may discard a local maximum by mistake.",
    "If there is a flat section (the same value continues), you cannot decide which side to discard and it breaks.",
    "If it is only monotonically increasing/decreasing, binary search or a linear scan is more straightforward."
  ],
  "insight": "In a unimodal sequence, if m1 < m2 then m1 is on the left side of the peak (still going uphill), and the peak can only be to the right of m1. Conversely, the right side of m2 is downhill, so it can be discarded. One comparison shrinks the range to about 2/3.",
  "pitfalls": [
    "For a discrete sequence, once the range becomes small, check the last few directly at the end (to avoid confusion at ties from boundary calculations).",
    "Decide which side to discard using only \"which is larger, m1 or m2.\" Do not use the size of the difference.",
    "For a problem that asks for a minimum, you can flip the sign or reverse the inequality to get the same form."
  ],
  "tags": [
    "Ternary Search",
    "Unimodal Function",
    "Search"
  ],
  "presets": [
    "Basic",
    "Peak on the left",
    "Peak on the right"
  ],
  "cases": [
    "Basic",
    "Peak on the left",
    "Peak on the right",
    "Minimum size"
  ],
  "complexityNote": "Each step shrinks the candidates to about 2/3.",
  "bruteForceName": "Find the maximum by full scan",
  "bruteForce": "Scan from the beginning and update the maximum. It does not use the unimodal property.",
  "steps": {
    "探索範囲 [left, right] を配列全体に置く。": "Set the search range [left, right] to the whole array.",
    "範囲を 3 等分する 2 点 m1=2, m2=4 を取る。": "Take two points m1=2, m2=4 that split the range into thirds.",
    "nums[m1] < nums[m2] なので頂点は m1 より右にある。左端を m1 に寄せる。": "Since nums[m1] < nums[m2], the peak is to the right of m1. Move the left end toward m1.",
    "範囲を 3 等分する 2 点 m1=3, m2=5 を取る。": "Take two points m1=3, m2=5 that split the range into thirds.",
    "nums[m1] >= nums[m2] なので頂点は m2 より左にある。右端を m2 に寄せる。": "Since nums[m1] >= nums[m2], the peak is to the left of m2. Move the right end toward m2.",
    "範囲を 3 等分する 2 点 m1=3, m2=4 を取る。": "Take two points m1=3, m2=4 that split the range into thirds.",
    "範囲が十分小さくなったので、残りを素直に走査して最大を取る。": "The range has become small enough, so scan the rest directly and take the maximum.",
    "残った範囲の最大値は index 3（値 12）。": "The maximum in the remaining range is index 3 (value 12).",
    "範囲を 3 等分する 2 点 m1=1, m2=4 を取る。": "Take two points m1=1, m2=4 that split the range into thirds.",
    "範囲を 3 等分する 2 点 m1=1, m2=3 を取る。": "Take two points m1=1, m2=3 that split the range into thirds.",
    "範囲を 3 等分する 2 点 m1=1, m2=2 を取る。": "Take two points m1=1, m2=2 that split the range into thirds.",
    "残った範囲の最大値は index 1（値 9）。": "The maximum in the remaining range is index 1 (value 9).",
    "残った範囲の最大値は index 4（値 9）。": "The maximum in the remaining range is index 4 (value 9).",
    "残った範囲の最大値は index 1（値 5）。": "The maximum in the remaining range is index 1 (value 5)."
  },
  "details": {}
}
