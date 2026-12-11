import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Subsets II lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Subsets II",
  "summary": "Sort an array that may contain duplicates, and skip the branch of picking the same value at the same depth so that duplicate subsets are not enumerated.",
  "pattern": "Sort + duplicate pruning",
  "problem": "Given an integer array nums that may contain duplicates, return all subsets (the power set) with no duplicates. The order of solutions does not matter, but the same subset must not be included more than once.",
  "inputSpec": "A comma-separated list of integers (e.g. \"1,2,2\").",
  "outputSpec": "List subsets in the form [1, 2] separated by spaces.",
  "constraints": [
    "1 <= nums.length <= 6 (for visualization)",
    "0 <= nums[i] <= 10"
  ],
  "applicability": [
    "When you want to enumerate a set of combinations with no duplicates from input that contains duplicate elements.",
    "When you enumerate \"pick / don't pick\" with DFS and want to prune branches with equal values."
  ],
  "counterexamples": [
    "If all elements are unique, normal Subsets is enough.",
    "This is not the same when you need permutations rather than subsets."
  ],
  "insight": "After sorting, if nums[i] == nums[i-1] at the same depth, adopting i generates the same subset as before. So skip only the same-value branches at the same depth.",
  "pitfalls": [
    "If you drop the \"same depth\" condition i > start, you also remove valid cases where the same value is used in the next level.",
    "Without sorting, you cannot detect duplicates by adjacent comparison.",
    "Removing duplicates by post-processing leaves useless branches behind."
  ],
  "tags": [
    "backtracking",
    "array",
    "dedupe"
  ],
  "presets": [
    "Basic",
    "Many duplicates"
  ],
  "cases": [
    "Basic",
    "Many duplicates",
    "No duplicates"
  ],
  "complexityNote": "The output size dominates. Duplicate pruning reduces the actual branching.",
  "bruteForceName": "Enumerate all then remove duplicates",
  "bruteForce": "Generate all subsets and then deduplicate by converting to sets. Easy, but wasteful.",
  "steps": {
    "入力をソートする。同じ深さで同じ値を選ぶ枝はスキップして重複部分集合を防ぐ。": "Sort the input. Skip branches that pick the same value at the same depth to avoid duplicate subsets.",
    "現在の path [] を部分集合として採用。": "Adopt the current path [] as a subset.",
    "nums[0]=1 を選んで path に追加。次は i+1 へ。": "Pick nums[0]=1 and add it to path. Move to i+1 next.",
    "現在の path [1] を部分集合として採用。": "Adopt the current path [1] as a subset.",
    "nums[1]=2 を選んで path に追加。次は i+1 へ。": "Pick nums[1]=2 and add it to path. Move to i+1 next.",
    "現在の path [1, 2] を部分集合として採用。": "Adopt the current path [1, 2] as a subset.",
    "nums[2]=2 を選んで path に追加。次は i+1 へ。": "Pick nums[2]=2 and add it to path. Move to i+1 next.",
    "現在の path [1, 2, 2] を部分集合として採用。": "Adopt the current path [1, 2, 2] as a subset.",
    "バックトラック: 2 を外す。": "Backtrack: remove 2.",
    "i=2 の値 2 は同じ深さで直前と同じなのでスキップ。": "At i=2, the value 2 is the same as the previous one at the same depth, so skip it.",
    "バックトラック: 1 を外す。": "Backtrack: remove 1.",
    "現在の path [2] を部分集合として採用。": "Adopt the current path [2] as a subset.",
    "現在の path [2, 2] を部分集合として採用。": "Adopt the current path [2, 2] as a subset.",
    "探索完了。重複のない部分集合は 6 個。": "Search complete. There are 6 subsets with no duplicates.",
    "nums[0]=2 を選んで path に追加。次は i+1 へ。": "Pick nums[0]=2 and add it to path. Move to i+1 next.",
    "現在の path [2, 2, 2] を部分集合として採用。": "Adopt the current path [2, 2, 2] as a subset.",
    "i=1 の値 2 は同じ深さで直前と同じなのでスキップ。": "At i=1, the value 2 is the same as the previous one at the same depth, so skip it.",
    "探索完了。重複のない部分集合は 4 個。": "Search complete. There are 4 subsets with no duplicates."
  },
  "details": {}
}
