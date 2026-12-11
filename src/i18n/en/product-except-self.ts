import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Product of Array Except Self lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Return an Array of Products Except Self",
  "summary": "For each position, multiply \"the product of everything on the left\" by \"the product of everything on the right\". Find it in two passes without using division.",
  "pattern": "Prefix / Suffix — products before and after",
  "problem": "You are given an integer array nums. For each i, return an array answer where answer[i] is the product of all elements except nums[i]. Division is not allowed. It must also work correctly when 0 is included.",
  "inputSpec": "Comma-separated integers (1-8 values, each -9 to 9)",
  "outputSpec": "The \"product except self\" for each position, comma-separated",
  "constraints": [
    "1 ≤ number of elements ≤ 8",
    "Each element is -9 to 9",
    "Do not use division",
    "May contain 0"
  ],
  "applicability": [
    "The answer at each position can be written as a combination of \"an aggregate over the left\" and \"an aggregate over the right\".",
    "Division cannot be used, or it breaks when handling 0.",
    "Running two preprocessing passes gives O(n)."
  ],
  "counterexamples": [
    "The method of taking \"the product including self\" and dividing breaks when there is one 0, because every position other than that one becomes 0.",
    "It does not apply to relationships that cannot be expressed as left/right aggregates, such as a product of only adjacent elements."
  ],
  "insight": "answer[i] is \"the product to the left of i\" × \"the product to the right of i\". The left product can be found by one pass from the front, and the right product by one pass from the back. The right side only needs a single variable, so no extra array is required.",
  "pitfalls": [
    "When filling in the left product, use answer[i-1] for answer[i]. If you forget to multiply by nums[i-1], it shifts by one.",
    "In the rightward pass, keep the order \"multiply, then update suffix\". Reversing it multiplies by the element itself.",
    "When there is only 1 element, both the left and right are empty products, so return 1."
  ],
  "tags": [
    "Prefix product",
    "Preprocessing",
    "No division"
  ],
  "presets": [
    "Contains 0",
    "Contains negatives",
    "Single element"
  ],
  "cases": [
    "Basic",
    "Contains 0",
    "0 and negatives",
    "Single element",
    "Two elements"
  ],
  "complexityNote": "Since answer is used as the output, the only working space is the single suffix variable.",
  "bruteForceName": "Multiply the rest at each position",
  "bruteForce": "Multiplying n-1 elements for each i ends up computing the same products over and over.",
  "steps": {
    "要素数は 4": "The number of elements is 4",
    "answer をすべて 1 で初期化する": "Initialize every element of answer to 1",
    "i = 1 に進む": "Move to i = 1",
    "answer[1] = answer[0] × nums[0] = 1": "answer[1] = answer[0] × nums[0] = 1",
    "i = 2 に進む": "Move to i = 2",
    "answer[2] = answer[1] × nums[1] = 2": "answer[2] = answer[1] × nums[1] = 2",
    "i = 3 に進む": "Move to i = 3",
    "answer[3] = answer[2] × nums[2] = 6": "answer[3] = answer[2] × nums[2] = 6",
    "suffix を 1 から始める": "Start suffix at 1",
    "i = 3 に戻る": "Go back to i = 3",
    "answer[3] ×= suffix 1 → 6": "answer[3] ×= suffix 1 → 6",
    "suffix に nums[i] を掛けて、さらに左へ": "Multiply suffix by nums[i], then go further left",
    "i = 2 に戻る": "Go back to i = 2",
    "answer[2] ×= suffix 4 → 8": "answer[2] ×= suffix 4 → 8",
    "i = 1 に戻る": "Go back to i = 1",
    "answer[1] ×= suffix 12 → 12": "answer[1] ×= suffix 12 → 12",
    "i = 0 に戻る": "Go back to i = 0",
    "answer[0] ×= suffix 24 → 24": "answer[0] ×= suffix 24 → 24",
    "answer を返す": "Return answer",
    "要素数は 3": "The number of elements is 3",
    "answer[1] = answer[0] × nums[0] = 0": "answer[1] = answer[0] × nums[0] = 0",
    "answer[2] = answer[1] × nums[1] = 0": "answer[2] = answer[1] × nums[1] = 0",
    "answer[2] ×= suffix 1 → 0": "answer[2] ×= suffix 1 → 0",
    "answer[1] ×= suffix 2 → 0": "answer[1] ×= suffix 2 → 0",
    "answer[0] ×= suffix 2 → 2": "answer[0] ×= suffix 2 → 2",
    "要素数は 5": "The number of elements is 5",
    "answer[1] = answer[0] × nums[0] = -1": "answer[1] = answer[0] × nums[0] = -1",
    "answer[2] = answer[1] × nums[1] = -1": "answer[2] = answer[1] × nums[1] = -1",
    "answer[3] = answer[2] × nums[2] = 0": "answer[3] = answer[2] × nums[2] = 0",
    "i = 4 に進む": "Move to i = 4",
    "answer[4] = answer[3] × nums[3] = 0": "answer[4] = answer[3] × nums[3] = 0",
    "i = 4 に戻る": "Go back to i = 4",
    "answer[4] ×= suffix 1 → 0": "answer[4] ×= suffix 1 → 0",
    "answer[3] ×= suffix 3 → 0": "answer[3] ×= suffix 3 → 0",
    "answer[2] ×= suffix -9 → 9": "answer[2] ×= suffix -9 → 9",
    "answer[1] ×= suffix 0 → 0": "answer[1] ×= suffix 0 → 0",
    "answer[0] ×= suffix 0 → 0": "answer[0] ×= suffix 0 → 0",
    "要素数は 1": "The number of elements is 1",
    "answer[0] ×= suffix 1 → 1": "answer[0] ×= suffix 1 → 1",
    "要素数は 2": "The number of elements is 2",
    "answer[1] = answer[0] × nums[0] = 2": "answer[1] = answer[0] × nums[0] = 2",
    "answer[1] ×= suffix 1 → 2": "answer[1] ×= suffix 1 → 2",
    "answer[0] ×= suffix 3 → 3": "answer[0] ×= suffix 3 → 3"
  },
  "details": {}
}
