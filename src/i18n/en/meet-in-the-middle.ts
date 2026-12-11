import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Meet in the Middle lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Meet in the Middle",
  "summary": "Split the array in half, enumerate subset sums, and count combinations.",
  "pattern": "Meet in the middle (half enumeration)",
  "problem": "Given an integer array nums and a target value target, how many subsets of nums have an element sum exactly equal to target? Split the array into left and right halves, enumerate all subset sums of each half, and combine them.",
  "inputSpec": "Number array | Target value (1-20 numbers, each value -100 to 100, target -2000 to 2000)",
  "outputSpec": "The number of subsets whose sum is target (integer)",
  "constraints": [
    "The array has 1 to 20 elements",
    "Each value is from -100 to 100",
    "The empty set is a candidate (sum is 0)"
  ],
  "applicability": [
    "n is around 40, so a full 2^n enumeration is too heavy but 2^(n/2) is feasible",
    "The results from the two halves can be combined with a hash map"
  ],
  "counterexamples": [
    "If n is small, a plain full enumeration is enough",
    "If there are too many distinct sums and memory is tight, a different approach is needed"
  ],
  "insight": "Instead of checking 2^n possibilities directly, split into two halves of 2^(n/2) each. Keep the occurrence counts of the right-half sums in a Map, then for each left sum v just add the count of target-v.",
  "pitfalls": [
    "Include the empty set (sum 0) in the enumeration of both halves",
    "Right-half sums can repeat, so count their occurrences"
  ],
  "tags": [
    "Meet in the middle",
    "Subset sum",
    "Hash map"
  ],
  "presets": [
    "Basic",
    "Empty set",
    "With negatives"
  ],
  "cases": [
    "Empty set",
    "Basic",
    "With negatives",
    "No match"
  ],
  "complexityNote": "Splitting n in half reduces a full 2^n enumeration to its square root.",
  "bruteForceName": "Enumerate all subsets",
  "bruteForce": "Build every subset and check its sum. It becomes exponentially slow as n grows.",
  "steps": {
    "配列を左右に分ける（mid=2）。": "Split the array into left and right halves (mid=2).",
    "左半分の部分和を列挙した（4 通り）。": "Enumerated all subset sums of the left half (4 ways).",
    "右半分の部分和を列挙した（4 通り）。": "Enumerated all subset sums of the right half (4 ways).",
    "右半分の和の出現回数を Map に数える。": "Count the occurrences of each right-half sum in a Map.",
    "左の和 1 に対し target-v=4 が 1 件ある。ans=1。": "For left sum 1, target-v=4 appears 1 time. ans=1.",
    "左の和 2 に対し target-v=3 が 1 件ある。ans=2。": "For left sum 2, target-v=3 appears 1 time. ans=2.",
    "和が 5 になる部分集合は 2 個。": "There are 2 subsets whose sum is 5.",
    "配列を左右に分ける（mid=1）。": "Split the array into left and right halves (mid=1).",
    "左半分の部分和を列挙した（2 通り）。": "Enumerated all subset sums of the left half (2 ways).",
    "左の和 0 に対し target-v=0 が 1 件ある。ans=1。": "For left sum 0, target-v=0 appears 1 time. ans=1.",
    "和が 0 になる部分集合は 1 個。": "There is 1 subset whose sum is 0.",
    "右半分の部分和を列挙した（8 通り）。": "Enumerated all subset sums of the right half (8 ways).",
    "左の和 0 に対し target-v=0 が 2 件ある。ans=2。": "For left sum 0, target-v=0 appears 2 times. ans=2.",
    "左の和 -2 に対し target-v=2 が 2 件ある。ans=4。": "For left sum -2, target-v=2 appears 2 times. ans=4.",
    "左の和 -1 に対し target-v=1 が 2 件ある。ans=6。": "For left sum -1, target-v=1 appears 2 times. ans=6.",
    "左の和 -3 に対し target-v=3 が 2 件ある。ans=8。": "For left sum -3, target-v=3 appears 2 times. ans=8.",
    "和が 0 になる部分集合は 8 個。": "There are 8 subsets whose sum is 0.",
    "右半分の部分和を列挙した（2 通り）。": "Enumerated all subset sums of the right half (2 ways).",
    "和が 1 になる部分集合は 0 個。": "There are 0 subsets whose sum is 1."
  },
  "details": {}
}
