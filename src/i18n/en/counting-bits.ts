import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the counting bits lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Counting Bits from Binary",
  "summary": "The number of 1-bits in i is \"the number of 1-bits in i shifted right by 1\" plus \"the lowest bit\". Fill it in from smallest to largest.",
  "pattern": "Bit DP — halve and add",
  "problem": "Given an integer n, for each integer i from 0 to n, compute the number of 1-bits when i is written in binary, and return the result as an array.",
  "inputSpec": "An upper bound n (integer 0–15)",
  "outputSpec": "The number of 1-bits from 0 to n, comma-separated",
  "constraints": [
    "0 ≤ n ≤ 15",
    "0 is also counted as binary 0 (0 ones)"
  ],
  "applicability": [
    "The bit count of i can be derived from the bit count of a smaller number (i >> 1).",
    "You only need to add the lowest bit separately.",
    "Filling from smallest to largest means the referenced value is already determined."
  ],
  "counterexamples": [
    "If you need to \"count 1-bits in a range every time\", scanning bits each time is O(n log n) and enough. For small n, DP is overkill.",
    "If you want something other than binary, like \"digit sum in base 3\", you need a different recurrence using division instead of shift.",
    "If you want the count per bit position (how many 1s appear in each column), this array is not enough."
  ],
  "insight": "Shifting i right by 1 bit just drops the lowest bit; the rest of the bits stay the same. So adding \"i & 1\" to \"bits[i >> 1]\" gives the number of 1-bits in i.",
  "pitfalls": [
    "i >> 1 is always smaller than i. Filling in ascending order means the reference is already computed.",
    "i & 1 extracts only the lowest bit. It is the same as i % 2, but shows the intent is a bit operation.",
    "For 0, return 0. The array length is n + 1."
  ],
  "tags": [
    "Bit manipulation",
    "Dynamic programming",
    "Lowest bit"
  ],
  "presets": [
    "Only 0",
    "Up to 8",
    "Up to 12"
  ],
  "cases": [
    "Only 0",
    "Up to 5",
    "Up to 8",
    "Up to 1",
    "Up to 15"
  ],
  "complexityNote": "For each i, only a constant number of bit operations and lookups.",
  "bruteForceName": "Convert each number to binary and count 1s",
  "bruteForce": "Scan the bits for each i. Fast enough when n is small, but it does not reuse references.",
  "steps": {
    "0 から n までの入れ物を 0 で用意する": "Prepare a container filled with 0 for 0 through n",
    "i = 1 を昇順に処理する": "Process i = 1 in ascending order",
    "bits[0] + (1 & 1) = 0 + 1 = 1": "bits[0] + (1 & 1) = 0 + 1 = 1",
    "i = 2 を昇順に処理する": "Process i = 2 in ascending order",
    "bits[1] + (2 & 1) = 1 + 0 = 1": "bits[1] + (2 & 1) = 1 + 0 = 1",
    "i = 3 を昇順に処理する": "Process i = 3 in ascending order",
    "bits[1] + (3 & 1) = 1 + 1 = 2": "bits[1] + (3 & 1) = 1 + 1 = 2",
    "i = 4 を昇順に処理する": "Process i = 4 in ascending order",
    "bits[2] + (4 & 1) = 1 + 0 = 1": "bits[2] + (4 & 1) = 1 + 0 = 1",
    "i = 5 を昇順に処理する": "Process i = 5 in ascending order",
    "bits[2] + (5 & 1) = 1 + 1 = 2": "bits[2] + (5 & 1) = 1 + 1 = 2",
    "0 から n までの答えを返す": "Return the answers from 0 to n",
    "i = 6 を昇順に処理する": "Process i = 6 in ascending order",
    "bits[3] + (6 & 1) = 2 + 0 = 2": "bits[3] + (6 & 1) = 2 + 0 = 2",
    "i = 7 を昇順に処理する": "Process i = 7 in ascending order",
    "bits[3] + (7 & 1) = 2 + 1 = 3": "bits[3] + (7 & 1) = 2 + 1 = 3",
    "i = 8 を昇順に処理する": "Process i = 8 in ascending order",
    "bits[4] + (8 & 1) = 1 + 0 = 1": "bits[4] + (8 & 1) = 1 + 0 = 1",
    "i = 9 を昇順に処理する": "Process i = 9 in ascending order",
    "bits[4] + (9 & 1) = 1 + 1 = 2": "bits[4] + (9 & 1) = 1 + 1 = 2",
    "i = 10 を昇順に処理する": "Process i = 10 in ascending order",
    "bits[5] + (10 & 1) = 2 + 0 = 2": "bits[5] + (10 & 1) = 2 + 0 = 2",
    "i = 11 を昇順に処理する": "Process i = 11 in ascending order",
    "bits[5] + (11 & 1) = 2 + 1 = 3": "bits[5] + (11 & 1) = 2 + 1 = 3",
    "i = 12 を昇順に処理する": "Process i = 12 in ascending order",
    "bits[6] + (12 & 1) = 2 + 0 = 2": "bits[6] + (12 & 1) = 2 + 0 = 2",
    "i = 13 を昇順に処理する": "Process i = 13 in ascending order",
    "bits[6] + (13 & 1) = 2 + 1 = 3": "bits[6] + (13 & 1) = 2 + 1 = 3",
    "i = 14 を昇順に処理する": "Process i = 14 in ascending order",
    "bits[7] + (14 & 1) = 3 + 0 = 3": "bits[7] + (14 & 1) = 3 + 0 = 3",
    "i = 15 を昇順に処理する": "Process i = 15 in ascending order",
    "bits[7] + (15 & 1) = 3 + 1 = 4": "bits[7] + (15 & 1) = 3 + 1 = 4"
  },
  "details": {}
}
