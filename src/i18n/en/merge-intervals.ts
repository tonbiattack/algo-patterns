import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Merge Intervals lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Merge Intervals",
  "summary": "Sort the intervals by start time; if one overlaps the previous, merge them, and if not, add it as a new interval.",
  "pattern": "Sort + Sweep",
  "problem": "You are given multiple intervals. Merge any intervals that overlap.\n\nThe input is written like \"1-3, 2-6, 8-10, 15-18\". The output is \"1-6, 8-10, 15-18\".",
  "inputSpec": "Enter intervals as comma-separated \"start-end\" pairs. Example: 1-3, 2-6, 8-10, 15-18",
  "outputSpec": "Return the merged intervals as comma-separated \"start-end\" pairs. Example: 1-6, 8-10, 15-18",
  "constraints": [
    "1 ≤ number of intervals ≤ 10^4 (the lesson examples are small)"
  ],
  "applicability": [
    "You want to combine overlapping ranges into one.",
    "Sorting by start time makes the before/after relationship simple."
  ],
  "counterexamples": [
    "Sorting only by end time can miss intervals with a smaller start.",
    "Point intervals (start == end) can also be handled."
  ],
  "insight": "If you sort by start time, the overlap check becomes just \"cur.start ≤ last.end\". If they overlap, update last.end to max(last.end, cur.end); if not, add a new interval. The intervals layer visualizes this.",
  "pitfalls": [
    "If you forget to sort, you cannot merge correctly.",
    "The overlap condition uses \"≤\" (whether touching intervals are merged depends on the problem, but this lesson treats them as overlapping and merges them)."
  ],
  "tags": [
    "Sort",
    "Intervals",
    "Sweep"
  ],
  "presets": [
    "Basic",
    "All overlap",
    "No overlap",
    "Touching"
  ],
  "cases": [
    "Basic",
    "All overlap",
    "No overlap",
    "Touching",
    "Single"
  ],
  "complexityNote": "The sort dominates.",
  "bruteForceName": "Compare all pairs",
  "bruteForce": "Look at every pair of intervals and merge any that overlap. Inefficient.",
  "steps": {
    "区間を開始時刻で昇順にソートする。開始時刻が同じなら終了時刻で並べる。": "Sort the intervals in ascending order by start time. If start times are equal, order by end time.",
    "最初の区間 [1, 3] を結果に追加する。": "Add the first interval [1, 3] to the result.",
    "cur=[2, 6] と最後の併合区間 [1, 3] を比較する。": "Compare cur=[2, 6] with the last merged interval [1, 3].",
    "cur.start=2 ≤ last.end=6 なので重なる。last.end を 6 に更新する。": "cur.start=2 ≤ last.end=6, so they overlap. Update last.end to 6.",
    "cur=[8, 10] と最後の併合区間 [1, 6] を比較する。": "Compare cur=[8, 10] with the last merged interval [1, 6].",
    "cur.start=8 > last.end=6 なので重ならない。新しい区間として追加する。": "cur.start=8 > last.end=6, so they do not overlap. Add it as a new interval.",
    "cur=[15, 18] と最後の併合区間 [8, 10] を比較する。": "Compare cur=[15, 18] with the last merged interval [8, 10].",
    "cur.start=15 > last.end=10 なので重ならない。新しい区間として追加する。": "cur.start=15 > last.end=10, so they do not overlap. Add it as a new interval.",
    "すべての区間を処理した。併合結果は 1-6, 8-10, 15-18。": "All intervals have been processed. The merged result is 1-6, 8-10, 15-18.",
    "最初の区間 [1, 4] を結果に追加する。": "Add the first interval [1, 4] to the result.",
    "cur=[2, 5] と最後の併合区間 [1, 4] を比較する。": "Compare cur=[2, 5] with the last merged interval [1, 4].",
    "cur.start=2 ≤ last.end=5 なので重なる。last.end を 5 に更新する。": "cur.start=2 ≤ last.end=5, so they overlap. Update last.end to 5.",
    "cur=[3, 6] と最後の併合区間 [1, 5] を比較する。": "Compare cur=[3, 6] with the last merged interval [1, 5].",
    "cur.start=3 ≤ last.end=6 なので重なる。last.end を 6 に更新する。": "cur.start=3 ≤ last.end=6, so they overlap. Update last.end to 6.",
    "cur=[7, 8] と最後の併合区間 [1, 6] を比較する。": "Compare cur=[7, 8] with the last merged interval [1, 6].",
    "cur.start=7 > last.end=6 なので重ならない。新しい区間として追加する。": "cur.start=7 > last.end=6, so they do not overlap. Add it as a new interval.",
    "すべての区間を処理した。併合結果は 1-6, 7-8。": "All intervals have been processed. The merged result is 1-6, 7-8.",
    "最初の区間 [1, 2] を結果に追加する。": "Add the first interval [1, 2] to the result.",
    "cur=[3, 4] と最後の併合区間 [1, 2] を比較する。": "Compare cur=[3, 4] with the last merged interval [1, 2].",
    "cur.start=3 > last.end=2 なので重ならない。新しい区間として追加する。": "cur.start=3 > last.end=2, so they do not overlap. Add it as a new interval.",
    "cur=[5, 6] と最後の併合区間 [3, 4] を比較する。": "Compare cur=[5, 6] with the last merged interval [3, 4].",
    "cur.start=5 > last.end=4 なので重ならない。新しい区間として追加する。": "cur.start=5 > last.end=4, so they do not overlap. Add it as a new interval.",
    "すべての区間を処理した。併合結果は 1-2, 3-4, 5-6。": "All intervals have been processed. The merged result is 1-2, 3-4, 5-6.",
    "cur=[2, 3] と最後の併合区間 [1, 2] を比較する。": "Compare cur=[2, 3] with the last merged interval [1, 2].",
    "cur.start=2 ≤ last.end=3 なので重なる。last.end を 3 に更新する。": "cur.start=2 ≤ last.end=3, so they overlap. Update last.end to 3.",
    "cur=[4, 5] と最後の併合区間 [1, 3] を比較する。": "Compare cur=[4, 5] with the last merged interval [1, 3].",
    "cur.start=4 > last.end=3 なので重ならない。新しい区間として追加する。": "cur.start=4 > last.end=3, so they do not overlap. Add it as a new interval.",
    "すべての区間を処理した。併合結果は 1-3, 4-5。": "All intervals have been processed. The merged result is 1-3, 4-5.",
    "最初の区間 [1, 5] を結果に追加する。": "Add the first interval [1, 5] to the result.",
    "すべての区間を処理した。併合結果は 1-5。": "All intervals have been processed. The merged result is 1-5."
  },
  "details": {}
}
