import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Minimum Interval to Include Each Query lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Minimum Interval to Include Each Query",
  "summary": "Process queries in ascending order, add started intervals as candidates while discarding expired ones, and pick the smallest interval.",
  "pattern": "Sort + min-heap (candidate management)",
  "problem": "You are given an array of intervals (each element is [left, right]) and an array of queries. For each query q, answer the size (right - left + 1) of the smallest interval that contains q (left <= q <= right). If there is no such interval, return -1.\n\nThe input is 2 lines: line 1 is the interval list, line 2 is the query list. The output is space-separated in the original query order.",
  "inputSpec": "Line 1: interval list (e.g. 1-4, 2-4, 3-6, 4-4). Line 2: query list (e.g. 2, 3, 4, 5).",
  "outputSpec": "Return the minimum interval size for each query, space-separated in the original query order. If none, -1 (e.g. 3 3 1 4).",
  "constraints": [
    "1 <= intervals.length <= 8 (for visualization)",
    "1 <= queries.length <= 8",
    "0 <= left <= right <= 50",
    "0 <= query <= 50"
  ],
  "applicability": [
    "Queries may be answered out of order, so you can process them offline.",
    "You can manage \"an interval becomes active (start <= q)\" and \"becomes inactive (end < q)\" separately.",
    "You want to quickly take the smallest size among active candidates."
  ],
  "counterexamples": [
    "If queries are online and their order is fixed and cannot be changed, this reordering strategy cannot be used as-is.",
    "If you only need a simple check with no overlapping intervals at all, a lighter method is enough."
  ],
  "insight": "If you sort queries in ascending order, intervals that \"become active from now on\" only need to be added once in increasing order of start. Among candidates already added, any with end < q can never be used again, so discard them. The smallest size among the remaining candidates is the answer. Keeping candidates in a min-heap by size lets you process everything efficiently overall.",
  "pitfalls": [
    "Returning the answers in the sorted query order (you must restore the original order).",
    "Leaving expired candidates with end < q behind, which makes you answer with an interval that does not contain the query.",
    "Forgetting that the size is right-left+1 (both ends included)."
  ],
  "tags": [
    "interval",
    "heap",
    "sort",
    "offline query"
  ],
  "presets": [
    "Basic",
    "Not contained",
    "Single"
  ],
  "cases": [
    "Basic",
    "Some not contained",
    "Single"
  ],
  "complexityNote": "n is the number of intervals, q is the number of queries. Each interval is added and removed at most once.",
  "bruteForceName": "Scan all intervals for each query",
  "bruteForce": "For each query, look at every interval and find the minimum size among those that contain it. Simple, but slow when there are many queries.",
  "steps": {
    "区間を開始位置でソートし、クエリも小さい順に処理する。": "Sort intervals by start position, and process queries in ascending order too.",
    "クエリ q=2 を処理する。開始が q 以下の区間を候補に入れる。": "Process query q=2. Add intervals whose start is <= q as candidates.",
    "区間 [1,4]（サイズ 4）を候補に追加する。": "Add interval [1,4] (size 4) as a candidate.",
    "区間 [2,4]（サイズ 3）を候補に追加する。": "Add interval [2,4] (size 3) as a candidate.",
    "残った候補のうち最小サイズは 3（区間 [2-4]）。q=2 の答えは 3。": "Among the remaining candidates, the minimum size is 3 (interval [2-4]). The answer for q=2 is 3.",
    "クエリ q=3 を処理する。開始が q 以下の区間を候補に入れる。": "Process query q=3. Add intervals whose start is <= q as candidates.",
    "区間 [3,6]（サイズ 4）を候補に追加する。": "Add interval [3,6] (size 4) as a candidate.",
    "残った候補のうち最小サイズは 3（区間 [2-4]）。q=3 の答えは 3。": "Among the remaining candidates, the minimum size is 3 (interval [2-4]). The answer for q=3 is 3.",
    "クエリ q=4 を処理する。開始が q 以下の区間を候補に入れる。": "Process query q=4. Add intervals whose start is <= q as candidates.",
    "区間 [4,4]（サイズ 1）を候補に追加する。": "Add interval [4,4] (size 1) as a candidate.",
    "残った候補のうち最小サイズは 1（区間 [4-4]）。q=4 の答えは 1。": "Among the remaining candidates, the minimum size is 1 (interval [4-4]). The answer for q=4 is 1.",
    "クエリ q=5 を処理する。開始が q 以下の区間を候補に入れる。": "Process query q=5. Add intervals whose start is <= q as candidates.",
    "候補 [4-4] は end=4 < q=5 なので外れる。捨てる。": "Candidate [4-4] is out because end=4 < q=5. Discard it.",
    "候補 [2-4] は end=4 < q=5 なので外れる。捨てる。": "Candidate [2-4] is out because end=4 < q=5. Discard it.",
    "候補 [1-4] は end=4 < q=5 なので外れる。捨てる。": "Candidate [1-4] is out because end=4 < q=5. Discard it.",
    "残った候補のうち最小サイズは 4（区間 [3-6]）。q=5 の答えは 4。": "Among the remaining candidates, the minimum size is 4 (interval [3-6]). The answer for q=5 is 4.",
    "全クエリ処理完了。答えは 3 3 1 4。": "All queries processed. The answer is 3 3 1 4.",
    "区間 [1,8]（サイズ 8）を候補に追加する。": "Add interval [1,8] (size 8) as a candidate.",
    "区間 [2,3]（サイズ 2）を候補に追加する。": "Add interval [2,3] (size 2) as a candidate.",
    "区間 [2,5]（サイズ 4）を候補に追加する。": "Add interval [2,5] (size 4) as a candidate.",
    "残った候補のうち最小サイズは 2（区間 [2-3]）。q=2 の答えは 2。": "Among the remaining candidates, the minimum size is 2 (interval [2-3]). The answer for q=2 is 2.",
    "候補 [2-3] は end=3 < q=5 なので外れる。捨てる。": "Candidate [2-3] is out because end=3 < q=5. Discard it.",
    "残った候補のうち最小サイズは 4（区間 [2-5]）。q=5 の答えは 4。": "Among the remaining candidates, the minimum size is 4 (interval [2-5]). The answer for q=5 is 4.",
    "クエリ q=19 を処理する。開始が q 以下の区間を候補に入れる。": "Process query q=19. Add intervals whose start is <= q as candidates.",
    "候補 [2-5] は end=5 < q=19 なので外れる。捨てる。": "Candidate [2-5] is out because end=5 < q=19. Discard it.",
    "候補 [1-8] は end=8 < q=19 なので外れる。捨てる。": "Candidate [1-8] is out because end=8 < q=19. Discard it.",
    "q=19 を含む区間が残っていない。答えは -1。": "No interval containing q=19 remains. The answer is -1.",
    "クエリ q=22 を処理する。開始が q 以下の区間を候補に入れる。": "Process query q=22. Add intervals whose start is <= q as candidates.",
    "区間 [20,25]（サイズ 6）を候補に追加する。": "Add interval [20,25] (size 6) as a candidate.",
    "残った候補のうち最小サイズは 6（区間 [20-25]）。q=22 の答えは 6。": "Among the remaining candidates, the minimum size is 6 (interval [20-25]). The answer for q=22 is 6.",
    "全クエリ処理完了。答えは 2 -1 4 6。": "All queries processed. The answer is 2 -1 4 6.",
    "区間 [1,5]（サイズ 5）を候補に追加する。": "Add interval [1,5] (size 5) as a candidate.",
    "残った候補のうち最小サイズは 5（区間 [1-5]）。q=3 の答えは 5。": "Among the remaining candidates, the minimum size is 5 (interval [1-5]). The answer for q=3 is 5.",
    "全クエリ処理完了。答えは 5。": "All queries processed. The answer is 5."
  },
  "details": {}
}
