import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Interval Cover lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Interval Cover (Minimum Count)",
  "summary": "To cover a target interval, greedily pick the candidate that starts at or before the current reach and extends farthest to the right.",
  "pattern": "Greedy — Interval Cover",
  "problem": "You want to light a corridor of length L with several lights. Each light covers the range [s, e]. Find the minimum number of lights needed to cover the entire corridor [0, L]. If it cannot be covered, return -1.\n\nThe input is \"target interval | list of candidate intervals\". Example: 0-10 | 0-3, 2-7, 6-10",
  "inputSpec": "Format: \"target interval | list of candidate intervals\". Candidates are comma-separated start-end. Example: 0-10 | 0-3, 2-7, 6-10",
  "outputSpec": "The minimum number of lights to cover the target. -1 if it cannot be covered.",
  "constraints": [
    "0 ≤ start < end ≤ 30",
    "0 to 12 candidates",
    "Candidate endpoints are between 0 and 30"
  ],
  "applicability": [
    "You want to cover an interval [L, R] with the union of other intervals.",
    "Candidates are fixed and you want to minimize how many you pick (the count).",
    "The greedy choice of picking the candidate that reaches farthest among those reachable from the current point works."
  ],
  "counterexamples": [
    "If candidates have costs and you want minimum-cost cover, simple greedy is not enough and DP may be required.",
    "If the target is a set of discrete points, it becomes \"set cover\", which is generally hard.",
    "The opposite goal of packing intervals without overlap (scheduling) is a different problem."
  ],
  "insight": "In a state where everything up to covered is covered, only candidates starting at or before covered can connect without a gap. Among them, not choosing the one that extends farthest right gives no benefit, because it does not shrink the remaining interval. Repeating this yields the minimum count.",
  "pitfalls": [
    "Choosing the \"earliest start\" can grab a short interval and fail. Choose by how far it extends (end).",
    "A candidate with a gap beyond covered cannot be used. Respect the condition start <= covered.",
    "When no candidate can extend covered, return -1 instead of looping forever."
  ],
  "tags": [
    "Interval",
    "Greedy",
    "Sweep"
  ],
  "presets": [
    "Basic",
    "Cannot cover",
    "One is enough"
  ],
  "cases": [
    "Basic",
    "Cannot cover",
    "One is enough",
    "Exact join"
  ],
  "complexityNote": "After sorting, each candidate is looked at at most once.",
  "bruteForceName": "Try every subset of candidates",
  "bruteForce": "Try every selection and find the minimum count that covers the target. It blows up as the number of candidates grows.",
  "steps": {
    "候補区間を開始位置でソートする。開始が同じなら長く伸びる方を先に置く。": "Sort candidate intervals by start position. If starts are equal, put the one that extends farther first.",
    "今 covered=0。covered 以下から始まる候補のうち、最も右まで伸びるものを探す。": "Now covered=0. Among candidates starting at or before covered, find the one that extends farthest to the right.",
    "候補 C0=[0,3] は covered=0 以下から始まる。end=3 を確認。": "Candidate C0=[0,3] starts at or before covered=0. Check end=3.",
    "より右に伸びるので best を [0,3] に更新。bestEnd=3。": "It extends farther right, so update best to [0,3]. bestEnd=3.",
    "best=[0,3] を採用。covered を 3 に進める（1 本目）。": "Adopt best=[0,3]. Advance covered to 3 (1st light).",
    "今 covered=3。covered 以下から始まる候補のうち、最も右まで伸びるものを探す。": "Now covered=3. Among candidates starting at or before covered, find the one that extends farthest to the right.",
    "候補 C1=[2,7] は covered=3 以下から始まる。end=7 を確認。": "Candidate C1=[2,7] starts at or before covered=3. Check end=7.",
    "より右に伸びるので best を [2,7] に更新。bestEnd=7。": "It extends farther right, so update best to [2,7]. bestEnd=7.",
    "best=[2,7] を採用。covered を 7 に進める（2 本目）。": "Adopt best=[2,7]. Advance covered to 7 (2nd light).",
    "今 covered=7。covered 以下から始まる候補のうち、最も右まで伸びるものを探す。": "Now covered=7. Among candidates starting at or before covered, find the one that extends farthest to the right.",
    "候補 C2=[6,10] は covered=7 以下から始まる。end=10 を確認。": "Candidate C2=[6,10] starts at or before covered=7. Check end=10.",
    "より右に伸びるので best を [6,10] に更新。bestEnd=10。": "It extends farther right, so update best to [6,10]. bestEnd=10.",
    "候補 C3=[7,11] は covered=7 以下から始まる。end=11 を確認。": "Candidate C3=[7,11] starts at or before covered=7. Check end=11.",
    "より右に伸びるので best を [7,11] に更新。bestEnd=11。": "It extends farther right, so update best to [7,11]. bestEnd=11.",
    "best=[7,11] を採用。covered を 11 に進める（3 本目）。": "Adopt best=[7,11]. Advance covered to 11 (3rd light).",
    "covered が目標終点 10 に到達した。必要な本数は 3。": "covered has reached target end 10. The required count is 3.",
    "covered=3 から先を伸ばせる候補がない。目標を覆えないので -1。": "No candidate can extend beyond covered=3. The target cannot be covered, so -1.",
    "候補 C0=[0,5] は covered=0 以下から始まる。end=5 を確認。": "Candidate C0=[0,5] starts at or before covered=0. Check end=5.",
    "より右に伸びるので best を [0,5] に更新。bestEnd=5。": "It extends farther right, so update best to [0,5]. bestEnd=5.",
    "best=[0,5] を採用。covered を 5 に進める（1 本目）。": "Adopt best=[0,5]. Advance covered to 5 (1st light).",
    "covered が目標終点 5 に到達した。必要な本数は 1。": "covered has reached target end 5. The required count is 1.",
    "候補 C0=[0,2] は covered=0 以下から始まる。end=2 を確認。": "Candidate C0=[0,2] starts at or before covered=0. Check end=2.",
    "より右に伸びるので best を [0,2] に更新。bestEnd=2。": "It extends farther right, so update best to [0,2]. bestEnd=2.",
    "best=[0,2] を採用。covered を 2 に進める（1 本目）。": "Adopt best=[0,2]. Advance covered to 2 (1st light).",
    "今 covered=2。covered 以下から始まる候補のうち、最も右まで伸びるものを探す。": "Now covered=2. Among candidates starting at or before covered, find the one that extends farthest to the right.",
    "候補 C1=[2,4] は covered=2 以下から始まる。end=4 を確認。": "Candidate C1=[2,4] starts at or before covered=2. Check end=4.",
    "より右に伸びるので best を [2,4] に更新。bestEnd=4。": "It extends farther right, so update best to [2,4]. bestEnd=4.",
    "best=[2,4] を採用。covered を 4 に進める（2 本目）。": "Adopt best=[2,4]. Advance covered to 4 (2nd light).",
    "今 covered=4。covered 以下から始まる候補のうち、最も右まで伸びるものを探す。": "Now covered=4. Among candidates starting at or before covered, find the one that extends farthest to the right.",
    "候補 C2=[4,6] は covered=4 以下から始まる。end=6 を確認。": "Candidate C2=[4,6] starts at or before covered=4. Check end=6.",
    "より右に伸びるので best を [4,6] に更新。bestEnd=6。": "It extends farther right, so update best to [4,6]. bestEnd=6.",
    "best=[4,6] を採用。covered を 6 に進める（3 本目）。": "Adopt best=[4,6]. Advance covered to 6 (3rd light).",
    "covered が目標終点 6 に到達した。必要な本数は 3。": "covered has reached target end 6. The required count is 3."
  },
  "details": {}
}
