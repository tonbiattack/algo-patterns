import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Sweep Line lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find Maximum Overlap with a Sweep Line",
  "summary": "Turn starts and ends into events, scan in coordinate order, and find the maximum number of intervals overlapping at the same time.",
  "pattern": "Sweep line — event scan",
  "problem": "There are multiple meeting-room reservations. You want to know how many reservations overlap at the same time at most.\n\nYou are given a list of intervals. Each interval [s, e) uses time from s up to but not including e (it ends exactly at e, and if the next one starts at the same time they do not overlap). Return the maximum number of intervals overlapping at the same time.",
  "inputSpec": "Enter intervals as comma-separated \"start-end\" values. Example: 1-4, 2-5, 7-8",
  "outputSpec": "Return the maximum number of overlapping intervals as an integer.",
  "constraints": [
    "1 ≤ number of intervals ≤ 12",
    "0 ≤ start < end ≤ 30",
    "Intervals are [start, end) (the end point is not included)"
  ],
  "applicability": [
    "You want to know the \"maximum count\" of overlaps or the \"peak time\".",
    "It is enough to look only at boundaries rather than comparing all intervals pairwise.",
    "The problem can be decomposed into start/end events."
  ],
  "counterexamples": [
    "If you want to merge overlapping intervals themselves into a list, the merge-intervals shape is a better fit.",
    "If the definition includes the end point [s, e], the event order at the same coordinate changes (whether starts come first).",
    "If interval updates arrive dynamically in large numbers, you need something like a segment tree."
  ],
  "insight": "You do not need to look at the entire inside of each interval; the overlap count changes only at boundaries. If you add +1 at starts and -1 at ends and accumulate in coordinate order, you know the number of simultaneous uses at each point. At the same coordinate, processing ends first means \"just touching\" does not count as overlap for [s,e).",
  "pitfalls": [
    "If you process starts first at the same coordinate, touching intervals are miscounted as overlapping (for the [s,e) definition).",
    "If you forget to sort events, the active value becomes meaningless.",
    "Reversing the sign of delta breaks the overlap count."
  ],
  "tags": [
    "Sweep Line",
    "Intervals",
    "Events"
  ],
  "presets": [
    "Basic",
    "All overlap",
    "Touching only"
  ],
  "cases": [
    "Basic",
    "All overlap",
    "Touching only",
    "No overlap"
  ],
  "complexityNote": "Sorting 2n events dominates. The scan itself is O(n).",
  "bruteForceName": "Count all intervals at each time point",
  "bruteForce": "Checking every coordinate in range R and testing all intervals each time wastes work when the range is wide.",
  "steps": {
    "各区間を「開始 +1」「終了 -1」のイベントに分解し、座標順（同点なら終了を先）に並べる。": "Decompose each interval into \"start +1\" and \"end -1\" events, and sort them by coordinate (ends first at the same coordinate).",
    "x=1 のイベント +1（開始） を適用する。active = 1。": "Apply the event at x=1, +1 (start). active = 1.",
    "active が最大を更新した。best = 1（x=1）。": "active updated the maximum. best = 1 (x=1).",
    "x=2 のイベント +1（開始） を適用する。active = 2。": "Apply the event at x=2, +1 (start). active = 2.",
    "active が最大を更新した。best = 2（x=2）。": "active updated the maximum. best = 2 (x=2).",
    "x=4 のイベント -1（終了） を適用する。active = 1。": "Apply the event at x=4, -1 (end). active = 1.",
    "x=5 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=5, -1 (end). active = 0.",
    "x=7 のイベント +1（開始） を適用する。active = 1。": "Apply the event at x=7, +1 (start). active = 1.",
    "x=8 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=8, -1 (end). active = 0.",
    "全イベントを処理した。重なりの最大数は 2。": "All events have been processed. The maximum overlap is 2.",
    "x=3 のイベント +1（開始） を適用する。active = 3。": "Apply the event at x=3, +1 (start). active = 3.",
    "active が最大を更新した。best = 3（x=3）。": "active updated the maximum. best = 3 (x=3).",
    "x=5 のイベント -1（終了） を適用する。active = 2。": "Apply the event at x=5, -1 (end). active = 2.",
    "x=6 のイベント -1（終了） を適用する。active = 1。": "Apply the event at x=6, -1 (end). active = 1.",
    "x=7 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=7, -1 (end). active = 0.",
    "全イベントを処理した。重なりの最大数は 3。": "All events have been processed. The maximum overlap is 3.",
    "x=2 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=2, -1 (end). active = 0.",
    "x=2 のイベント +1（開始） を適用する。active = 1。": "Apply the event at x=2, +1 (start). active = 1.",
    "x=3 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=3, -1 (end). active = 0.",
    "x=3 のイベント +1（開始） を適用する。active = 1。": "Apply the event at x=3, +1 (start). active = 1.",
    "x=4 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=4, -1 (end). active = 0.",
    "全イベントを処理した。重なりの最大数は 1。": "All events have been processed. The maximum overlap is 1.",
    "x=5 のイベント +1（開始） を適用する。active = 1。": "Apply the event at x=5, +1 (start). active = 1.",
    "x=6 のイベント -1（終了） を適用する。active = 0。": "Apply the event at x=6, -1 (end). active = 0."
  },
  "details": {}
}
