import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Sparse Table lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Range Minimum with a Sparse Table",
  "summary": "Precompute minima over power-of-two lengths, then answer a range minimum in O(1) with two overlapping blocks.",
  "pattern": "Sparse Table — range minimum",
  "problem": "You are given an integer array nums and a range [left, right] (0-based, inclusive). The array is not updated. Return the minimum value in this range. Think of a way to use preprocessing to make each query as light as a subtraction.",
  "inputSpec": "Give the array, left, and right on one line separated by \"|\". Example: 3, 1, 4, 1, 5, 9, 2, 6 | 2 | 7",
  "outputSpec": "The minimum value in range [left, right] (an integer).",
  "constraints": [
    "1 ≤ nums.length ≤ 10^5 (up to 8 elements in the diagram)",
    "0 ≤ left ≤ right < nums.length",
    "The array is not updated (static)"
  ],
  "applicability": [
    "The same array is asked for range minimum (or maximum / GCD, etc.) many times.",
    "The array is static (not updated).",
    "The operation is idempotent, meaning the answer does not change when ranges overlap (like min)."
  ],
  "counterexamples": [
    "Range sum double-counts overlaps, so this \"two overlapping blocks\" method cannot be used (use a prefix sum).",
    "If the array is updated frequently, consider a Segment Tree or a Fenwick Tree."
  ],
  "insight": "The minimum of a range of length 2^k can be built from the minima of two ranges of length 2^(k-1). Any range can be covered by two blocks of the same length 2^k that overlap, and min is not broken by overlap, so the answer comes in O(1).",
  "pitfalls": [
    "Choose k as floor(log2) of the range length. Even if right-len+1 overlaps the left block, that is fine for min.",
    "Build the log array starting at 1 (log[1]=0, log[2]=1). Avoid division by zero.",
    "Using this overlapping method for sum queries is wrong. Check whether the operation is safe to overlap."
  ],
  "tags": [
    "Sparse Table",
    "Range minimum",
    "Precomputation"
  ],
  "presets": [
    "Basic",
    "Whole array",
    "Single element"
  ],
  "cases": [
    "Basic",
    "Whole array",
    "Single element",
    "Left end"
  ],
  "complexityNote": "Precomputing the log table is O(n).",
  "bruteForceName": "Scan the range every time",
  "bruteForce": "For each query, scan from left to right and find the minimum. With many queries, the same scan is repeated.",
  "steps": {
    "log[i] = floor(log2(i)) を前計算する。区間の長さから使う段を決める表。": "Precompute log[i] = floor(log2(i)). This table decides which level to use from the range length.",
    "k=0（長さ 1）の行は、各要素そのもの。": "The k=0 row (length 1) is each element itself.",
    "k=1（長さ 2）の行を作る。2 つの半分の最小値を比べる。": "Build the k=1 row (length 2). Compare the minima of the two halves.",
    "st[1][0] = min(st[0][0]=3, st[0][1]=1) = 1。": "st[1][0] = min(st[0][0]=3, st[0][1]=1) = 1.",
    "st[1][1] = min(st[0][1]=1, st[0][2]=4) = 1。": "st[1][1] = min(st[0][1]=1, st[0][2]=4) = 1.",
    "st[1][2] = min(st[0][2]=4, st[0][3]=1) = 1。": "st[1][2] = min(st[0][2]=4, st[0][3]=1) = 1.",
    "st[1][3] = min(st[0][3]=1, st[0][4]=5) = 1。": "st[1][3] = min(st[0][3]=1, st[0][4]=5) = 1.",
    "st[1][4] = min(st[0][4]=5, st[0][5]=9) = 5。": "st[1][4] = min(st[0][4]=5, st[0][5]=9) = 5.",
    "st[1][5] = min(st[0][5]=9, st[0][6]=2) = 2。": "st[1][5] = min(st[0][5]=9, st[0][6]=2) = 2.",
    "st[1][6] = min(st[0][6]=2, st[0][7]=6) = 2。": "st[1][6] = min(st[0][6]=2, st[0][7]=6) = 2.",
    "k=2（長さ 4）の行を作る。2 つの半分の最小値を比べる。": "Build the k=2 row (length 4). Compare the minima of the two halves.",
    "st[2][0] = min(st[1][0]=1, st[1][2]=1) = 1。": "st[2][0] = min(st[1][0]=1, st[1][2]=1) = 1.",
    "st[2][1] = min(st[1][1]=1, st[1][3]=1) = 1。": "st[2][1] = min(st[1][1]=1, st[1][3]=1) = 1.",
    "st[2][2] = min(st[1][2]=1, st[1][4]=5) = 1。": "st[2][2] = min(st[1][2]=1, st[1][4]=5) = 1.",
    "st[2][3] = min(st[1][3]=1, st[1][5]=2) = 1。": "st[2][3] = min(st[1][3]=1, st[1][5]=2) = 1.",
    "st[2][4] = min(st[1][4]=5, st[1][6]=2) = 2。": "st[2][4] = min(st[1][4]=5, st[1][6]=2) = 2.",
    "k=3（長さ 8）の行を作る。2 つの半分の最小値を比べる。": "Build the k=3 row (length 8). Compare the minima of the two halves.",
    "st[3][0] = min(st[2][0]=1, st[2][4]=2) = 1。": "st[3][0] = min(st[2][0]=1, st[2][4]=2) = 1.",
    "区間長 6 に対して k=2（長さ 4）のブロックを 2 つ重ねて覆う。": "For range length 6, cover it with two overlapping k=2 blocks (length 4).",
    "答えは min(st[2][2]=1, st[2][4]=2) = 1。": "The answer is min(st[2][2]=1, st[2][4]=2) = 1.",
    "st[1][0] = min(st[0][0]=7, st[0][1]=2) = 2。": "st[1][0] = min(st[0][0]=7, st[0][1]=2) = 2.",
    "st[1][1] = min(st[0][1]=2, st[0][2]=5) = 2。": "st[1][1] = min(st[0][1]=2, st[0][2]=5) = 2.",
    "st[1][2] = min(st[0][2]=5, st[0][3]=1) = 1。": "st[1][2] = min(st[0][2]=5, st[0][3]=1) = 1.",
    "st[1][3] = min(st[0][3]=1, st[0][4]=6) = 1。": "st[1][3] = min(st[0][3]=1, st[0][4]=6) = 1.",
    "st[2][0] = min(st[1][0]=2, st[1][2]=1) = 1。": "st[2][0] = min(st[1][0]=2, st[1][2]=1) = 1.",
    "st[2][1] = min(st[1][1]=2, st[1][3]=1) = 1。": "st[2][1] = min(st[1][1]=2, st[1][3]=1) = 1.",
    "区間長 5 に対して k=2（長さ 4）のブロックを 2 つ重ねて覆う。": "For range length 5, cover it with two overlapping k=2 blocks (length 4).",
    "答えは min(st[2][0]=1, st[2][1]=1) = 1。": "The answer is min(st[2][0]=1, st[2][1]=1) = 1.",
    "st[1][0] = min(st[0][0]=4, st[0][1]=8) = 4。": "st[1][0] = min(st[0][0]=4, st[0][1]=8) = 4.",
    "st[1][1] = min(st[0][1]=8, st[0][2]=3) = 3。": "st[1][1] = min(st[0][1]=8, st[0][2]=3) = 3.",
    "区間長 1 に対して k=0（長さ 1）のブロックを 2 つ重ねて覆う。": "For range length 1, cover it with two overlapping k=0 blocks (length 1).",
    "答えは min(st[0][1]=8, st[0][1]=8) = 8。": "The answer is min(st[0][1]=8, st[0][1]=8) = 8.",
    "st[1][0] = min(st[0][0]=2, st[0][1]=9) = 2。": "st[1][0] = min(st[0][0]=2, st[0][1]=9) = 2.",
    "st[1][1] = min(st[0][1]=9, st[0][2]=1) = 1。": "st[1][1] = min(st[0][1]=9, st[0][2]=1) = 1.",
    "st[1][2] = min(st[0][2]=1, st[0][3]=7) = 1。": "st[1][2] = min(st[0][2]=1, st[0][3]=7) = 1.",
    "区間長 3 に対して k=1（長さ 2）のブロックを 2 つ重ねて覆う。": "For range length 3, cover it with two overlapping k=1 blocks (length 2).",
    "答えは min(st[1][0]=2, st[1][1]=1) = 1。": "The answer is min(st[1][0]=2, st[1][1]=1) = 1."
  },
  "details": {}
}
