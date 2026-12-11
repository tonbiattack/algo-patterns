import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Largest Rectangle in Histogram lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Largest Rectangle in Histogram",
  "summary": "For each height, use a monotonic increasing stack to find how far it can extend left and right, and compute the area when popping. A sentinel at the end handles the remaining elements in one pass.",
  "pattern": "Monotonic Stack",
  "problem": "You are given an array of bar heights in a histogram. Find the maximum rectangular area that can be formed using several adjacent bars. Input example: 2,1,5,6,2,3 gives output 10.",
  "inputSpec": "Enter non-negative integers separated by commas (the height of each bar). Example: 2, 1, 5, 6, 2, 3",
  "outputSpec": "The maximum rectangle area (an integer).",
  "constraints": [
    "1 ≤ array length ≤ 10^4",
    "0 ≤ heights[i] ≤ 10^4 (the lesson examples use small values)"
  ],
  "applicability": [
    "You want to efficiently find the left and right boundaries of a rectangle that uses each element as its minimum height.",
    "A variation of the problem of finding the next smaller element with a monotonic increasing stack.",
    "The width can be determined at the moment an element is popped."
  ],
  "counterexamples": [
    "If heights can be negative, it is a different problem. A 0 splits the histogram into parts.",
    "The 2D case (one form that applies the maximal-rectangle-in-histogram idea) is different, but the basis is this 1D case."
  ],
  "insight": "Push indices onto the stack so that heights stay in increasing order. When a new h[i] arrives and the top height is greater than h[i], the right boundary of the rectangle whose minimum height is the top is fixed at i-1, and the left boundary is the new top of the stack + 1 (or 0 if the stack is empty). Compute area = height * width and update the maximum. Adding a sentinel 0 at the end ensures that any remaining elements are fixed by the same process. The detail explains the role of the sentinel.",
  "pitfalls": [
    "Use i - left for the width. left is \"the current top + 1\", or 0 if the stack is empty.",
    "Be careful when equal heights appear in a row, but in this implementation we process only when the top is strictly greater.",
    "If you forget to add the sentinel, elements left in the stack are never processed."
  ],
  "tags": [
    "Monotonic Stack",
    "Histogram",
    "Area"
  ],
  "presets": [
    "Basic",
    "Increasing",
    "Decreasing",
    "Example"
  ],
  "cases": [
    "Basic",
    "Increasing",
    "Decreasing",
    "Example",
    "Contains 0"
  ],
  "complexityNote": "Each index is pushed/popped at most once.",
  "bruteForceName": "Minimum height × width over all ranges",
  "bruteForce": "Try every range. It becomes slow when the array is long.",
  "steps": {
    "高さ配列の末尾に番兵 0 を追加する。これによりループ終了後も残っているバーをまとめて処理できる。": "Append a sentinel 0 to the end of the heights array. This lets us process any bars left after the loop in one batch.",
    "i=0 で高さ h=2 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=0 look at height h=2. While the stack top is greater than h, finalize areas.",
    "i=0（h=2）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=0 (h=2) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=1 で高さ h=1 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=1 look at height h=1. While the stack top is greater than h, finalize areas.",
    "h[0]=2 を取り出す。高さ 2 の長方形は幅 1（left=0, i=1）で面積 2。maxArea=2。": "Pop h[0]=2. A rectangle of height 2 has width 1 (left=0, i=1) and area 2. maxArea=2.",
    "i=1（h=1）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=1 (h=1) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=2 で高さ h=5 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=2 look at height h=5. While the stack top is greater than h, finalize areas.",
    "i=2（h=5）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=2 (h=5) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=3 で高さ h=6 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=3 look at height h=6. While the stack top is greater than h, finalize areas.",
    "i=3（h=6）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=3 (h=6) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=4 で高さ h=2 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=4 look at height h=2. While the stack top is greater than h, finalize areas.",
    "h[3]=6 を取り出す。高さ 6 の長方形は幅 1（left=3, i=4）で面積 6。maxArea=6。": "Pop h[3]=6. A rectangle of height 6 has width 1 (left=3, i=4) and area 6. maxArea=6.",
    "h[2]=5 を取り出す。高さ 5 の長方形は幅 2（left=2, i=4）で面積 10。maxArea=10。": "Pop h[2]=5. A rectangle of height 5 has width 2 (left=2, i=4) and area 10. maxArea=10.",
    "i=4（h=2）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=4 (h=2) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=5 で高さ h=3 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=5 look at height h=3. While the stack top is greater than h, finalize areas.",
    "i=5（h=3）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=5 (h=3) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=6 で高さ h=0(番兵) を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=6 look at height h=0 (sentinel). While the stack top is greater than h, finalize areas.",
    "h[5]=3 を取り出す。高さ 3 の長方形は幅 1（left=5, i=6）で面積 3。maxArea=10。": "Pop h[5]=3. A rectangle of height 3 has width 1 (left=5, i=6) and area 3. maxArea=10.",
    "h[4]=2 を取り出す。高さ 2 の長方形は幅 4（left=2, i=6）で面積 8。maxArea=10。": "Pop h[4]=2. A rectangle of height 2 has width 4 (left=2, i=6) and area 8. maxArea=10.",
    "h[1]=1 を取り出す。高さ 1 の長方形は幅 6（left=0, i=6）で面積 6。maxArea=10。": "Pop h[1]=1. A rectangle of height 1 has width 6 (left=0, i=6) and area 6. maxArea=10.",
    "i=6（h=0）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=6 (h=0) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "処理完了。最大長方形の面積は 10。": "Processing complete. The maximum rectangle area is 10.",
    "i=0 で高さ h=1 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=0 look at height h=1. While the stack top is greater than h, finalize areas.",
    "i=0（h=1）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=0 (h=1) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=1 で高さ h=2 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=1 look at height h=2. While the stack top is greater than h, finalize areas.",
    "i=1（h=2）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=1 (h=2) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=2 で高さ h=3 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=2 look at height h=3. While the stack top is greater than h, finalize areas.",
    "i=2（h=3）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=2 (h=3) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=3 で高さ h=4 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=3 look at height h=4. While the stack top is greater than h, finalize areas.",
    "i=3（h=4）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=3 (h=4) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=4 で高さ h=0(番兵) を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=4 look at height h=0 (sentinel). While the stack top is greater than h, finalize areas.",
    "h[3]=4 を取り出す。高さ 4 の長方形は幅 1（left=3, i=4）で面積 4。maxArea=4。": "Pop h[3]=4. A rectangle of height 4 has width 1 (left=3, i=4) and area 4. maxArea=4.",
    "h[2]=3 を取り出す。高さ 3 の長方形は幅 2（left=2, i=4）で面積 6。maxArea=6。": "Pop h[2]=3. A rectangle of height 3 has width 2 (left=2, i=4) and area 6. maxArea=6.",
    "h[1]=2 を取り出す。高さ 2 の長方形は幅 3（left=1, i=4）で面積 6。maxArea=6。": "Pop h[1]=2. A rectangle of height 2 has width 3 (left=1, i=4) and area 6. maxArea=6.",
    "h[0]=1 を取り出す。高さ 1 の長方形は幅 4（left=0, i=4）で面積 4。maxArea=6。": "Pop h[0]=1. A rectangle of height 1 has width 4 (left=0, i=4) and area 4. maxArea=6.",
    "i=4（h=0）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=4 (h=0) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "処理完了。最大長方形の面積は 6。": "Processing complete. The maximum rectangle area is 6.",
    "i=0 で高さ h=4 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=0 look at height h=4. While the stack top is greater than h, finalize areas.",
    "i=0（h=4）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=0 (h=4) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=1 で高さ h=3 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=1 look at height h=3. While the stack top is greater than h, finalize areas.",
    "h[0]=4 を取り出す。高さ 4 の長方形は幅 1（left=0, i=1）で面積 4。maxArea=4。": "Pop h[0]=4. A rectangle of height 4 has width 1 (left=0, i=1) and area 4. maxArea=4.",
    "i=1（h=3）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=1 (h=3) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=2 で高さ h=2 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=2 look at height h=2. While the stack top is greater than h, finalize areas.",
    "h[1]=3 を取り出す。高さ 3 の長方形は幅 2（left=0, i=2）で面積 6。maxArea=6。": "Pop h[1]=3. A rectangle of height 3 has width 2 (left=0, i=2) and area 6. maxArea=6.",
    "i=2（h=2）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=2 (h=2) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=3 で高さ h=1 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=3 look at height h=1. While the stack top is greater than h, finalize areas.",
    "h[2]=2 を取り出す。高さ 2 の長方形は幅 3（left=0, i=3）で面積 6。maxArea=6。": "Pop h[2]=2. A rectangle of height 2 has width 3 (left=0, i=3) and area 6. maxArea=6.",
    "i=3（h=1）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=3 (h=1) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "h[3]=1 を取り出す。高さ 1 の長方形は幅 4（left=0, i=4）で面積 4。maxArea=6。": "Pop h[3]=1. A rectangle of height 1 has width 4 (left=0, i=4) and area 4. maxArea=6.",
    "i=1 で高さ h=4 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=1 look at height h=4. While the stack top is greater than h, finalize areas.",
    "i=1（h=4）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=1 (h=4) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=2 で高さ h=0(番兵) を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=2 look at height h=0 (sentinel). While the stack top is greater than h, finalize areas.",
    "h[1]=4 を取り出す。高さ 4 の長方形は幅 1（left=1, i=2）で面積 4。maxArea=4。": "Pop h[1]=4. A rectangle of height 4 has width 1 (left=1, i=2) and area 4. maxArea=4.",
    "h[0]=2 を取り出す。高さ 2 の長方形は幅 2（left=0, i=2）で面積 4。maxArea=4。": "Pop h[0]=2. A rectangle of height 2 has width 2 (left=0, i=2) and area 4. maxArea=4.",
    "i=2（h=0）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=2 (h=0) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "処理完了。最大長方形の面積は 4。": "Processing complete. The maximum rectangle area is 4.",
    "i=1 で高さ h=0 を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=1 look at height h=0. While the stack top is greater than h, finalize areas.",
    "i=1（h=0）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=1 (h=0) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "i=3 で高さ h=0(番兵) を見る。スタック頂上が h より大きい間は面積を確定する。": "At i=3 look at height h=0 (sentinel). While the stack top is greater than h, finalize areas.",
    "h[2]=2 を取り出す。高さ 2 の長方形は幅 1（left=2, i=3）で面積 2。maxArea=2。": "Pop h[2]=2. A rectangle of height 2 has width 1 (left=2, i=3) and area 2. maxArea=2.",
    "i=3（h=0）をスタックに積む。単調増加を保つために大きいものは既に処理済み。": "Push i=3 (h=0) onto the stack. Any larger elements have already been processed to keep it monotonically increasing.",
    "処理完了。最大長方形の面積は 2。": "Processing complete. The maximum rectangle area is 2."
  },
  "details": {
    "面積 = height * (i - left)。left はスタック頂上+1、空なら0。番兵により最後まで処理される。": "Area = height * (i - left). left is the stack top + 1, or 0 if the stack is empty. The sentinel ensures everything is processed to the end."
  }
}
