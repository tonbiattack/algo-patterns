import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the sliding-window-max lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Sliding Window Maximum",
  "summary": "As you slide the window one step at a time, keep indices in a deque in descending order of value so each window's maximum can be read from the front in O(1).",
  "pattern": "Monotonic deque",
  "problem": "You are given a list of numbers and a window width `k`. As a window of width k moves from left to right over the list, return the maximum value inside the window at each position in order.",
  "inputSpec": "\"array | window width\" (example: 1, 3, -1, -3, 5 | 3).",
  "outputSpec": "Return each window's maximum in the form `[3, 3, 5]`.",
  "constraints": [
    "Array length is 1 to 9",
    "Values are -20 to 20",
    "1 ≤ k ≤ array length"
  ],
  "applicability": [
    "You are asked for the maximum/minimum while sliding a window.",
    "The window width is fixed.",
    "Scanning each window again would become O(nk)."
  ],
  "counterexamples": [
    "The window width changes each time -> a different data structure (such as a multiset).",
    "Only the sum inside the window -> prefix sums.",
    "The maximum is needed only once -> scanning that range is enough."
  ],
  "insight": "Keep only indices in the deque that can still become the maximum, in descending order of value. A tail smaller than the new value can never win from now on, so it can be discarded. If the front falls outside the window, drop it.",
  "pitfalls": [
    "Using `i - k` instead of `i - k + 1` as the condition for dropping old indices.",
    "Leaving duplicate indices because you did not decide whether to keep or discard equal values.",
    "Reading the tail of the deque as the maximum instead of the front."
  ],
  "tags": [
    "Sliding Window",
    "Deque",
    "Monotonic Queue",
    "Array"
  ],
  "presets": [
    "Basic",
    "1 element",
    "Width 2",
    "Non-monotonic"
  ],
  "cases": [
    "Basic",
    "1 element",
    "Width 2",
    "Non-monotonic"
  ],
  "complexityNote": "Each index enters the deque once and leaves at most once.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "空の deque と結果配列を用意する。窓の幅は 3。": "Prepare an empty deque and a result array. The window width is 3.",
    "i = 0。窓の左端 -2 より古い添字を先頭から落とす。": "i = 0. Drop indices older than the window's left edge -2 from the front.",
    "先頭の値より大きい値が来たら、小さいものはもう最大になり得ないので後ろから捨てる。": "When a value larger than the front arrives, discard smaller ones from the back because they can no longer become the maximum.",
    "添字 0 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 0 to the back of the deque. The deque is ordered by descending value.",
    "i = 1。窓の左端 -1 より古い添字を先頭から落とす。": "i = 1. Drop indices older than the window's left edge -1 from the front.",
    "添字 1 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 1 to the back of the deque. The deque is ordered by descending value.",
    "i = 2。窓の左端 0 より古い添字を先頭から落とす。": "i = 2. Drop indices older than the window's left edge 0 from the front.",
    "添字 2 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 2 to the back of the deque. The deque is ordered by descending value.",
    "窓が埋まった。先頭の値 3 がこの窓の最大値。": "The window is full. The front value 3 is the maximum of this window.",
    "i = 3。窓の左端 1 より古い添字を先頭から落とす。": "i = 3. Drop indices older than the window's left edge 1 from the front.",
    "添字 3 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 3 to the back of the deque. The deque is ordered by descending value.",
    "i = 4。窓の左端 2 より古い添字を先頭から落とす。": "i = 4. Drop indices older than the window's left edge 2 from the front.",
    "添字 4 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 4 to the back of the deque. The deque is ordered by descending value.",
    "窓が埋まった。先頭の値 5 がこの窓の最大値。": "The window is full. The front value 5 is the maximum of this window.",
    "i = 5。窓の左端 3 より古い添字を先頭から落とす。": "i = 5. Drop indices older than the window's left edge 3 from the front.",
    "添字 5 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 5 to the back of the deque. The deque is ordered by descending value.",
    "i = 6。窓の左端 4 より古い添字を先頭から落とす。": "i = 6. Drop indices older than the window's left edge 4 from the front.",
    "添字 6 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 6 to the back of the deque. The deque is ordered by descending value.",
    "窓が埋まった。先頭の値 6 がこの窓の最大値。": "The window is full. The front value 6 is the maximum of this window.",
    "i = 7。窓の左端 5 より古い添字を先頭から落とす。": "i = 7. Drop indices older than the window's left edge 5 from the front.",
    "添字 7 を deque の末尾に足す。deque は値の大きい順に並ぶ。": "Add index 7 to the back of the deque. The deque is ordered by descending value.",
    "窓が埋まった。先頭の値 7 がこの窓の最大値。": "The window is full. The front value 7 is the maximum of this window.",
    "各窓の最大値は [3, 3, 5, 5, 6, 7]。": "The maximum values for each window are [3, 3, 5, 5, 6, 7].",
    "空の deque と結果配列を用意する。窓の幅は 1。": "Prepare an empty deque and a result array. The window width is 1.",
    "i = 0。窓の左端 0 より古い添字を先頭から落とす。": "i = 0. Drop indices older than the window's left edge 0 from the front.",
    "窓が埋まった。先頭の値 1 がこの窓の最大値。": "The window is full. The front value 1 is the maximum of this window.",
    "各窓の最大値は [1]。": "The maximum values for each window are [1].",
    "空の deque と結果配列を用意する。窓の幅は 2。": "Prepare an empty deque and a result array. The window width is 2.",
    "i = 0。窓の左端 -1 より古い添字を先頭から落とす。": "i = 0. Drop indices older than the window's left edge -1 from the front.",
    "i = 1。窓の左端 0 より古い添字を先頭から落とす。": "i = 1. Drop indices older than the window's left edge 0 from the front.",
    "窓が埋まった。先頭の値 4 がこの窓の最大値。": "The window is full. The front value 4 is the maximum of this window.",
    "各窓の最大値は [4]。": "The maximum values for each window are [4].",
    "窓が埋まった。先頭の値 2 がこの窓の最大値。": "The window is full. The front value 2 is the maximum of this window.",
    "i = 2。窓の左端 1 より古い添字を先頭から落とす。": "i = 2. Drop indices older than the window's left edge 1 from the front.",
    "i = 3。窓の左端 2 より古い添字を先頭から落とす。": "i = 3. Drop indices older than the window's left edge 2 from the front.",
    "i = 4。窓の左端 3 より古い添字を先頭から落とす。": "i = 4. Drop indices older than the window's left edge 3 from the front.",
    "各窓の最大値は [2, 5, 5, 3]。": "The maximum values for each window are [2, 5, 5, 3]."
  },
  "details": {}
}
