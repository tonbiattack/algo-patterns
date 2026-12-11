import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the binary-search-answer lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Binary Search on the Answer",
  "summary": "The answer range for \"minimize the maximum subarray sum\" has monotonicity. Fix a limit, test feasible(limit), and narrow the boundary with binary search.",
  "pattern": "Binary Search on Answer",
  "problem": "Split an array into k contiguous parts. Let S be the maximum of the sums of those parts; minimize S. The input is \"array | number of splits k\". In this example, splitting 7,2,5,10,8 into 2 parts gives a minimum of 18.",
  "inputSpec": "Write a comma-separated list of integers, then the separator \"|\", then the number of splits k. Example: 7, 2, 5, 10, 8 | 2",
  "outputSpec": "The minimum possible value of the maximum part sum after splitting (as a string). Example: 18",
  "constraints": [
    "1 ≤ array length ≤ 10^4",
    "1 ≤ k ≤ array length",
    "Array elements are positive integers (assumed)"
  ],
  "applicability": [
    "For an answer x there is monotonicity: if the condition holds at x or below, it also holds at x+1 and beyond.",
    "You can test relatively quickly whether a given upper bound limit satisfies the condition (feasible).",
    "You can turn the value you want to minimize into a decision problem: \"Can we make it <= something?\""
  ],
  "counterexamples": [
    "If there is no monotonicity (feasible oscillates as limit grows), binary search cannot be used.",
    "If the feasible check is too slow, the whole thing becomes slow. You need to keep the greedy check at O(n)."
  ],
  "insight": "The larger the limit, the easier it is to split into k parts; the smaller the limit, the harder. Because of this monotonicity, it is enough to find the smallest limit for which feasible(limit) is true. For feasible, scan from the left and accumulate the sum greedily; when it would exceed limit, start a new part. The table layer visualizes lo/hi/mid and the decision result.",
  "pitfalls": [
    "If you initialize lo to 0, you fail in cases where a single element is the maximum of the array and must fit alone. Start lo at max(nums).",
    "If you miscount the number of parts, the decision breaks. Count the first part as 1, and create a new part when the limit is exceeded.",
    "If k > array length, it cannot be split, so input validation is needed."
  ],
  "tags": [
    "Binary Search",
    "Decision Problem",
    "Monotonicity"
  ],
  "presets": [
    "Basic",
    "k=1",
    "More splits",
    "Example"
  ],
  "cases": [
    "Basic k=2",
    "k=1",
    "More splits",
    "Example",
    "k equals count"
  ],
  "complexityNote": "S is the total sum. log S binary search steps, each with an O(n) check.",
  "bruteForceName": "Try every pattern",
  "bruteForce": "Enumerate all split positions. It is not realistic when the array length or k is large.",
  "steps": {
    "lo を配列の最大値 10、hi を配列の合計 32 に設定する。各部分和の最大値はこの範囲にある。": "Set lo to the array maximum 10 and hi to the array total 32. The maximum part sum lies in this range.",
    "mid=21 を上限 limit として判定する。貪欲に左から積み、21 を超えたら新しい部分にする。": "Test with mid=21 as the upper bound limit. Accumulate greedily from the left; when it would exceed 21, start a new part.",
    "feasible(21) は true（必要分割数 2 ≤ k=2）。上限を下げられるので hi = 21 にする。": "feasible(21) is true (required parts 2 ≤ k=2). We can lower the upper bound, so set hi = 21.",
    "mid=15 を上限 limit として判定する。貪欲に左から積み、15 を超えたら新しい部分にする。": "Test with mid=15 as the upper bound limit. Accumulate greedily from the left; when it would exceed 15, start a new part.",
    "feasible(15) は false（必要分割数 3 > k=2）。上限が小さすぎるので lo = 16 にする。": "feasible(15) is false (required parts 3 > k=2). The upper bound is too small, so set lo = 16.",
    "mid=18 を上限 limit として判定する。貪欲に左から積み、18 を超えたら新しい部分にする。": "Test with mid=18 as the upper bound limit. Accumulate greedily from the left; when it would exceed 18, start a new part.",
    "feasible(18) は true（必要分割数 2 ≤ k=2）。上限を下げられるので hi = 18 にする。": "feasible(18) is true (required parts 2 ≤ k=2). We can lower the upper bound, so set hi = 18.",
    "mid=17 を上限 limit として判定する。貪欲に左から積み、17 を超えたら新しい部分にする。": "Test with mid=17 as the upper bound limit. Accumulate greedily from the left; when it would exceed 17, start a new part.",
    "feasible(17) は false（必要分割数 3 > k=2）。上限が小さすぎるので lo = 18 にする。": "feasible(17) is false (required parts 3 > k=2). The upper bound is too small, so set lo = 18.",
    "lo == hi になった。limit=18 で k=2 分割できる。答えは 18。": "lo == hi. We can split into k=2 with limit=18. The answer is 18.",
    "feasible(21) は false（必要分割数 2 > k=1）。上限が小さすぎるので lo = 22 にする。": "feasible(21) is false (required parts 2 > k=1). The upper bound is too small, so set lo = 22.",
    "mid=27 を上限 limit として判定する。貪欲に左から積み、27 を超えたら新しい部分にする。": "Test with mid=27 as the upper bound limit. Accumulate greedily from the left; when it would exceed 27, start a new part.",
    "feasible(27) は false（必要分割数 2 > k=1）。上限が小さすぎるので lo = 28 にする。": "feasible(27) is false (required parts 2 > k=1). The upper bound is too small, so set lo = 28.",
    "mid=30 を上限 limit として判定する。貪欲に左から積み、30 を超えたら新しい部分にする。": "Test with mid=30 as the upper bound limit. Accumulate greedily from the left; when it would exceed 30, start a new part.",
    "feasible(30) は false（必要分割数 2 > k=1）。上限が小さすぎるので lo = 31 にする。": "feasible(30) is false (required parts 2 > k=1). The upper bound is too small, so set lo = 31.",
    "mid=31 を上限 limit として判定する。貪欲に左から積み、31 を超えたら新しい部分にする。": "Test with mid=31 as the upper bound limit. Accumulate greedily from the left; when it would exceed 31, start a new part.",
    "feasible(31) は false（必要分割数 2 > k=1）。上限が小さすぎるので lo = 32 にする。": "feasible(31) is false (required parts 2 > k=1). The upper bound is too small, so set lo = 32.",
    "lo == hi になった。limit=32 で k=1 分割できる。答えは 32。": "lo == hi. We can split into k=1 with limit=32. The answer is 32.",
    "lo を配列の最大値 5、hi を配列の合計 15 に設定する。各部分和の最大値はこの範囲にある。": "Set lo to the array maximum 5 and hi to the array total 15. The maximum part sum lies in this range.",
    "mid=10 を上限 limit として判定する。貪欲に左から積み、10 を超えたら新しい部分にする。": "Test with mid=10 as the upper bound limit. Accumulate greedily from the left; when it would exceed 10, start a new part.",
    "feasible(10) は true（必要分割数 2 ≤ k=3）。上限を下げられるので hi = 10 にする。": "feasible(10) is true (required parts 2 ≤ k=3). We can lower the upper bound, so set hi = 10.",
    "mid=7 を上限 limit として判定する。貪欲に左から積み、7 を超えたら新しい部分にする。": "Test with mid=7 as the upper bound limit. Accumulate greedily from the left; when it would exceed 7, start a new part.",
    "feasible(7) は true（必要分割数 3 ≤ k=3）。上限を下げられるので hi = 7 にする。": "feasible(7) is true (required parts 3 ≤ k=3). We can lower the upper bound, so set hi = 7.",
    "mid=6 を上限 limit として判定する。貪欲に左から積み、6 を超えたら新しい部分にする。": "Test with mid=6 as the upper bound limit. Accumulate greedily from the left; when it would exceed 6, start a new part.",
    "feasible(6) は true（必要分割数 3 ≤ k=3）。上限を下げられるので hi = 6 にする。": "feasible(6) is true (required parts 3 ≤ k=3). We can lower the upper bound, so set hi = 6.",
    "mid=5 を上限 limit として判定する。貪欲に左から積み、5 を超えたら新しい部分にする。": "Test with mid=5 as the upper bound limit. Accumulate greedily from the left; when it would exceed 5, start a new part.",
    "feasible(5) は false（必要分割数 4 > k=3）。上限が小さすぎるので lo = 6 にする。": "feasible(5) is false (required parts 4 > k=3). The upper bound is too small, so set lo = 6.",
    "lo == hi になった。limit=6 で k=3 分割できる。答えは 6。": "lo == hi. We can split into k=3 with limit=6. The answer is 6.",
    "lo を配列の最大値 4、hi を配列の合計 9 に設定する。各部分和の最大値はこの範囲にある。": "Set lo to the array maximum 4 and hi to the array total 9. The maximum part sum lies in this range.",
    "feasible(6) は true（必要分割数 2 ≤ k=3）。上限を下げられるので hi = 6 にする。": "feasible(6) is true (required parts 2 ≤ k=3). We can lower the upper bound, so set hi = 6.",
    "feasible(5) は true（必要分割数 2 ≤ k=3）。上限を下げられるので hi = 5 にする。": "feasible(5) is true (required parts 2 ≤ k=3). We can lower the upper bound, so set hi = 5.",
    "mid=4 を上限 limit として判定する。貪欲に左から積み、4 を超えたら新しい部分にする。": "Test with mid=4 as the upper bound limit. Accumulate greedily from the left; when it would exceed 4, start a new part.",
    "feasible(4) は true（必要分割数 3 ≤ k=3）。上限を下げられるので hi = 4 にする。": "feasible(4) is true (required parts 3 ≤ k=3). We can lower the upper bound, so set hi = 4.",
    "lo == hi になった。limit=4 で k=3 分割できる。答えは 4。": "lo == hi. We can split into k=3 with limit=4. The answer is 4.",
    "lo を配列の最大値 3、hi を配列の合計 6 に設定する。各部分和の最大値はこの範囲にある。": "Set lo to the array maximum 3 and hi to the array total 6. The maximum part sum lies in this range.",
    "feasible(4) は true（必要分割数 2 ≤ k=3）。上限を下げられるので hi = 4 にする。": "feasible(4) is true (required parts 2 ≤ k=3). We can lower the upper bound, so set hi = 4.",
    "mid=3 を上限 limit として判定する。貪欲に左から積み、3 を超えたら新しい部分にする。": "Test with mid=3 as the upper bound limit. Accumulate greedily from the left; when it would exceed 3, start a new part.",
    "feasible(3) は true（必要分割数 2 ≤ k=3）。上限を下げられるので hi = 3 にする。": "feasible(3) is true (required parts 2 ≤ k=3). We can lower the upper bound, so set hi = 3.",
    "lo == hi になった。limit=3 で k=3 分割できる。答えは 3。": "lo == hi. We can split into k=3 with limit=3. The answer is 3."
  },
  "details": {}
}
