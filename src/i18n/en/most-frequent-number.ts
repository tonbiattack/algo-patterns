import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the most-frequent-number lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Count the Mode with a Map",
  "summary": "Accumulate the occurrence count for each value in a Map, then pick the value with the highest frequency at the end.",
  "pattern": "Map — frequency counting",
  "problem": "You want to know which score appears most often in a score record. If there is a tie in count, use the score that appeared earlier in the record.\n\nGiven an integer sequence nums, return the value with the maximum occurrence count. If multiple values have the same count, return the one that appears first in nums.",
  "inputSpec": "Give one line of comma-separated integers. Example: 1, 3, 2, 3, 2, 3",
  "outputSpec": "Return one mode (integer).",
  "constraints": [
    "2 ≤ nums.length ≤ 10",
    "Each element is an integer",
    "On a tie, return the value that appeared earlier"
  ],
  "applicability": [
    "You want to count how many times each value appears.",
    "The data does not need to be sorted.",
    "The value range is not fixed, so count with a Map instead of array indices."
  ],
  "counterexamples": [
    "If values are limited to small non-negative integers, counting with a fixed-length array is lighter.",
    "If you want to know the \"top k,\" you need sorting or a heap after building the frequency table."
  ],
  "insight": "If you add to each value's count as you go, you do not need to rescan the sequence over and over. A Map gathers the \"value → count\" mapping in one place, so you can update with the same procedure whether the value is seen for the first time or the second. On a tie, updating only when \"greater\" naturally keeps the value that appeared earlier.",
  "pitfalls": [
    "If you update on \"greater or equal\" for a tie, it will be overwritten by a value that appeared later. To keep the earlier one, update only when it is \"greater.\"",
    "Adding directly to a key that is not in the Map produces NaN. Treat an unregistered key as 0 before adding 1.",
    "You can also search for the maximum while counting, but separating the steps makes the update timing easier to follow."
  ],
  "tags": [
    "Map",
    "Frequency",
    "Scan"
  ],
  "presets": [
    "Basic",
    "Tie keeps first",
    "All the same"
  ],
  "cases": [
    "Basic",
    "Tie keeps first",
    "All the same",
    "Two elements tied"
  ],
  "complexityNote": "Count each element once, then check once more at the end. The Map size is the number of distinct values.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "空の Map を用意する。値ごとの出現回数を数えていく。": "Prepare an empty Map. Count the occurrences for each value.",
    "nums[0] = 1 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[0] = 1 by 1 to make it 1.",
    "1 の頻度を 1 として Map に記録する。": "Record the frequency of 1 as 1 in the Map.",
    "nums[1] = 3 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[1] = 3 by 1 to make it 1.",
    "3 の頻度を 1 として Map に記録する。": "Record the frequency of 3 as 1 in the Map.",
    "nums[2] = 2 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[2] = 2 by 1 to make it 1.",
    "2 の頻度を 1 として Map に記録する。": "Record the frequency of 2 as 1 in the Map.",
    "nums[3] = 3 の出現回数を 1 増やして 2 にする。": "Increase the occurrence count of nums[3] = 3 by 1 to make it 2.",
    "3 の頻度を 2 として Map に記録する。": "Record the frequency of 3 as 2 in the Map.",
    "nums[4] = 2 の出現回数を 1 増やして 2 にする。": "Increase the occurrence count of nums[4] = 2 by 1 to make it 2.",
    "2 の頻度を 2 として Map に記録する。": "Record the frequency of 2 as 2 in the Map.",
    "nums[5] = 3 の出現回数を 1 増やして 3 にする。": "Increase the occurrence count of nums[5] = 3 by 1 to make it 3.",
    "3 の頻度を 3 として Map に記録する。": "Record the frequency of 3 as 3 in the Map.",
    "最頻値の候補を先頭の値 1 にする。": "Set the mode candidate to the first value, 1.",
    "nums[0] = 1 の頻度は 1、best = 1 の頻度は 1。": "The frequency of nums[0] = 1 is 1, and the frequency of best = 1 is 1.",
    "nums[1] = 3 の頻度は 3、best = 1 の頻度は 1。": "The frequency of nums[1] = 3 is 3, and the frequency of best = 1 is 1.",
    "3 の頻度の方が大きいので、best を 3 に更新する。": "The frequency of 3 is larger, so update best to 3.",
    "nums[2] = 2 の頻度は 2、best = 3 の頻度は 3。": "The frequency of nums[2] = 2 is 2, and the frequency of best = 3 is 3.",
    "nums[3] = 3 の頻度は 3、best = 3 の頻度は 3。": "The frequency of nums[3] = 3 is 3, and the frequency of best = 3 is 3.",
    "nums[4] = 2 の頻度は 2、best = 3 の頻度は 3。": "The frequency of nums[4] = 2 is 2, and the frequency of best = 3 is 3.",
    "nums[5] = 3 の頻度は 3、best = 3 の頻度は 3。": "The frequency of nums[5] = 3 is 3, and the frequency of best = 3 is 3.",
    "最頻値は 3。同数なら先に出現した値が残っている。": "The mode is 3. On a tie, the value that appeared earlier remains.",
    "nums[0] = 4 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[0] = 4 by 1 to make it 1.",
    "4 の頻度を 1 として Map に記録する。": "Record the frequency of 4 as 1 in the Map.",
    "nums[1] = 1 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[1] = 1 by 1 to make it 1.",
    "nums[3] = 1 の出現回数を 1 増やして 2 にする。": "Increase the occurrence count of nums[3] = 1 by 1 to make it 2.",
    "1 の頻度を 2 として Map に記録する。": "Record the frequency of 1 as 2 in the Map.",
    "最頻値の候補を先頭の値 4 にする。": "Set the mode candidate to the first value, 4.",
    "nums[0] = 4 の頻度は 1、best = 4 の頻度は 1。": "The frequency of nums[0] = 4 is 1, and the frequency of best = 4 is 1.",
    "nums[1] = 1 の頻度は 2、best = 4 の頻度は 1。": "The frequency of nums[1] = 1 is 2, and the frequency of best = 4 is 1.",
    "1 の頻度の方が大きいので、best を 1 に更新する。": "The frequency of 1 is larger, so update best to 1.",
    "nums[2] = 2 の頻度は 2、best = 1 の頻度は 2。": "The frequency of nums[2] = 2 is 2, and the frequency of best = 1 is 2.",
    "nums[3] = 1 の頻度は 2、best = 1 の頻度は 2。": "The frequency of nums[3] = 1 is 2, and the frequency of best = 1 is 2.",
    "nums[4] = 2 の頻度は 2、best = 1 の頻度は 2。": "The frequency of nums[4] = 2 is 2, and the frequency of best = 1 is 2.",
    "最頻値は 1。同数なら先に出現した値が残っている。": "The mode is 1. On a tie, the value that appeared earlier remains.",
    "nums[0] = 5 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[0] = 5 by 1 to make it 1.",
    "5 の頻度を 1 として Map に記録する。": "Record the frequency of 5 as 1 in the Map.",
    "nums[1] = 5 の出現回数を 1 増やして 2 にする。": "Increase the occurrence count of nums[1] = 5 by 1 to make it 2.",
    "5 の頻度を 2 として Map に記録する。": "Record the frequency of 5 as 2 in the Map.",
    "nums[2] = 5 の出現回数を 1 増やして 3 にする。": "Increase the occurrence count of nums[2] = 5 by 1 to make it 3.",
    "5 の頻度を 3 として Map に記録する。": "Record the frequency of 5 as 3 in the Map.",
    "最頻値の候補を先頭の値 5 にする。": "Set the mode candidate to the first value, 5.",
    "nums[0] = 5 の頻度は 3、best = 5 の頻度は 3。": "The frequency of nums[0] = 5 is 3, and the frequency of best = 5 is 3.",
    "nums[1] = 5 の頻度は 3、best = 5 の頻度は 3。": "The frequency of nums[1] = 5 is 3, and the frequency of best = 5 is 3.",
    "nums[2] = 5 の頻度は 3、best = 5 の頻度は 3。": "The frequency of nums[2] = 5 is 3, and the frequency of best = 5 is 3.",
    "最頻値は 5。同数なら先に出現した値が残っている。": "The mode is 5. On a tie, the value that appeared earlier remains.",
    "nums[0] = 7 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[0] = 7 by 1 to make it 1.",
    "7 の頻度を 1 として Map に記録する。": "Record the frequency of 7 as 1 in the Map.",
    "nums[1] = 9 の出現回数を 1 増やして 1 にする。": "Increase the occurrence count of nums[1] = 9 by 1 to make it 1.",
    "9 の頻度を 1 として Map に記録する。": "Record the frequency of 9 as 1 in the Map.",
    "最頻値の候補を先頭の値 7 にする。": "Set the mode candidate to the first value, 7.",
    "nums[0] = 7 の頻度は 1、best = 7 の頻度は 1。": "The frequency of nums[0] = 7 is 1, and the frequency of best = 7 is 1.",
    "nums[1] = 9 の頻度は 1、best = 7 の頻度は 1。": "The frequency of nums[1] = 9 is 1, and the frequency of best = 7 is 1.",
    "最頻値は 7。同数なら先に出現した値が残っている。": "The mode is 7. On a tie, the value that appeared earlier remains."
  },
  "details": {}
}
