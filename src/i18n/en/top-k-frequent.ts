import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Top K Frequent lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Top K Frequent Elements",
  "summary": "Count the frequency of each value with a Map, sort by frequency, and pick the top k. Here we show the frequency list for visualization.",
  "pattern": "Hash Map + Heap",
  "problem": "Given an integer array and k, return the k most frequent elements. Input is \"array | k\". Output is comma-separated (e.g. 1,1,1,2,2,3 | 2 → 1,2).",
  "inputSpec": "Write a comma-separated list of integers, then \"|\" followed by k. Example: 1, 1, 1, 2, 2, 3 | 2",
  "outputSpec": "Return the top k most frequent elements, comma-separated (order is arbitrary, but this lesson shows descending frequency).",
  "constraints": [
    "1 ≤ array length ≤ 10^5 (lesson examples are small)",
    "1 ≤ k ≤ number of unique elements"
  ],
  "applicability": [
    "You want to count element occurrences and select the top ones.",
    "You need to prioritize by frequency."
  ],
  "counterexamples": [
    "If k is very large, you just return all elements. Negative values and 0 can also be handled.",
    "When frequencies tie, the order can vary by problem, but this lesson shows descending frequency."
  ],
  "insight": "First aggregate value → frequency with a Map. Then take the top k by highest frequency. In practice a heap (priority queue) is efficient, but the lesson visualizes the frequency list. The list layer shows the list ordered by highest frequency.",
  "pitfalls": [
    "Be clear about whether k larger than the number of unique elements is an error or should return all items.",
    "Update the Map by \"take the existing value and +1\" or with the get/put pattern."
  ],
  "tags": [
    "Hash Map",
    "Frequency",
    "Top K"
  ],
  "presets": [
    "Basic",
    "k=1",
    "All same",
    "Example"
  ],
  "cases": [
    "Basic",
    "k=1",
    "All same",
    "Example",
    "3 elements"
  ],
  "complexityNote": "Map aggregation is O(n), sorting is O(m log m) (m is the number of unique values). With a heap it is O(n log k).",
  "bruteForceName": "Count all elements and sort the whole list",
  "bruteForce": "After counting frequencies, sort the whole list. If k is small, a heap is more efficient.",
  "steps": {
    "空の Map を用意する。各要素の出現回数を数える。": "Prepare an empty Map. Count how many times each element appears.",
    "nums[0]=1 を処理。Map の 1 の頻度を 0 から 1 に更新する。": "Process nums[0]=1. Update the frequency of 1 in the Map from 0 to 1.",
    "nums[1]=1 を処理。Map の 1 の頻度を 1 から 2 に更新する。": "Process nums[1]=1. Update the frequency of 1 in the Map from 1 to 2.",
    "nums[2]=1 を処理。Map の 1 の頻度を 2 から 3 に更新する。": "Process nums[2]=1. Update the frequency of 1 in the Map from 2 to 3.",
    "nums[3]=2 を処理。Map の 2 の頻度を 0 から 1 に更新する。": "Process nums[3]=2. Update the frequency of 2 in the Map from 0 to 1.",
    "nums[4]=2 を処理。Map の 2 の頻度を 1 から 2 に更新する。": "Process nums[4]=2. Update the frequency of 2 in the Map from 1 to 2.",
    "nums[5]=3 を処理。Map の 3 の頻度を 0 から 1 に更新する。": "Process nums[5]=3. Update the frequency of 3 in the Map from 0 to 1.",
    "頻度を降順にソートしたリストを作る（可視化用）。上位 k 件を選ぶ。": "Build a list sorted by frequency in descending order (for visualization). Select the top k items.",
    "上位 2 件を取り出す。出力は 1, 2。": "Take the top 2 items. The output is 1, 2.",
    "nums[0]=4 を処理。Map の 4 の頻度を 0 から 1 に更新する。": "Process nums[0]=4. Update the frequency of 4 in the Map from 0 to 1.",
    "nums[1]=1 を処理。Map の 1 の頻度を 0 から 1 に更新する。": "Process nums[1]=1. Update the frequency of 1 in the Map from 0 to 1.",
    "nums[2]=-1 を処理。Map の -1 の頻度を 0 から 1 に更新する。": "Process nums[2]=-1. Update the frequency of -1 in the Map from 0 to 1.",
    "nums[4]=-1 を処理。Map の -1 の頻度を 1 から 2 に更新する。": "Process nums[4]=-1. Update the frequency of -1 in the Map from 1 to 2.",
    "nums[5]=2 を処理。Map の 2 の頻度を 1 から 2 に更新する。": "Process nums[5]=2. Update the frequency of 2 in the Map from 1 to 2.",
    "nums[6]=3 を処理。Map の 3 の頻度を 0 から 1 に更新する。": "Process nums[6]=3. Update the frequency of 3 in the Map from 0 to 1.",
    "上位 1 件を取り出す。出力は -1。": "Take the top 1 item. The output is -1.",
    "nums[0]=5 を処理。Map の 5 の頻度を 0 から 1 に更新する。": "Process nums[0]=5. Update the frequency of 5 in the Map from 0 to 1.",
    "nums[1]=5 を処理。Map の 5 の頻度を 1 から 2 に更新する。": "Process nums[1]=5. Update the frequency of 5 in the Map from 1 to 2.",
    "nums[2]=5 を処理。Map の 5 の頻度を 2 から 3 に更新する。": "Process nums[2]=5. Update the frequency of 5 in the Map from 2 to 3.",
    "上位 1 件を取り出す。出力は 5。": "Take the top 1 item. The output is 5.",
    "nums[1]=2 を処理。Map の 2 の頻度を 0 から 1 に更新する。": "Process nums[1]=2. Update the frequency of 2 in the Map from 0 to 1.",
    "nums[2]=2 を処理。Map の 2 の頻度を 0 から 1 に更新する。": "Process nums[2]=2. Update the frequency of 2 in the Map from 0 to 1.",
    "nums[3]=2 を処理。Map の 2 の頻度を 1 から 2 に更新する。": "Process nums[3]=2. Update the frequency of 2 in the Map from 1 to 2.",
    "nums[4]=3 を処理。Map の 3 の頻度を 0 から 1 に更新する。": "Process nums[4]=3. Update the frequency of 3 in the Map from 0 to 1."
  },
  "details": {}
}
