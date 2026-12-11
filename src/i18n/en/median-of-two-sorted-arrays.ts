import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Median of Two Sorted Arrays lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Median of Two Sorted Arrays",
  "summary": "Binary-search the split position i in the shorter array to find the boundary where max of the left side <= min of the right side, then compute the median.",
  "pattern": "Binary Search — split position",
  "problem": "You are given two sorted arrays A, B. Return the median of the two combined. We want to find it in O(log(min(m,n))) without actually merging them.\n\nBinary-search \"how many elements to take on the left (split position i)\" over the shorter array.",
  "inputSpec": "Format: \"array A | array B\". Each array is comma-separated integers (sorted ascending automatically). Example: 1, 3 | 2",
  "outputSpec": "The median (an integer if it is an integer, otherwise a decimal). Example: 2",
  "constraints": [
    "0 ≤ m, n ≤ 10",
    "m + n >= 1",
    "Elements are integers"
  ],
  "applicability": [
    "When you want the median or the k-th element of two sorted sequences combined.",
    "When O(log(min(m,n))) is needed instead of merge O(m+n).",
    "When there is monotonicity in the condition on the split position (increasing the left side increases the max of the left side)."
  ],
  "counterexamples": [
    "If the arrays are not sorted → sorting is needed first (this implementation sorts the input).",
    "If you want the general k-th element rather than the median, adjust the same split idea for k."
  ],
  "insight": "Once you decide the split position i of the shorter array A, the split position j = totalLeft - i of B is determined automatically from how many elements must be on the left side overall. A correct split satisfies maxLeftA <= minRightB and maxLeftB <= minRightA. If maxLeftA is too large, decrease i; if maxLeftB is too large, increase i. This is monotonic, so it can be binary-searched.",
  "pitfalls": [
    "Always binary-search the shorter array. If you use the longer one, j is more likely to go out of range.",
    "At the edges (i==0, i==m, j==0, j==n), treat a non-existent side as -∞ / +∞.",
    "When the total count is even, the median is the average of the max of the left side and the min of the right side. Even with integers, it can be a decimal like 2.5.",
    "Update lo/hi as i+1 / i-1 (do not include mid again)."
  ],
  "tags": [
    "Binary Search",
    "Array",
    "Partition",
    "Median"
  ],
  "presets": [
    "Basic (odd)",
    "Even count",
    "Asymmetric"
  ],
  "cases": [
    "Basic (odd)",
    "Even count",
    "Asymmetric",
    "One side has 1 element"
  ],
  "complexityNote": "Binary-search only the shorter array.",
  "bruteForceName": "Merge and take the middle",
  "bruteForce": "Merge the two arrays and return the middle element. Simple, but it requires linear time and linear memory.",
  "steps": {
    "短い方の配列（長さ 1）を A、もう一方（長さ 2）を B とする。A の分割位置 i を二分探索する。": "Let the shorter array (length 1) be A and the other (length 2) be B. Binary-search the split position i of A.",
    "i=0, j=totalLeft-i=2 で分割。左側は A[0..-1] と B[0..1]。": "Split at i=0, j=totalLeft-i=2. The left side is A[0..-1] and B[0..1].",
    "maxL(B)=3 > minR(A)=2。A の左側が小さすぎるので i を右へ（lo=1）。": "maxL(B)=3 > minR(A)=2. A's left side is too small, so move i to the right (lo=1).",
    "i=1, j=totalLeft-i=1 で分割。左側は A[0..0] と B[0..0]。": "Split at i=1, j=totalLeft-i=1. The left side is A[0..0] and B[0..0].",
    "条件 maxL(A) <= minR(B) かつ maxL(B) <= minR(A) を満たす。奇数個なので中央値は max(maxL(A),maxL(B))=2。": "The condition maxL(A) <= minR(B) and maxL(B) <= minR(A) is satisfied. The count is odd, so the median is max(maxL(A),maxL(B))=2.",
    "短い方の配列（長さ 2）を A、もう一方（長さ 2）を B とする。A の分割位置 i を二分探索する。": "Let the shorter array (length 2) be A and the other (length 2) be B. Binary-search the split position i of A.",
    "maxL(B)=3 > minR(A)=2。A の左側が小さすぎるので i を右へ（lo=2）。": "maxL(B)=3 > minR(A)=2. A's left side is too small, so move i to the right (lo=2).",
    "i=2, j=totalLeft-i=0 で分割。左側は A[0..1] と B[0..-1]。": "Split at i=2, j=totalLeft-i=0. The left side is A[0..1] and B[0..-1].",
    "条件を満たす。偶数個なので中央値は (max(maxL(A),maxL(B)) + min(minR(A),minR(B))) / 2 = (2+3)/2 = 2.5。": "The condition is satisfied. The count is even, so the median is (max(maxL(A),maxL(B)) + min(minR(A),minR(B))) / 2 = (2+3)/2 = 2.5.",
    "短い方の配列（長さ 5）を A、もう一方（長さ 6）を B とする。A の分割位置 i を二分探索する。": "Let the shorter array (length 5) be A and the other (length 6) be B. Binary-search the split position i of A.",
    "i=2, j=totalLeft-i=4 で分割。左側は A[0..1] と B[0..3]。": "Split at i=2, j=totalLeft-i=4. The left side is A[0..1] and B[0..3].",
    "maxL(B)=19 > minR(A)=8。A の左側が小さすぎるので i を右へ（lo=3）。": "maxL(B)=19 > minR(A)=8. A's left side is too small, so move i to the right (lo=3).",
    "i=4, j=totalLeft-i=2 で分割。左側は A[0..3] と B[0..1]。": "Split at i=4, j=totalLeft-i=2. The left side is A[0..3] and B[0..1].",
    "条件 maxL(A) <= minR(B) かつ maxL(B) <= minR(A) を満たす。奇数個なので中央値は max(maxL(A),maxL(B))=11。": "The condition maxL(A) <= minR(B) and maxL(B) <= minR(A) is satisfied. The count is odd, so the median is max(maxL(A),maxL(B))=11.",
    "短い方の配列（長さ 1）を A、もう一方（長さ 3）を B とする。A の分割位置 i を二分探索する。": "Let the shorter array (length 1) be A and the other (length 3) be B. Binary-search the split position i of A."
  },
  "details": {}
}
