import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Coordinate Compression lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Coordinate Compression",
  "summary": "Keep only the order of values and replace them with rank numbers with no duplicates.",
  "pattern": "Coordinate Compression — ranking",
  "problem": "Even if scores jump like 100, 5, 100, 20, sometimes only the order is enough. Given an integer list values, return the list where each value is replaced by its \"rank in ascending order (0-based)\". The same value gets the same number.",
  "inputSpec": "Enter a comma-separated list of integers. Example: 100, 5, 100, 20",
  "outputSpec": "A comma-separated list of compressed rank numbers for each element.",
  "constraints": [
    "1 ≤ number of elements ≤ 10^5 (examples here are short)",
    "Values are integers (negatives allowed)",
    "Same value → same number"
  ],
  "applicability": [
    "The value range is wide but you only need the order.",
    "You want to use them as indices in arrays or a Fenwick tree.",
    "You want to rank values after collapsing duplicates."
  ],
  "counterexamples": [
    "If you need the value differences themselves (distances or amounts), compression loses them.",
    "If values already fit in 0..n-1, compression is unnecessary.",
    "If you only need frequencies, a frequency table is enough."
  ],
  "insight": "The sorted list with duplicates removed is a dictionary from \"value → rank\". Looking up each original value in that dictionary replaces large jumps while preserving which values are larger.",
  "pitfalls": [
    "If you do not remove duplicates, the same value gets different numbers and the order is broken.",
    "Sort in ascending order. Descending order reverses the meaning of the numbers.",
    "Do not change the order of the original array; only replace values with numbers."
  ],
  "tags": [
    "Coordinate Compression",
    "Sorting",
    "Hash"
  ],
  "presets": [
    "Basic",
    "With negatives",
    "Already small"
  ],
  "cases": [
    "Basic",
    "With negatives",
    "Single element",
    "All same values"
  ],
  "complexityNote": "Sorting after deduplication dominates. The replacement itself is O(n).",
  "bruteForceName": "Count how many values are smaller each time",
  "bruteForce": "For each element check others to build ranks. Correct but repeats many comparisons.",
  "steps": {
    "入力は [100, 5, 100, 20]。重複を除いて昇順に並べると座標の順番が作れる。": "Input is [100, 5, 100, 20]. After removing duplicates and sorting ascending, the coordinate order is built.",
    "重複を除いた昇順列は [5, 20, 100]。この並びが圧縮後の番号になる。": "The ascending list without duplicates is [5, 20, 100]. This order becomes the compressed numbers.",
    "sorted[0] = 5 に番号 0 を割り当てる。": "Assign number 0 to sorted[0] = 5.",
    "sorted[1] = 20 に番号 1 を割り当てる。": "Assign number 1 to sorted[1] = 20.",
    "sorted[2] = 100 に番号 2 を割り当てる。": "Assign number 2 to sorted[2] = 100.",
    "values[0] = 100 は番号 2 に置き換わる。": "values[0] = 100 is replaced by number 2.",
    "values[1] = 5 は番号 0 に置き換わる。": "values[1] = 5 is replaced by number 0.",
    "values[2] = 100 は番号 2 に置き換わる。": "values[2] = 100 is replaced by number 2.",
    "values[3] = 20 は番号 1 に置き換わる。": "values[3] = 20 is replaced by number 1.",
    "圧縮結果は [2, 0, 2, 1]。大小関係は元のまま。": "The compressed result is [2, 0, 2, 1]. The order is preserved.",
    "入力は [3, -2, 3, 0]。重複を除いて昇順に並べると座標の順番が作れる。": "Input is [3, -2, 3, 0]. After removing duplicates and sorting ascending, the coordinate order is built.",
    "重複を除いた昇順列は [-2, 0, 3]。この並びが圧縮後の番号になる。": "The ascending list without duplicates is [-2, 0, 3]. This order becomes the compressed numbers.",
    "sorted[0] = -2 に番号 0 を割り当てる。": "Assign number 0 to sorted[0] = -2.",
    "sorted[1] = 0 に番号 1 を割り当てる。": "Assign number 1 to sorted[1] = 0.",
    "sorted[2] = 3 に番号 2 を割り当てる。": "Assign number 2 to sorted[2] = 3.",
    "values[0] = 3 は番号 2 に置き換わる。": "values[0] = 3 is replaced by number 2.",
    "values[1] = -2 は番号 0 に置き換わる。": "values[1] = -2 is replaced by number 0.",
    "values[2] = 3 は番号 2 に置き換わる。": "values[2] = 3 is replaced by number 2.",
    "values[3] = 0 は番号 1 に置き換わる。": "values[3] = 0 is replaced by number 1.",
    "入力は [2, 0, 1, 2]。重複を除いて昇順に並べると座標の順番が作れる。": "Input is [2, 0, 1, 2]. After removing duplicates and sorting ascending, the coordinate order is built.",
    "重複を除いた昇順列は [0, 1, 2]。この並びが圧縮後の番号になる。": "The ascending list without duplicates is [0, 1, 2]. This order becomes the compressed numbers.",
    "sorted[0] = 0 に番号 0 を割り当てる。": "Assign number 0 to sorted[0] = 0.",
    "sorted[1] = 1 に番号 1 を割り当てる。": "Assign number 1 to sorted[1] = 1.",
    "sorted[2] = 2 に番号 2 を割り当てる。": "Assign number 2 to sorted[2] = 2.",
    "values[0] = 2 は番号 2 に置き換わる。": "values[0] = 2 is replaced by number 2.",
    "values[1] = 0 は番号 0 に置き換わる。": "values[1] = 0 is replaced by number 0.",
    "values[2] = 1 は番号 1 に置き換わる。": "values[2] = 1 is replaced by number 1.",
    "values[3] = 2 は番号 2 に置き換わる。": "values[3] = 2 is replaced by number 2.",
    "圧縮結果は [2, 0, 1, 2]。大小関係は元のまま。": "The compressed result is [2, 0, 1, 2]. The order is preserved.",
    "入力は [42]。重複を除いて昇順に並べると座標の順番が作れる。": "Input is [42]. After removing duplicates and sorting ascending, the coordinate order is built.",
    "重複を除いた昇順列は [42]。この並びが圧縮後の番号になる。": "The ascending list without duplicates is [42]. This order becomes the compressed numbers.",
    "sorted[0] = 42 に番号 0 を割り当てる。": "Assign number 0 to sorted[0] = 42.",
    "values[0] = 42 は番号 0 に置き換わる。": "values[0] = 42 is replaced by number 0.",
    "圧縮結果は [0]。大小関係は元のまま。": "The compressed result is [0]. The order is preserved.",
    "入力は [7, 7, 7]。重複を除いて昇順に並べると座標の順番が作れる。": "Input is [7, 7, 7]. After removing duplicates and sorting ascending, the coordinate order is built.",
    "重複を除いた昇順列は [7]。この並びが圧縮後の番号になる。": "The ascending list without duplicates is [7]. This order becomes the compressed numbers.",
    "sorted[0] = 7 に番号 0 を割り当てる。": "Assign number 0 to sorted[0] = 7.",
    "values[0] = 7 は番号 0 に置き換わる。": "values[0] = 7 is replaced by number 0.",
    "values[1] = 7 は番号 0 に置き換わる。": "values[1] = 7 is replaced by number 0.",
    "values[2] = 7 は番号 0 に置き換わる。": "values[2] = 7 is replaced by number 0.",
    "圧縮結果は [0, 0, 0]。大小関係は元のまま。": "The compressed result is [0, 0, 0]. The order is preserved."
  },
  "details": {}
}
