import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Fenwick Tree (BIT) lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Fenwick Tree (BIT)",
  "summary": "Keep a tree that partitions the array by binary ranges, supporting both point updates and range sums in O(log n).",
  "pattern": "Point update + range sum",
  "problem": "Given sales records `nums` and a sequence of `add(i;v)` (adjust the value on day i by v) and `sum(l;r)` (the total from day l to day r), return the total at that moment every time a sum appears.",
  "inputSpec": "\"Array | operation list\". Operations are `add(index;delta)` and `sum(left;right)` separated by commas (e.g. 3, 2, -1, 6 | add(1;3), sum(0;2)).",
  "outputSpec": "Return the answers for sum operations in order, in the form `[7]`.",
  "constraints": [
    "Array length is 1–8. Values are -9 to 9",
    "There are 1–8 operations",
    "Indices are 0-based. The left of sum is <= the right"
  ],
  "applicability": [
    "Point updates and range sums arrive interleaved",
    "You do not want to re-sum the whole array on every update",
    "Range sums are queried many times"
  ],
  "counterexamples": [
    "If you want to add to a range in bulk → difference array or a lazy segment tree",
    "If you need range minimum/maximum → segment tree",
    "If there are no updates and only sums → a prefix sum is enough"
  ],
  "insight": "`x & -x` extracts only the lowest set bit of x. bit[x] holds the sum of \"x & -x elements downward from x\", so updates go upward and prefix sums go downward, each moving only as many steps as there are bits.",
  "pitfalls": [
    "Putting a 0-based index directly into bit (bit is 1-based)",
    "Forgetting to subtract the prefix before the left end for a range sum",
    "Confusing the `x & -x` calculation with \"the number of bits in x\""
  ],
  "tags": [
    "Fenwick Tree",
    "BIT",
    "Prefix Sum",
    "Data Structure"
  ],
  "presets": [
    "Basic (update then sum)",
    "Multiple sums",
    "Single element",
    "Negative delta"
  ],
  "cases": [
    "Basic",
    "Update in between",
    "Single element",
    "Negative delta"
  ],
  "complexityNote": "Both updates and prefix sums take as many steps as the number of bits in the bit length.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "長さ 4 の bit を作り、0 で初期化する。bit は 1 始まりで持つ。": "Create a bit array of length 4 and initialize it with 0. bit is stored as 1-based.",
    "nums[0] = 3 を add で反映する。": "Apply nums[0] = 3 with add.",
    "nums[1] = 2 を add で反映する。": "Apply nums[1] = 2 with add.",
    "nums[2] = -1 を add で反映する。": "Apply nums[2] = -1 with add.",
    "nums[3] = 6 を add で反映する。": "Apply nums[3] = 6 with add.",
    "add(1, 3)。nums[1] を 3 だけ増やし、担当する bit を更新する。": "add(1, 3). Increase nums[1] by 3 and update the bit entries it is responsible for.",
    "sum(0;2) の右端。prefix(2) = 7 を求める。": "Right end of sum(0;2). Compute prefix(2) = 7.",
    "左端の手前までを引く。7 - 0 = 7。": "Subtract up to just before the left end. 7 - 0 = 7.",
    "すべての sum の答えは [7]。": "The answers for all sums are [7].",
    "nums[0] = 1 を add で反映する。": "Apply nums[0] = 1 with add.",
    "nums[2] = 3 を add で反映する。": "Apply nums[2] = 3 with add.",
    "nums[3] = 4 を add で反映する。": "Apply nums[3] = 4 with add.",
    "sum(0;3) の右端。prefix(3) = 10 を求める。": "Right end of sum(0;3). Compute prefix(3) = 10.",
    "左端の手前までを引く。10 - 0 = 10。": "Subtract up to just before the left end. 10 - 0 = 10.",
    "add(2, 5)。nums[2] を 5 だけ増やし、担当する bit を更新する。": "add(2, 5). Increase nums[2] by 5 and update the bit entries it is responsible for.",
    "sum(1;3) の右端。prefix(3) = 15 を求める。": "Right end of sum(1;3). Compute prefix(3) = 15.",
    "左端の手前までを引く。15 - 1 = 14。": "Subtract up to just before the left end. 15 - 1 = 14.",
    "すべての sum の答えは [10, 14]。": "The answers for all sums are [10, 14].",
    "長さ 1 の bit を作り、0 で初期化する。bit は 1 始まりで持つ。": "Create a bit array of length 1 and initialize it with 0. bit is stored as 1-based.",
    "nums[0] = 5 を add で反映する。": "Apply nums[0] = 5 with add.",
    "sum(0;0) の右端。prefix(0) = 5 を求める。": "Right end of sum(0;0). Compute prefix(0) = 5.",
    "左端の手前までを引く。5 - 0 = 5。": "Subtract up to just before the left end. 5 - 0 = 5.",
    "すべての sum の答えは [5]。": "The answers for all sums are [5].",
    "nums[0] = 2 を add で反映する。": "Apply nums[0] = 2 with add.",
    "nums[1] = 1 を add で反映する。": "Apply nums[1] = 1 with add.",
    "nums[2] = 1 を add で反映する。": "Apply nums[2] = 1 with add.",
    "nums[3] = 3 を add で反映する。": "Apply nums[3] = 3 with add.",
    "add(3, -2)。nums[3] を -2 だけ増やし、担当する bit を更新する。": "add(3, -2). Increase nums[3] by -2 and update the bit entries it is responsible for.",
    "sum(2;3) の右端。prefix(3) = 5 を求める。": "Right end of sum(2;3). Compute prefix(3) = 5.",
    "左端の手前までを引く。5 - 3 = 2。": "Subtract up to just before the left end. 5 - 3 = 2.",
    "すべての sum の答えは [2]。": "The answers for all sums are [2]."
  },
  "details": {}
}
