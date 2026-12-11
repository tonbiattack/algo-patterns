import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Insert Interval lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Insert Interval",
  "summary": "Insert a new interval into a sorted, non-overlapping interval list and merge in three phases: before, overlap, and after.",
  "pattern": "Interval scan (3 phases)",
  "problem": "You are given a list of non-overlapping intervals sorted by start time, intervals, and a new interval, newInterval. Insert newInterval and merge overlapping intervals as needed, then return a sorted list of non-overlapping intervals.\n\nThe input has 2 lines: line 1 is the existing list, line 2 is the interval to insert.",
  "inputSpec": "Line 1: the existing interval list (e.g. 1-3, 6-9). Line 2: the interval to insert (e.g. 2-5).",
  "outputSpec": "Return the merged interval list after insertion as comma-separated [start,end] values. Example: [1,5],[6,9]",
  "constraints": [
    "0 <= start <= end <= 50",
    "Existing intervals are sorted and non-overlapping",
    "The number of existing intervals is 0–10 (for visualization)"
  ],
  "applicability": [
    "You want to insert just one interval into a sorted, non-overlapping interval list.",
    "You want to handle overlap checks in a single left-to-right scan.",
    "You can build the merged result as a new list."
  ],
  "counterexamples": [
    "If the existing list is not sorted, you need to sort it first (or use the Merge Intervals shape).",
    "If there are many intervals and you only need the insertion position, you can also use binary search, but merging itself is still linear."
  ],
  "insight": "Because the list is already sorted and non-overlapping, the scan splits into three phases. (1) Intervals completely before new.start go directly to the output. (2) Intervals that overlap new are merged into one by expanding start/end. (3) The rest go directly to the output. The whole thing is one scan, O(n).",
  "pitfalls": [
    "Do not confuse the overlap condition with end < new.start / start > new.end (touching at the boundary also merges).",
    "Do not forget to update the start/end of newInterval itself while merging.",
    "Make sure it also works when the existing list is empty."
  ],
  "tags": [
    "Intervals",
    "Array",
    "Sweep"
  ],
  "presets": [
    "Basic",
    "Merge multiple",
    "Insert at front"
  ],
  "cases": [
    "Basic",
    "Merge multiple",
    "Insert at front"
  ],
  "complexityNote": "n is the number of existing intervals. Because the list is sorted, one scan is enough.",
  "bruteForceName": "Add it, then merge the whole list",
  "bruteForce": "Append the new interval to the array, sort it, and redo Merge Intervals from the beginning. Correct, but the sort is extra work.",
  "steps": {
    "結果配列を用意する。新区間 [2,5] を既存の昇順・非重複リストに挿入する。": "Prepare a result array. Insert the new interval [2,5] into the existing sorted, non-overlapping list.",
    "フェーズ1: new.start より完全に前にある区間（end < new.start）をそのまま結果へ送る。": "Phase 1: send intervals that are completely before new.start (end < new.start) directly to the result.",
    "前半に入る区間はなかった（先頭から重なるか、後ろに来る）。": "There were no intervals in the front part (they either overlap from the start or come after).",
    "フェーズ2: new と重なる区間（start <= mergedEnd）を併合して1つにまとめる。": "Phase 2: merge intervals that overlap new (start <= mergedEnd) into one.",
    "I0=[1,3] が重なるので併合。merged=[1,5]。": "I0=[1,3] overlaps, so merge it. merged=[1,5].",
    "併合区間 [1,5] を結果に追加する。": "Add the merged interval [1,5] to the result.",
    "フェーズ3: 残りの区間はすべて new より後ろ。順番どおり追加する。": "Phase 3: all remaining intervals come after new. Add them in order.",
    "I1=[6,9] をそのまま追加。": "Add I1=[6,9] as is.",
    "完了。挿入後の区間リストは [1,5],[6,9]。": "Done. The interval list after insertion is [1,5],[6,9].",
    "結果配列を用意する。新区間 [4,8] を既存の昇順・非重複リストに挿入する。": "Prepare a result array. Insert the new interval [4,8] into the existing sorted, non-overlapping list.",
    "I0=[1,2] は end < new.start なので前半として追加。": "I0=[1,2] has end < new.start, so add it as part of the front.",
    "I1=[3,5] が重なるので併合。merged=[3,8]。": "I1=[3,5] overlaps, so merge it. merged=[3,8].",
    "I2=[6,7] が重なるので併合。merged=[3,8]。": "I2=[6,7] overlaps, so merge it. merged=[3,8].",
    "I3=[8,10] が重なるので併合。merged=[3,10]。": "I3=[8,10] overlaps, so merge it. merged=[3,10].",
    "併合区間 [3,10] を結果に追加する。": "Add the merged interval [3,10] to the result.",
    "I4=[12,16] をそのまま追加。": "Add I4=[12,16] as is.",
    "完了。挿入後の区間リストは [1,2],[3,10],[12,16]。": "Done. The interval list after insertion is [1,2],[3,10],[12,16].",
    "結果配列を用意する。新区間 [0,1] を既存の昇順・非重複リストに挿入する。": "Prepare a result array. Insert the new interval [0,1] into the existing sorted, non-overlapping list.",
    "重なる区間はなかった。new をそのまま挿入できる。": "There were no overlapping intervals. new can be inserted as is.",
    "併合区間 [0,1] を結果に追加する。": "Add the merged interval [0,1] to the result.",
    "I0=[2,5] をそのまま追加。": "Add I0=[2,5] as is.",
    "I1=[6,7] をそのまま追加。": "Add I1=[6,7] as is.",
    "完了。挿入後の区間リストは [0,1],[2,5],[6,7]。": "Done. The interval list after insertion is [0,1],[2,5],[6,7]."
  },
  "details": {}
}
