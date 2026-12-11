import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Merge Triplets to Form Target Triplet lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Merge Triplets to Form Target Triplet",
  "summary": "Discard any triplet that contains an element exceeding the target, then check whether the remaining triplets can match each position of the target exactly.",
  "pattern": "Greedy (use only valid triplets)",
  "problem": "You are given an array of triplets and a target triplet. By repeatedly choosing some triplets and taking the maximum at each position (a merge), return true if you can form the target exactly, and false if you cannot.",
  "inputSpec": "Line 1: triplets separated by semicolons (each triplet is 3 integers separated by commas). Line 2: the target triplet. Example: 2,5,3;1,8,4;1,7,5 / 2,7,5",
  "outputSpec": "Return 'true' if it can be formed, otherwise 'false'.",
  "constraints": [
    "1 <= triplets.length <= 8 (for visualization)",
    "triplets[i].length == 3",
    "0 <= value <= 20"
  ],
  "applicability": [
    "When you want to decide whether a max-merge can make a value match a target exactly.",
    "When candidates that have an element exceeding the target can be excluded immediately.",
    "When each position can be viewed independently as \"can it be matched?\""
  ],
  "counterexamples": [
    "If the merge is a sum or another operation instead of maximum, this property does not apply.",
    "If the condition changes from \"exactly\" to \"at least\", the decision changes.",
    "The same idea can be considered for 4 or more elements, but this problem is fixed to triplets."
  ],
  "insight": "A merge only takes the max at each position, so any triplet that exceeds the target at even one position can never be used (you cannot remove the excess). Conversely, if you collect only triplets whose every element is <= target, merging them will never exceed the target. After that, it is enough that among those valid triplets there exists one that matches the target exactly at position 0, 1, and 2 respectively.",
  "pitfalls": [
    "Both \"<= target\" and \"matches somewhere\" are required. Triplets that are all smaller can never reach the target.",
    "One triplet may satisfy multiple positions at the same time (they do not need to be different triplets).",
    "Mixing in a triplet that exceeds the target breaks the maximum, so it must be excluded."
  ],
  "tags": [
    "greedy",
    "array"
  ],
  "presets": [
    "Basic (true)",
    "Impossible (false)",
    "Single match"
  ],
  "cases": [
    "Basic (true)",
    "Match by combining all",
    "Single match",
    "Unusable due to excess"
  ],
  "complexityNote": "Just a single pass over the triplets.",
  "bruteForceName": "Try all subsets and merge",
  "bruteForce": "Try every combination of triplets to use and check whether the max-merged result equals the target.",
  "steps": {
    "target = [2, 7, 5]。各位置を一致させられるかを調べる。matched=[false,false,false] から開始。": "target = [2, 7, 5]. Check whether each position can be matched. Start from matched=[false,false,false].",
    "triplet [2, 5, 3] は全要素が target 以下。採用候補として使える。": "triplet [2, 5, 3] has all elements <= target. It can be used as a candidate.",
    "target と一致する位置をマークする: [F,F,F] → [T,F,F]（進展あり）。": "Mark positions that match the target: [F,F,F] → [T,F,F] (progress).",
    "triplet [1, 8, 4] はどこかが target を超える（1>2 or 8>7 or 4>5）。使うと target を超えて壊れるので捨てる。": "triplet [1, 8, 4] exceeds the target somewhere (1>2 or 8>7 or 4>5). Using it would break the target by exceeding it, so discard it.",
    "triplet [1, 7, 5] は全要素が target 以下。採用候補として使える。": "triplet [1, 7, 5] has all elements <= target. It can be used as a candidate.",
    "target と一致する位置をマークする: [T,F,F] → [T,T,T]（進展あり）。": "Mark positions that match the target: [T,F,F] → [T,T,T] (progress).",
    "3 つの位置すべてが一致した。target を作れるので true。": "All 3 positions matched. The target can be formed, so true.",
    "target = [5, 5, 5]。各位置を一致させられるかを調べる。matched=[false,false,false] から開始。": "target = [5, 5, 5]. Check whether each position can be matched. Start from matched=[false,false,false].",
    "target と一致する位置をマークする: [F,F,F] → [F,T,F]（進展あり）。": "Mark positions that match the target: [F,F,F] → [F,T,F] (progress).",
    "triplet [2, 3, 4] は全要素が target 以下。採用候補として使える。": "triplet [2, 3, 4] has all elements <= target. It can be used as a candidate.",
    "target と一致する位置をマークする: [F,T,F] → [F,T,F]（変化なし）。": "Mark positions that match the target: [F,T,F] → [F,T,F] (no change).",
    "triplet [1, 2, 5] は全要素が target 以下。採用候補として使える。": "triplet [1, 2, 5] has all elements <= target. It can be used as a candidate.",
    "target と一致する位置をマークする: [F,T,F] → [F,T,T]（進展あり）。": "Mark positions that match the target: [F,T,F] → [F,T,T] (progress).",
    "triplet [5, 2, 3] は全要素が target 以下。採用候補として使える。": "triplet [5, 2, 3] has all elements <= target. It can be used as a candidate.",
    "target と一致する位置をマークする: [F,T,T] → [T,T,T]（進展あり）。": "Mark positions that match the target: [F,T,T] → [T,T,T] (progress).",
    "target = [1, 1, 1]。各位置を一致させられるかを調べる。matched=[false,false,false] から開始。": "target = [1, 1, 1]. Check whether each position can be matched. Start from matched=[false,false,false].",
    "triplet [1, 1, 1] は全要素が target 以下。採用候補として使える。": "triplet [1, 1, 1] has all elements <= target. It can be used as a candidate.",
    "target と一致する位置をマークする: [F,F,F] → [T,T,T]（進展あり）。": "Mark positions that match the target: [F,F,F] → [T,T,T] (progress).",
    "target = [2, 2, 2]。各位置を一致させられるかを調べる。matched=[false,false,false] から開始。": "target = [2, 2, 2]. Check whether each position can be matched. Start from matched=[false,false,false].",
    "triplet [3, 3, 3] はどこかが target を超える（3>2 or 3>2 or 3>2）。使うと target を超えて壊れるので捨てる。": "triplet [3, 3, 3] exceeds the target somewhere (3>2 or 3>2 or 3>2). Using it would break the target by exceeding it, so discard it.",
    "一致しなかった位置が残った（pos0=2, pos1=2, pos2=2）。target は作れないので false。": "Unmatched positions remain (pos0=2, pos1=2, pos2=2). The target cannot be formed, so false."
  },
  "details": {
    "triplets: [2, 5, 3], [1, 8, 4], [1, 7, 5]": "triplets: [2, 5, 3], [1, 8, 4], [1, 7, 5]",
    "triplets: [2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]": "triplets: [2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]",
    "triplets: [1, 1, 1]": "triplets: [1, 1, 1]",
    "triplets: [3, 3, 3]": "triplets: [3, 3, 3]"
  }
}
