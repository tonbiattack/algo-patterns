import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Meeting Rooms lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Meeting Rooms",
  "summary": "Sort meetings by start time and check whether adjacent meetings overlap to determine if one person can attend them all.",
  "pattern": "Sort + adjacent comparison",
  "problem": "You are given a list of meeting time intervals. Return true if one person can attend all meetings, or false if any overlap.\n\nThe input is a list of intervals (e.g. 0-30, 5-10, 15-20).",
  "inputSpec": "Enter intervals as comma-separated \"start-end\" values (e.g. 0-30, 5-10, 15-20).",
  "outputSpec": "Return 'true' if all can be attended, or 'false' if there is any overlap.",
  "constraints": [
    "1 <= intervals.length <= 10 (for visualization)",
    "0 <= start < end <= 100"
  ],
  "applicability": [
    "A decision problem where even a single overlap means it is impossible.",
    "When comparing only adjacent pairs after sorting is enough."
  ],
  "counterexamples": [
    "If you need the number of meeting rooms required, you need Meeting Rooms II (a min-heap, etc.).",
    "Comparing only adjacent pairs without sorting misses overlaps far apart."
  ],
  "insight": "After sorting by start time, the only meeting that can overlap a given meeting is the one immediately before it (any earlier meeting ends even earlier). So if prev.end > cur.start there is a conflict; otherwise just move on. That is enough to decide.",
  "pitfalls": [
    "Forgetting to sort misses overlaps at distant positions.",
    "Handle the boundary correctly. end == start is not an overlap but contiguous (attendance is possible)."
  ],
  "tags": [
    "Intervals",
    "Sorting",
    "Array"
  ],
  "presets": [
    "Overlap exists",
    "Can attend all",
    "Touching at boundary"
  ],
  "cases": [
    "Overlap exists",
    "Can attend all",
    "Touching at boundary"
  ],
  "complexityNote": "Sorting dominates. The comparisons themselves are linear.",
  "bruteForceName": "Compare all pairs",
  "bruteForce": "Check every pair of meetings for overlap. Fine for small inputs, but wasteful.",
  "steps": {
    "会議リストを受け取る。1人で全て出席できるか（重なりがないか）を判定する。": "Receive the meeting list. Determine whether one person can attend them all (whether there are no overlaps).",
    "開始時刻でソートする。隣り合う会議だけ比べれば重なりが分かる。": "Sort by start time. Comparing only adjacent meetings is enough to detect overlaps.",
    "先頭から順に、前の会議と次の会議のペアを確認していく。": "Check pairs of the previous and next meetings in order from the front.",
    "M0=[0,30] の終了時刻 prevEnd=30 を確認する。": "Check the end time prevEnd=30 of M0=[0,30].",
    "M1=[5,10] の開始時刻 curStart=5 を確認する。": "Check the start time curStart=5 of M1=[5,10].",
    "curStart(5) < prevEnd(30) か判定する。重なりはあり。": "Check whether curStart(5) < prevEnd(30). There is an overlap.",
    "重なっているので false を返す。1人では全て出席できない。": "They overlap, so return false. One person cannot attend them all.",
    "結果は false。重なりが1つでもあれば全員出席は不可能。": "The result is false. Even one overlap makes attending all impossible.",
    "M0=[2,4] の終了時刻 prevEnd=4 を確認する。": "Check the end time prevEnd=4 of M0=[2,4].",
    "M1=[7,10] の開始時刻 curStart=7 を確認する。": "Check the start time curStart=7 of M1=[7,10].",
    "curStart(7) < prevEnd(4) か判定する。重なりはなし。": "Check whether curStart(7) < prevEnd(4). There is no overlap.",
    "重なりがないので次のペアへ進む。": "No overlap, so move to the next pair.",
    "最後まで重なりがなかった。1人で全ての会議に出席できる。": "There was no overlap to the end. One person can attend all meetings.",
    "M0=[0,5] の終了時刻 prevEnd=5 を確認する。": "Check the end time prevEnd=5 of M0=[0,5].",
    "curStart(5) < prevEnd(5) か判定する。重なりはなし。": "Check whether curStart(5) < prevEnd(5). There is no overlap.",
    "M1=[5,10] の終了時刻 prevEnd=10 を確認する。": "Check the end time prevEnd=10 of M1=[5,10].",
    "M2=[10,15] の開始時刻 curStart=10 を確認する。": "Check the start time curStart=10 of M2=[10,15].",
    "curStart(10) < prevEnd(10) か判定する。重なりはなし。": "Check whether curStart(10) < prevEnd(10). There is no overlap."
  },
  "details": {}
}
