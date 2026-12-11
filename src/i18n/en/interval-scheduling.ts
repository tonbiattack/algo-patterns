import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the interval-scheduling lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Maximum Selection of Non-Overlapping Intervals",
  "summary": "A greedy method that selects intervals in order of earliest finish time gives the maximum number of non-overlapping intervals. There is a counterexample where ordering by start time fails.",
  "pattern": "Greedy (finish-time order)",
  "problem": "You are given multiple intervals (start-end). When selecting them so that no two overlap, find the maximum number of intervals you can select. Input example: 1-3, 2-4, 3-6, 5-7, 8-9 gives output 3.",
  "inputSpec": "Enter intervals as comma-separated \"start-end\" values. Example: 1-3, 2-4, 3-6, 5-7, 8-9",
  "outputSpec": "The maximum number of intervals that can be selected without overlapping (integer). Example: 3",
  "constraints": [
    "1 ≤ number of intervals ≤ 10^4 (the lesson examples are small)"
  ],
  "applicability": [
    "You want to select as many as possible while avoiding overlaps.",
    "Each interval has no weight (the problem is to maximize the count)."
  ],
  "counterexamples": [
    "An example where greedily choosing by start time fails: [1,10], [2,3], [4,5]. By start order you pick [1,10] and can take only 1, but the optimal answer is [2,3],[4,5] for 2. More typically: [1,3],[2,4],[3,5] — taking [1,3] by start order also lets you take [3,5], but the optimal is [1,3],[3,5] or not just [2,4] alone... However, in this problem setting \"non-overlapping\" means [1,3] and [2,4] overlap (2<=3). Correct counterexample: something like [(1,2),(2,3),(1,3)]. By start order you pick (1,2) and can also pick (2,3) (2>=2) so 2, which is more than picking only (1,3). No, (1,2),(2,3) do not overlap (2>=2) so you can take 2. Another example: [(1,100),(2,3),(4,5)] viewed in start order picks (1,100) and then can take none of the rest, so 1, but the optimal is (2,3),(4,5) for 2. This is the typical example that breaks start-time order."
  ],
  "insight": "The earlier an interval ends, the more room it leaves after it. Therefore, look through intervals in finish-time order and select any that \"starts at or after the current last finish time.\" This greedy method guarantees an optimal solution. Reason for finish-time order: finishing earlier affects what comes next the least. Write a counterexample that breaks start-time order (above).",
  "pitfalls": [
    "Confirm the definition of \"non-overlapping.\" In general, end <= next.start is often treated as non-overlapping, but this lesson judges with cur.start >= lastEnd (lastEnd is the end of the chosen interval). In the example, after [1-3] you can choose [3-6] because 3>=3, so the output becomes 3 (1-3, 3-6, 8-9).",
    "Sorting by start time is wrong. Always sort by finish time."
  ],
  "tags": [
    "Greedy",
    "Intervals",
    "Scheduling"
  ],
  "presets": [
    "Basic",
    "Many non-overlapping",
    "All overlap",
    "Example that breaks start order"
  ],
  "cases": [
    "Basic",
    "Many non-overlapping",
    "All overlap",
    "Example that breaks start order",
    "Single"
  ],
  "complexityNote": "The sort dominates. The selection is linear.",
  "bruteForceName": "Try every subset",
  "bruteForce": "Try every combination. Impossible when n is large.",
  "steps": {
    "区間を終了時刻で昇順にソートする。同じ終了時刻なら開始時刻で並べる。終了が早いものから選ぶのが貪欲法の鍵。": "Sort the intervals by finish time in ascending order. If finish times are the same, order by start time. Choosing the earliest-finishing ones first is the key to the greedy method.",
    "I0=[1, 3] を確認する。lastEnd=なし。": "Check I0=[1, 3]. lastEnd=none.",
    "cur.start=1 ≥ lastEnd=なし なので重ならない。選択に追加し lastEnd=3 にする。": "cur.start=1 ≥ lastEnd=none, so it does not overlap. Add it to the selection and set lastEnd=3.",
    "I1=[2, 4] を確認する。lastEnd=3。": "Check I1=[2, 4]. lastEnd=3.",
    "cur.start=2 < lastEnd=3 なので重なる。選択しない。": "cur.start=2 < lastEnd=3, so it overlaps. Do not select it.",
    "I2=[3, 6] を確認する。lastEnd=3。": "Check I2=[3, 6]. lastEnd=3.",
    "cur.start=3 ≥ lastEnd=3 なので重ならない。選択に追加し lastEnd=6 にする。": "cur.start=3 ≥ lastEnd=3, so it does not overlap. Add it to the selection and set lastEnd=6.",
    "I3=[5, 7] を確認する。lastEnd=6。": "Check I3=[5, 7]. lastEnd=6.",
    "cur.start=5 < lastEnd=6 なので重なる。選択しない。": "cur.start=5 < lastEnd=6, so it overlaps. Do not select it.",
    "I4=[8, 9] を確認する。lastEnd=6。": "Check I4=[8, 9]. lastEnd=6.",
    "cur.start=8 ≥ lastEnd=6 なので重ならない。選択に追加し lastEnd=9 にする。": "cur.start=8 ≥ lastEnd=6, so it does not overlap. Add it to the selection and set lastEnd=9.",
    "終了。重ならない区間の最大選択数は 3。": "Done. The maximum number of non-overlapping intervals selected is 3.",
    "I0=[1, 2] を確認する。lastEnd=なし。": "Check I0=[1, 2]. lastEnd=none.",
    "cur.start=1 ≥ lastEnd=なし なので重ならない。選択に追加し lastEnd=2 にする。": "cur.start=1 ≥ lastEnd=none, so it does not overlap. Add it to the selection and set lastEnd=2.",
    "I1=[3, 4] を確認する。lastEnd=2。": "Check I1=[3, 4]. lastEnd=2.",
    "cur.start=3 ≥ lastEnd=2 なので重ならない。選択に追加し lastEnd=4 にする。": "cur.start=3 ≥ lastEnd=2, so it does not overlap. Add it to the selection and set lastEnd=4.",
    "I2=[5, 6] を確認する。lastEnd=4。": "Check I2=[5, 6]. lastEnd=4.",
    "cur.start=5 ≥ lastEnd=4 なので重ならない。選択に追加し lastEnd=6 にする。": "cur.start=5 ≥ lastEnd=4, so it does not overlap. Add it to the selection and set lastEnd=6.",
    "I0=[2, 4] を確認する。lastEnd=なし。": "Check I0=[2, 4]. lastEnd=none.",
    "cur.start=2 ≥ lastEnd=なし なので重ならない。選択に追加し lastEnd=4 にする。": "cur.start=2 ≥ lastEnd=none, so it does not overlap. Add it to the selection and set lastEnd=4.",
    "I1=[1, 5] を確認する。lastEnd=4。": "Check I1=[1, 5]. lastEnd=4.",
    "cur.start=1 < lastEnd=4 なので重なる。選択しない。": "cur.start=1 < lastEnd=4, so it overlaps. Do not select it.",
    "I2=[3, 6] を確認する。lastEnd=4。": "Check I2=[3, 6]. lastEnd=4.",
    "cur.start=3 < lastEnd=4 なので重なる。選択しない。": "cur.start=3 < lastEnd=4, so it overlaps. Do not select it.",
    "終了。重ならない区間の最大選択数は 1。": "Done. The maximum number of non-overlapping intervals selected is 1.",
    "I0=[2, 3] を確認する。lastEnd=なし。": "Check I0=[2, 3]. lastEnd=none.",
    "cur.start=2 ≥ lastEnd=なし なので重ならない。選択に追加し lastEnd=3 にする。": "cur.start=2 ≥ lastEnd=none, so it does not overlap. Add it to the selection and set lastEnd=3.",
    "I1=[4, 5] を確認する。lastEnd=3。": "Check I1=[4, 5]. lastEnd=3.",
    "cur.start=4 ≥ lastEnd=3 なので重ならない。選択に追加し lastEnd=5 にする。": "cur.start=4 ≥ lastEnd=3, so it does not overlap. Add it to the selection and set lastEnd=5.",
    "I2=[1, 100] を確認する。lastEnd=5。": "Check I2=[1, 100]. lastEnd=5.",
    "cur.start=1 < lastEnd=5 なので重なる。選択しない。": "cur.start=1 < lastEnd=5, so it overlaps. Do not select it.",
    "終了。重ならない区間の最大選択数は 2。": "Done. The maximum number of non-overlapping intervals selected is 2.",
    "I0=[1, 5] を確認する。lastEnd=なし。": "Check I0=[1, 5]. lastEnd=none.",
    "cur.start=1 ≥ lastEnd=なし なので重ならない。選択に追加し lastEnd=5 にする。": "cur.start=1 ≥ lastEnd=none, so it does not overlap. Add it to the selection and set lastEnd=5."
  },
  "details": {}
}
