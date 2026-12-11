import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Contains Duplicate lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Contains Duplicate",
  "summary": "Record seen values in a Hash Set, and determine it's a duplicate the moment the same value appears again.",
  "pattern": "Hash Set",
  "problem": "You are given an integer array nums. Return true if any value appears at least twice, or false if all values are distinct. Each value appears at least once, and an empty array is not given.",
  "inputSpec": "A comma- or whitespace-separated list of integers. Example: 1, 2, 3, 1",
  "outputSpec": "Return true if there is a duplicate, otherwise false.",
  "constraints": [
    "1 <= nums.length <= 10^5 (visualization input is up to 16 elements)",
    "-10^9 <= nums[i] <= 10^9"
  ],
  "applicability": [
    "When you only need to check quickly whether a value has appeared.",
    "When you want to decide \"have I seen this before?\" in O(1)."
  ],
  "counterexamples": [
    "If the array is already sorted, you can solve it with O(1) extra memory by comparing neighbors.",
    "If you also need the positions or counts of duplicates, use a Map to store counts or indices."
  ],
  "insight": "For each element, it is enough to know whether we have seen it before. A Set supports existence checks and insertion in average O(1), so we can detect a duplicate in a single pass.",
  "pitfalls": [
    "If you add to the Set before checking has, it will always be true. Check first, then add.",
    "A Set is not enough for problems that need occurrence counts rather than just whether a value exists."
  ],
  "tags": [
    "hash-set",
    "array",
    "duplicate"
  ],
  "presets": [
    "Has duplicate",
    "No duplicates",
    "Duplicate at end"
  ],
  "cases": [
    "Has duplicate",
    "No duplicates",
    "Duplicate at end"
  ],
  "complexityNote": "In the worst case, all elements are stored in the Set.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "空の Hash Set を用意する。見た値を記録していく。": "Prepare an empty Hash Set. We will record values we have seen.",
    "i=0。nums[0]=1 を見る。": "i=0. Look at nums[0]=1.",
    "1 は未登録。Set に追加して次へ進む。": "1 is not registered. Add it to the Set and move on.",
    "i=1。nums[1]=2 を見る。": "i=1. Look at nums[1]=2.",
    "2 は未登録。Set に追加して次へ進む。": "2 is not registered. Add it to the Set and move on.",
    "i=2。nums[2]=3 を見る。": "i=2. Look at nums[2]=3.",
    "3 は未登録。Set に追加して次へ進む。": "3 is not registered. Add it to the Set and move on.",
    "i=3。nums[3]=1 を見る。": "i=3. Look at nums[3]=1.",
    "1 はすでに Set にある。重複が見つかったので true。": "1 is already in the Set. A duplicate was found, so return true.",
    "i=3。nums[3]=4 を見る。": "i=3. Look at nums[3]=4.",
    "4 は未登録。Set に追加して次へ進む。": "4 is not registered. Add it to the Set and move on.",
    "最後まで重複は見つからなかった。false を返す。": "No duplicate was found by the end. Return false.",
    "i=0。nums[0]=5 を見る。": "i=0. Look at nums[0]=5.",
    "5 は未登録。Set に追加して次へ進む。": "5 is not registered. Add it to the Set and move on.",
    "i=1。nums[1]=6 を見る。": "i=1. Look at nums[1]=6.",
    "6 は未登録。Set に追加して次へ進む。": "6 is not registered. Add it to the Set and move on.",
    "i=2。nums[2]=7 を見る。": "i=2. Look at nums[2]=7.",
    "7 は未登録。Set に追加して次へ進む。": "7 is not registered. Add it to the Set and move on.",
    "i=3。nums[3]=5 を見る。": "i=3. Look at nums[3]=5.",
    "5 はすでに Set にある。重複が見つかったので true。": "5 is already in the Set. A duplicate was found, so return true."
  },
  "details": {}
}
