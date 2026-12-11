import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the quickselect-kth lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find the k-th Element with Quickselect",
  "summary": "Use only the partition step of quicksort, and recursively narrow down only the side that contains the k-th element.",
  "pattern": "Quickselect — partial partition",
  "problem": "You want to know only the \"k-th smallest\" score from test results. Given an integer sequence nums and k (1-based), return the k-th smallest value without fully sorting the array.",
  "inputSpec": "Format: \"number sequence | k\". Example: 7, 2, 1, 8, 6, 3, 5, 4 | 3",
  "outputSpec": "The k-th smallest value (integer).",
  "constraints": [
    "1 ≤ k ≤ nums.length ≤ 10^4 (the lesson examples are short)",
    "Values are integers (duplicates allowed)",
    "k is 1-based"
  ],
  "applicability": [
    "You want only one rank, such as the median or the k-th value.",
    "A full sort is more information than needed.",
    "After partitioning, you can keep only the one side where the answer lies."
  ],
  "counterexamples": [
    "If you need the order of all elements, you end up needing a sort.",
    "If you strongly want to avoid worst-case time, consider pivot selection or another method.",
    "On data with many duplicates, an implementation without 3-way partition can become slow."
  ],
  "insight": "When partitioning finishes, the pivot is placed at its final correct position. If that is the position you want, you are done; if it is to the left, look only at the left side; if to the right, only the right side.",
  "pitfalls": [
    "k is 1-based, but array indices are 0-based. Use target = k-1.",
    "If you forget to narrow the search range to one side after partitioning, it just becomes a slow partition.",
    "This implementation fixes the pivot to the right end of the range, which is easy to understand but can be slow on skewed input."
  ],
  "tags": [
    "Quickselect",
    "Partition",
    "Selection"
  ],
  "presets": [
    "Basic",
    "Minimum",
    "With duplicates"
  ],
  "cases": [
    "Basic",
    "Minimum",
    "Maximum",
    "With duplicates"
  ],
  "complexityNote": "If you can go to only one side each time, it is linear on average. It degrades when the pivot is skewed.",
  "bruteForceName": "Sort and return the k-th",
  "bruteForce": "Sort the whole array and then take the value. Simple, but it sorts more than necessary.",
  "steps": {
    "k=3 番目に小さい要素（0 始まりで index 2）を探す。": "Find the k=3rd smallest element (index 2 in 0-based).",
    "範囲 [0, 7] の右端 4 をピボットにする。": "Use the right end 4 of range [0, 7] as the pivot.",
    "i=0 の値 7 を pivot 4 と比べる。": "Compare the value 7 at i=0 with pivot 4.",
    "i=1 の値 2 を pivot 4 と比べる。": "Compare the value 2 at i=1 with pivot 4.",
    "2 <= 4 なので store=0 と交換し、store を進める。": "Since 2 <= 4, swap with store=0 and advance store.",
    "i=2 の値 1 を pivot 4 と比べる。": "Compare the value 1 at i=2 with pivot 4.",
    "1 <= 4 なので store=1 と交換し、store を進める。": "Since 1 <= 4, swap with store=1 and advance store.",
    "i=3 の値 8 を pivot 4 と比べる。": "Compare the value 8 at i=3 with pivot 4.",
    "i=4 の値 6 を pivot 4 と比べる。": "Compare the value 6 at i=4 with pivot 4.",
    "i=5 の値 3 を pivot 4 と比べる。": "Compare the value 3 at i=5 with pivot 4.",
    "3 <= 4 なので store=2 と交換し、store を進める。": "Since 3 <= 4, swap with store=2 and advance store.",
    "i=6 の値 5 を pivot 4 と比べる。": "Compare the value 5 at i=6 with pivot 4.",
    "ピボットを store=3 に置く。ピボットの確定位置が分かった。": "Place the pivot at store=3. The pivot's final position is now known.",
    "store 3 > target 2 なので左側だけ探す。": "Since store 3 > target 2, search only the left side.",
    "範囲 [0, 2] の右端 3 をピボットにする。": "Use the right end 3 of range [0, 2] as the pivot.",
    "i=0 の値 2 を pivot 3 と比べる。": "Compare the value 2 at i=0 with pivot 3.",
    "2 <= 3 なので store=0 と交換し、store を進める。": "Since 2 <= 3, swap with store=0 and advance store.",
    "i=1 の値 1 を pivot 3 と比べる。": "Compare the value 1 at i=1 with pivot 3.",
    "1 <= 3 なので store=1 と交換し、store を進める。": "Since 1 <= 3, swap with store=1 and advance store.",
    "ピボットを store=2 に置く。ピボットの確定位置が分かった。": "Place the pivot at store=2. The pivot's final position is now known.",
    "store が target 2 と一致。答えは 3。": "store matches target 2. The answer is 3.",
    "k=1 番目に小さい要素（0 始まりで index 0）を探す。": "Find the k=1st smallest element (index 0 in 0-based).",
    "範囲 [0, 3] の右端 2 をピボットにする。": "Use the right end 2 of range [0, 3] as the pivot.",
    "i=0 の値 5 を pivot 2 と比べる。": "Compare the value 5 at i=0 with pivot 2.",
    "i=1 の値 1 を pivot 2 と比べる。": "Compare the value 1 at i=1 with pivot 2.",
    "1 <= 2 なので store=0 と交換し、store を進める。": "Since 1 <= 2, swap with store=0 and advance store.",
    "i=2 の値 5 を pivot 2 と比べる。": "Compare the value 5 at i=2 with pivot 2.",
    "ピボットを store=1 に置く。ピボットの確定位置が分かった。": "Place the pivot at store=1. The pivot's final position is now known.",
    "store 1 > target 0 なので左側だけ探す。": "Since store 1 > target 0, search only the left side.",
    "範囲 [0, 0] の右端 1 をピボットにする。": "Use the right end 1 of range [0, 0] as the pivot.",
    "ピボットを store=0 に置く。ピボットの確定位置が分かった。": "Place the pivot at store=0. The pivot's final position is now known.",
    "store が target 0 と一致。答えは 1。": "store matches target 0. The answer is 1.",
    "k=4 番目に小さい要素（0 始まりで index 3）を探す。": "Find the k=4th smallest element (index 3 in 0-based).",
    "範囲 [0, 4] の右端 3 をピボットにする。": "Use the right end 3 of range [0, 4] as the pivot.",
    "i=0 の値 3 を pivot 3 と比べる。": "Compare the value 3 at i=0 with pivot 3.",
    "3 <= 3 なので store=0 と交換し、store を進める。": "Since 3 <= 3, swap with store=0 and advance store.",
    "i=1 の値 2 を pivot 3 と比べる。": "Compare the value 2 at i=1 with pivot 3.",
    "2 <= 3 なので store=1 と交換し、store を進める。": "Since 2 <= 3, swap with store=1 and advance store.",
    "i=2 の値 1 を pivot 3 と比べる。": "Compare the value 1 at i=2 with pivot 3.",
    "1 <= 3 なので store=2 と交換し、store を進める。": "Since 1 <= 3, swap with store=2 and advance store.",
    "i=3 の値 2 を pivot 3 と比べる。": "Compare the value 2 at i=3 with pivot 3.",
    "2 <= 3 なので store=3 と交換し、store を進める。": "Since 2 <= 3, swap with store=3 and advance store.",
    "ピボットを store=4 に置く。ピボットの確定位置が分かった。": "Place the pivot at store=4. The pivot's final position is now known.",
    "store 4 > target 3 なので左側だけ探す。": "Since store 4 > target 3, search only the left side.",
    "i=0 の値 3 を pivot 2 と比べる。": "Compare the value 3 at i=0 with pivot 2.",
    "i=1 の値 2 を pivot 2 と比べる。": "Compare the value 2 at i=1 with pivot 2.",
    "2 <= 2 なので store=0 と交換し、store を進める。": "Since 2 <= 2, swap with store=0 and advance store.",
    "i=2 の値 1 を pivot 2 と比べる。": "Compare the value 1 at i=2 with pivot 2.",
    "1 <= 2 なので store=1 と交換し、store を進める。": "Since 1 <= 2, swap with store=1 and advance store.",
    "store 2 < target 3 なので右側だけ探す。": "Since store 2 < target 3, search only the right side.",
    "範囲 [3, 3] の右端 3 をピボットにする。": "Use the right end 3 of range [3, 3] as the pivot.",
    "store が target 3 と一致。答えは 3。": "store matches target 3. The answer is 3.",
    "store 1 < target 3 なので右側だけ探す。": "Since store 1 < target 3, search only the right side.",
    "範囲 [2, 3] の右端 5 をピボットにする。": "Use the right end 5 of range [2, 3] as the pivot.",
    "i=2 の値 5 を pivot 5 と比べる。": "Compare the value 5 at i=2 with pivot 5.",
    "5 <= 5 なので store=2 と交換し、store を進める。": "Since 5 <= 5, swap with store=2 and advance store.",
    "store が target 3 と一致。答えは 5。": "store matches target 3. The answer is 5."
  },
  "details": {
    "store の左は pivot 以下、右は pivot より大きい（この分割方式の場合）。": "The left of store is <= pivot, and the right is > pivot (for this partition scheme)."
  }
}
