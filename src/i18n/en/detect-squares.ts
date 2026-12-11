import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Detect Squares lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Detect Squares",
  "summary": "Add points and count how many axis-aligned squares can be formed with a query point. Scan diagonal candidates and multiply the counts of the remaining two points.",
  "pattern": "Find diagonals with a point-count map",
  "problem": "Implement add(x,y), which adds a point on the 2D plane, and count(x,y), which returns the number of axis-aligned squares that include point (x,y) as one vertex. The square's sides must be parallel to the axes and its area must be positive. The same coordinate may be added multiple times.",
  "inputSpec": "Enter operations one per line. Example:\nadd 3 10\nadd 11 2\nadd 3 2\ncount 11 10\nadd 11 2\ncount 11 10",
  "outputSpec": "Return the result of each count operation in order, separated by spaces.",
  "constraints": [
    "0 <= x, y <= 1000",
    "The total number of add and count calls is at most 5000 (visualized input is at most 20 lines)",
    "Include at least one count operation"
  ],
  "applicability": [
    "When fixing a query point, choosing a diagonal point uniquely determines the square.",
    "When you want to store duplicate points as counts and compute combinations by multiplication."
  ],
  "counterexamples": [
    "If you also need to count non-axis-aligned (rotated) squares, the condition changes.",
    "If there are very many points and scanning diagonals is too heavy, you need another approach such as indexing by coordinate."
  ],
  "insight": "For a query point (x,y) and a diagonal candidate (px,py) to form a square, the conditions are x!=px, y!=py, and |px-x| == |py-y|. Then the remaining two points are fixed to (x,py) and (px,y), so the answer is the sum of the products of those two points' counts over all candidates.",
  "pitfalls": [
    "Exclude points with the same x or same y, because they cannot be a diagonal and would make area 0.",
    "If you do not check |px-x| == |py-y| (equal side lengths), you will count rectangles.",
    "When the same coordinate appears multiple times, multiply the counts (do not treat them as 1)."
  ],
  "tags": [
    "hash-map",
    "geometry",
    "design"
  ],
  "presets": [
    "Basic",
    "Duplicate points"
  ],
  "cases": [
    "Basic",
    "Duplicate points",
    "No square"
  ],
  "complexityNote": "p is the number of points added so far. count scans the existing points once.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "点の個数マップ cnt と点リスト points を空で初期化する。": "Initialize the point-count map cnt and the point list points as empty.",
    "add(3, 10): 点を追加する。cnt[3,10] = 1。": "add(3, 10): add the point. cnt[3,10] = 1.",
    "add(11, 2): 点を追加する。cnt[11,2] = 1。": "add(11, 2): add the point. cnt[11,2] = 1.",
    "add(3, 2): 点を追加する。cnt[3,2] = 1。": "add(3, 2): add the point. cnt[3,2] = 1.",
    "count(11, 10): 軸平行な正方形の個数は 1。": "count(11, 10): the number of axis-aligned squares is 1.",
    "count(3, 2): 軸平行な正方形の個数は 0。": "count(3, 2): the number of axis-aligned squares is 0.",
    "add(11, 2): 点を追加する。cnt[11,2] = 2。": "add(11, 2): add the point. cnt[11,2] = 2.",
    "count(11, 10): 軸平行な正方形の個数は 2。": "count(11, 10): the number of axis-aligned squares is 2.",
    "全操作が完了。count の結果は \"1 0 2\"。": "All operations are complete. The count results are \"1 0 2\".",
    "add(1, 1): 点を追加する。cnt[1,1] = 1。": "add(1, 1): add the point. cnt[1,1] = 1.",
    "add(2, 2): 点を追加する。cnt[2,2] = 1。": "add(2, 2): add the point. cnt[2,2] = 1.",
    "add(1, 2): 点を追加する。cnt[1,2] = 1。": "add(1, 2): add the point. cnt[1,2] = 1.",
    "add(2, 2): 点を追加する。cnt[2,2] = 2。": "add(2, 2): add the point. cnt[2,2] = 2.",
    "add(1, 2): 点を追加する。cnt[1,2] = 2。": "add(1, 2): add the point. cnt[1,2] = 2.",
    "count(2, 1): 軸平行な正方形の個数は 4。": "count(2, 1): the number of axis-aligned squares is 4.",
    "全操作が完了。count の結果は \"4\"。": "All operations are complete. The count result is \"4\".",
    "add(2, 3): 点を追加する。cnt[2,3] = 1。": "add(2, 3): add the point. cnt[2,3] = 1.",
    "count(5, 5): 軸平行な正方形の個数は 0。": "count(5, 5): the number of axis-aligned squares is 0.",
    "全操作が完了。count の結果は \"0\"。": "All operations are complete. The count result is \"0\"."
  },
  "details": {
    "例: 対角 (3,2) が有効。(11,2) の個数 1 × (3,10) の個数 1 を加算。": "Example: diagonal (3,2) is valid. Add the count of (11,2), 1 × the count of (3,10), 1.",
    "対角候補を走査し、|px-x| == |py-y| を満たす点から (x,py),(px,y) の個数を掛ける。": "Scan diagonal candidates and, for points satisfying |px-x| == |py-y|, multiply the counts of (x,py) and (px,y).",
    "例: 対角 (3,2) が有効。(11,2) の個数 2 × (3,10) の個数 1 を加算。": "Example: diagonal (3,2) is valid. Add the count of (11,2), 2 × the count of (3,10), 1.",
    "例: 対角 (1,2) が有効。(2,2) の個数 2 × (1,1) の個数 1 を加算。": "Example: diagonal (1,2) is valid. Add the count of (2,2), 2 × the count of (1,1), 1."
  }
}
