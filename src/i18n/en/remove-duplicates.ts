import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Remove Duplicates lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Remove Duplicates from a Sorted Array",
  "summary": "Scan a sorted array once and use read/write two pointers to compact out duplicates.",
  "pattern": "Two Pointers — read/write pointers",
  "problem": "You are given an integer array nums sorted in ascending order. Remove the duplicates and return an ascending array where each value appears only once. Use the fact that the array is sorted and solve it in a single forward scan.",
  "inputSpec": "Give one line of ascending integers separated by commas. Use \"-\" for empty. Example: 0, 0, 1, 1, 1, 2, 2, 3, 3, 4",
  "outputSpec": "The array with duplicates removed (e.g. [0, 1, 2, 3, 4]).",
  "constraints": [
    "0 ≤ nums.length ≤ 10^4 (up to 15 elements in the diagram)",
    "nums is sorted in ascending order",
    "Elements are integers (negative values allowed)"
  ],
  "applicability": [
    "The array is sorted, so equal values are adjacent.",
    "You want to preserve the order (ascending) of the deduplicated result.",
    "You want to do it with just a scan, without extra set structures."
  ],
  "counterexamples": [
    "For an unsorted array, adjacent comparison alone misses duplicates. Sort first or use a hash set.",
    "If the problem is to \"count occurrences,\" a frequency table is more direct."
  ],
  "insight": "If the array is sorted, duplicates are always next to each other. Write to the write position only when read finds a new value, and the range from the start to write becomes the compacted unique sequence.",
  "pitfalls": [
    "write is \"the next position to write.\" The first element is always unique, so start with write=1.",
    "Compare nums[read] with nums[read-1] (the original neighbor). Do not confuse it with the region after writes.",
    "Do not forget to handle the empty array."
  ],
  "tags": [
    "Two Pointers",
    "Array",
    "in-place"
  ],
  "presets": [
    "Basic",
    "No duplicates",
    "All same"
  ],
  "cases": [
    "Basic",
    "No duplicates",
    "All same",
    "1 element"
  ],
  "complexityNote": "Rewrites the input array in place.",
  "bruteForceName": "Check duplicates with a set and rebuild",
  "bruteForce": "Put seen values into a set and append only unseen ones to a new array. Simple, but uses extra memory.",
  "steps": {
    "write=1（次にユニーク値を書き込む位置）。先頭はそのまま確定。": "write=1 (the next position to write a unique value). The first element is kept as is.",
    "read=1 の値 0 を、直前の 0 と比べる。": "Compare the value 0 at read=1 with the previous 0.",
    "同じ値なので重複。write は動かさず読み飛ばす。": "Same value, so it is a duplicate. Skip it without moving write.",
    "read=2 の値 1 を、直前の 0 と比べる。": "Compare the value 1 at read=2 with the previous 0.",
    "値が変わったのでユニーク。nums[1] に 1 を書き込む。": "The value changed, so it is unique. Write 1 to nums[1].",
    "write を 2 に進める。": "Advance write to 2.",
    "read=3 の値 1 を、直前の 1 と比べる。": "Compare the value 1 at read=3 with the previous 1.",
    "read=4 の値 1 を、直前の 1 と比べる。": "Compare the value 1 at read=4 with the previous 1.",
    "read=5 の値 2 を、直前の 1 と比べる。": "Compare the value 2 at read=5 with the previous 1.",
    "値が変わったのでユニーク。nums[2] に 2 を書き込む。": "The value changed, so it is unique. Write 2 to nums[2].",
    "write を 3 に進める。": "Advance write to 3.",
    "read=6 の値 2 を、直前の 2 と比べる。": "Compare the value 2 at read=6 with the previous 2.",
    "read=7 の値 3 を、直前の 2 と比べる。": "Compare the value 3 at read=7 with the previous 2.",
    "値が変わったのでユニーク。nums[3] に 3 を書き込む。": "The value changed, so it is unique. Write 3 to nums[3].",
    "write を 4 に進める。": "Advance write to 4.",
    "read=8 の値 3 を、直前の 3 と比べる。": "Compare the value 3 at read=8 with the previous 3.",
    "read=9 の値 4 を、直前の 3 と比べる。": "Compare the value 4 at read=9 with the previous 3.",
    "値が変わったのでユニーク。nums[4] に 4 を書き込む。": "The value changed, so it is unique. Write 4 to nums[4].",
    "write を 5 に進める。": "Advance write to 5.",
    "write までがユニーク部分。結果は [0, 1, 2, 3, 4]。": "The range up to write is the unique part. Result: [0, 1, 2, 3, 4].",
    "read=1 の値 2 を、直前の 1 と比べる。": "Compare the value 2 at read=1 with the previous 1.",
    "値が変わったのでユニーク。nums[1] に 2 を書き込む。": "The value changed, so it is unique. Write 2 to nums[1].",
    "read=2 の値 3 を、直前の 2 と比べる。": "Compare the value 3 at read=2 with the previous 2.",
    "値が変わったのでユニーク。nums[2] に 3 を書き込む。": "The value changed, so it is unique. Write 3 to nums[2].",
    "write までがユニーク部分。結果は [1, 2, 3]。": "The range up to write is the unique part. Result: [1, 2, 3].",
    "read=1 の値 5 を、直前の 5 と比べる。": "Compare the value 5 at read=1 with the previous 5.",
    "read=2 の値 5 を、直前の 5 と比べる。": "Compare the value 5 at read=2 with the previous 5.",
    "read=3 の値 5 を、直前の 5 と比べる。": "Compare the value 5 at read=3 with the previous 5.",
    "write までがユニーク部分。結果は [5]。": "The range up to write is the unique part. Result: [5].",
    "write までがユニーク部分。結果は [7]。": "The range up to write is the unique part. Result: [7]."
  },
  "details": {}
}
