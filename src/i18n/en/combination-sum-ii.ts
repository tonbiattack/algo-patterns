import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the combination-sum-ii lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Combination Sum II",
  "summary": "Sort candidates, skip the same value at the same depth, and form target using combinations where each element is used only once.",
  "pattern": "Sort + duplicate skip",
  "problem": "You are given an integer array candidates and a target. Each element may be used only once. Return all unique combinations whose sum is target.",
  "inputSpec": "Line 1: comma-separated candidate array. Line 2: target integer.",
  "outputSpec": "Return combinations like [1,2,3], separated by spaces. If none are found, return [].",
  "constraints": [
    "1 <= candidates.length <= 8 (for visualization)",
    "1 <= candidates[i] <= 20",
    "1 <= target <= 30"
  ],
  "applicability": [
    "When you want to enumerate combinations from candidates that may contain duplicates, using each element only once.",
    "When pruning that skips the same value at the same depth is effective."
  ],
  "counterexamples": [
    "If the same element may be used any number of times, use the Combination Sum I form (do not advance i).",
    "If the problem asks for permutations, you need different visited management."
  ],
  "insight": "After sorting, (1) if you exceed remain you can break, and (2) when i>start and the value is the same, you can suppress the branch that chooses the same value at the same depth with continue. This eliminates duplicate combinations.",
  "pitfalls": [
    "Skip duplicates only at the \"same depth\". If you remove the i>start condition, you also remove valid uses at different depths.",
    "Each element is used only once, so recursion advances to i+1 (do not keep i).",
    "If you check duplicates without sorting the input array, you get misses or wrong judgments."
  ],
  "tags": [
    "backtracking",
    "array",
    "pruning"
  ],
  "presets": [
    "Basic",
    "Small example"
  ],
  "cases": [
    "Basic",
    "Small example",
    "No solution"
  ],
  "complexityNote": "Worst case is full search, but sorting + pruning reduces it greatly in practice.",
  "bruteForceName": "Check all subsets",
  "bruteForce": "Try every choice, collect those whose sum is target, and remove duplicates afterward.",
  "steps": {
    "候補をソートする。同じ値は同じ深さで1回だけ使うため、重複スキップの準備。": "Sort the candidates. Because the same value is used only once at the same depth, this prepares for duplicate skipping.",
    "nums[0]=1 を選ぶ。path=[1], remain=7。次は i+1 から。": "Choose nums[0]=1. path=[1], remain=7. Next start from i+1.",
    "nums[1]=1 を選ぶ。path=[1, 1], remain=6。次は i+1 から。": "Choose nums[1]=1. path=[1, 1], remain=6. Next start from i+1.",
    "nums[2]=2 を選ぶ。path=[1, 1, 2], remain=4。次は i+1 から。": "Choose nums[2]=2. path=[1, 1, 2], remain=4. Next start from i+1.",
    "nums[3]=5 > remain=4。ソート済みなのでこれ以降も不可、打ち切り。": "nums[3]=5 > remain=4. Since it is sorted, everything after is also impossible, so cut off.",
    "バックトラック: 2 を外して次の候補へ。": "Backtrack: remove 2 and move to the next candidate.",
    "nums[3]=5 を選ぶ。path=[1, 1, 5], remain=1。次は i+1 から。": "Choose nums[3]=5. path=[1, 1, 5], remain=1. Next start from i+1.",
    "nums[4]=6 > remain=1。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=6 > remain=1. Since it is sorted, everything after is also impossible, so cut off.",
    "バックトラック: 5 を外して次の候補へ。": "Backtrack: remove 5 and move to the next candidate.",
    "nums[4]=6 を選ぶ。path=[1, 1, 6], remain=0。次は i+1 から。": "Choose nums[4]=6. path=[1, 1, 6], remain=0. Next start from i+1.",
    "remain が 0。組合せ [1, 1, 6] を採用。": "remain is 0. Accept combination [1, 1, 6].",
    "バックトラック: 6 を外して次の候補へ。": "Backtrack: remove 6 and move to the next candidate.",
    "nums[5]=7 > remain=6。ソート済みなのでこれ以降も不可、打ち切り。": "nums[5]=7 > remain=6. Since it is sorted, everything after is also impossible, so cut off.",
    "バックトラック: 1 を外して次の候補へ。": "Backtrack: remove 1 and move to the next candidate.",
    "nums[2]=2 を選ぶ。path=[1, 2], remain=5。次は i+1 から。": "Choose nums[2]=2. path=[1, 2], remain=5. Next start from i+1.",
    "nums[3]=5 を選ぶ。path=[1, 2, 5], remain=0。次は i+1 から。": "Choose nums[3]=5. path=[1, 2, 5], remain=0. Next start from i+1.",
    "remain が 0。組合せ [1, 2, 5] を採用。": "remain is 0. Accept combination [1, 2, 5].",
    "nums[4]=6 > remain=5。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=6 > remain=5. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[3]=5 を選ぶ。path=[1, 5], remain=2。次は i+1 から。": "Choose nums[3]=5. path=[1, 5], remain=2. Next start from i+1.",
    "nums[4]=6 > remain=2。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=6 > remain=2. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[4]=6 を選ぶ。path=[1, 6], remain=1。次は i+1 から。": "Choose nums[4]=6. path=[1, 6], remain=1. Next start from i+1.",
    "nums[5]=7 > remain=1。ソート済みなのでこれ以降も不可、打ち切り。": "nums[5]=7 > remain=1. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[5]=7 を選ぶ。path=[1, 7], remain=0。次は i+1 から。": "Choose nums[5]=7. path=[1, 7], remain=0. Next start from i+1.",
    "remain が 0。組合せ [1, 7] を採用。": "remain is 0. Accept combination [1, 7].",
    "バックトラック: 7 を外して次の候補へ。": "Backtrack: remove 7 and move to the next candidate.",
    "nums[6]=10 > remain=7。ソート済みなのでこれ以降も不可、打ち切り。": "nums[6]=10 > remain=7. Since it is sorted, everything after is also impossible, so cut off.",
    "i=1 の値 1 は同じ深さで前と同じなのでスキップ（重複解を防ぐ）。": "The value 1 at i=1 is the same as the previous one at the same depth, so skip it (to prevent duplicate solutions).",
    "nums[2]=2 を選ぶ。path=[2], remain=6。次は i+1 から。": "Choose nums[2]=2. path=[2], remain=6. Next start from i+1.",
    "nums[3]=5 を選ぶ。path=[2, 5], remain=1。次は i+1 から。": "Choose nums[3]=5. path=[2, 5], remain=1. Next start from i+1.",
    "nums[4]=6 を選ぶ。path=[2, 6], remain=0。次は i+1 から。": "Choose nums[4]=6. path=[2, 6], remain=0. Next start from i+1.",
    "remain が 0。組合せ [2, 6] を採用。": "remain is 0. Accept combination [2, 6].",
    "nums[3]=5 を選ぶ。path=[5], remain=3。次は i+1 から。": "Choose nums[3]=5. path=[5], remain=3. Next start from i+1.",
    "nums[4]=6 > remain=3。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=6 > remain=3. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[4]=6 を選ぶ。path=[6], remain=2。次は i+1 から。": "Choose nums[4]=6. path=[6], remain=2. Next start from i+1.",
    "nums[5]=7 > remain=2。ソート済みなのでこれ以降も不可、打ち切り。": "nums[5]=7 > remain=2. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[5]=7 を選ぶ。path=[7], remain=1。次は i+1 から。": "Choose nums[5]=7. path=[7], remain=1. Next start from i+1.",
    "nums[6]=10 > remain=1。ソート済みなのでこれ以降も不可、打ち切り。": "nums[6]=10 > remain=1. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[6]=10 > remain=8。ソート済みなのでこれ以降も不可、打ち切り。": "nums[6]=10 > remain=8. Since it is sorted, everything after is also impossible, so cut off.",
    "探索完了。見つかった組合せは 4 個。": "Search complete. Found 4 combinations.",
    "nums[0]=1 を選ぶ。path=[1], remain=4。次は i+1 から。": "Choose nums[0]=1. path=[1], remain=4. Next start from i+1.",
    "nums[1]=2 を選ぶ。path=[1, 2], remain=2。次は i+1 から。": "Choose nums[1]=2. path=[1, 2], remain=2. Next start from i+1.",
    "nums[2]=2 を選ぶ。path=[1, 2, 2], remain=0。次は i+1 から。": "Choose nums[2]=2. path=[1, 2, 2], remain=0. Next start from i+1.",
    "remain が 0。組合せ [1, 2, 2] を採用。": "remain is 0. Accept combination [1, 2, 2].",
    "i=3 の値 2 は同じ深さで前と同じなのでスキップ（重複解を防ぐ）。": "The value 2 at i=3 is the same as the previous one at the same depth, so skip it (to prevent duplicate solutions).",
    "nums[4]=5 > remain=2。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=5 > remain=2. Since it is sorted, everything after is also impossible, so cut off.",
    "i=2 の値 2 は同じ深さで前と同じなのでスキップ（重複解を防ぐ）。": "The value 2 at i=2 is the same as the previous one at the same depth, so skip it (to prevent duplicate solutions).",
    "nums[4]=5 > remain=4。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=5 > remain=4. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[1]=2 を選ぶ。path=[2], remain=3。次は i+1 から。": "Choose nums[1]=2. path=[2], remain=3. Next start from i+1.",
    "nums[2]=2 を選ぶ。path=[2, 2], remain=1。次は i+1 から。": "Choose nums[2]=2. path=[2, 2], remain=1. Next start from i+1.",
    "nums[3]=2 > remain=1。ソート済みなのでこれ以降も不可、打ち切り。": "nums[3]=2 > remain=1. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[4]=5 > remain=3。ソート済みなのでこれ以降も不可、打ち切り。": "nums[4]=5 > remain=3. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[4]=5 を選ぶ。path=[5], remain=0。次は i+1 から。": "Choose nums[4]=5. path=[5], remain=0. Next start from i+1.",
    "remain が 0。組合せ [5] を採用。": "remain is 0. Accept combination [5].",
    "探索完了。見つかった組合せは 2 個。": "Search complete. Found 2 combinations.",
    "nums[0]=2 を選ぶ。path=[2], remain=1。次は i+1 から。": "Choose nums[0]=2. path=[2], remain=1. Next start from i+1.",
    "nums[1]=4 > remain=1。ソート済みなのでこれ以降も不可、打ち切り。": "nums[1]=4 > remain=1. Since it is sorted, everything after is also impossible, so cut off.",
    "nums[1]=4 > remain=3。ソート済みなのでこれ以降も不可、打ち切り。": "nums[1]=4 > remain=3. Since it is sorted, everything after is also impossible, so cut off.",
    "探索完了。見つかった組合せは 0 個。": "Search complete. Found 0 combinations."
  },
  "details": {
    "採用済み: [1,1,6]": "Accepted: [1,1,6]",
    "採用済み: [1,1,6] [1,2,5]": "Accepted: [1,1,6] [1,2,5]",
    "採用済み: [1,1,6] [1,2,5] [1,7]": "Accepted: [1,1,6] [1,2,5] [1,7]",
    "採用済み: [1,1,6] [1,2,5] [1,7] [2,6]": "Accepted: [1,1,6] [1,2,5] [1,7] [2,6]",
    "採用済み: [1,2,2]": "Accepted: [1,2,2]",
    "採用済み: [1,2,2] [5]": "Accepted: [1,2,2] [5]"
  }
}
