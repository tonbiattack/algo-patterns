import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "3Sum",
  summary:
    "Sort the array, fix one element, and search the rest with two pointers. Skip duplicates to enumerate triplets whose sum is 0.",
  pattern: "Sort + Two Pointers",
  problem:
    "Given an integer array nums, find all triplets [nums[i], nums[j], nums[k]] whose sum is 0 (i, j, k are distinct). Duplicate solutions are not allowed.",
  inputSpec:
    "A list of integers separated by commas or spaces. Example: -1, 0, 1, 2, -1, -4",
  outputSpec:
    "Return a JSON array of triplets whose sum is 0 (each triplet in ascending order, no duplicates).",
  constraints: [
    "3 <= nums.length <= 3000 (visualization input is up to 12 elements)",
    "-10^5 <= nums[i] <= 10^5",
  ],
  applicability: [
    "You want to enumerate triplets that satisfy a sum condition.",
    "After sorting, it can be reduced to a form solvable by a linear two-pointer scan.",
  ],
  counterexamples: [
    "If you only need an existence check rather than all triplets, you can stop early.",
    "It works similarly for an arbitrary target sum other than 0, but you would parameterize the target.",
  ],
  insight:
    "Once sorted, fixing one element turns the rest into a \"pair with sum -nums[i]\" problem. You can scan all candidates just by narrowing the left and right pointers, and skipping equal values naturally removes duplicate solutions.",
  pitfalls: [
    "If you do not skip duplicates at i, l, and r, the same triplet is produced many times.",
    "When the sum is 0, you must move both l and r.",
  ],
  tags: ["two-pointers", "sorting", "array"],
  presets: ["Basic", "No solution", "All zeros"],
  cases: ["Basic", "No solution", "All zeros"],
  complexityNote:
    "Sorting is O(n log n) plus an O(n) two-pointer scan for each i. Extra space besides the output is constant.",
  bruteForceName: "",
  bruteForce: "",
  steps: {
    "配列をソートする: [-4, -1, -1, 0, 1, 2]。重複スキップと2ポインタが使える。":
      "Sort the array: [-4, -1, -1, 0, 1, 2]. This enables duplicate skipping and two pointers.",
    "i=0 (値 -4) を固定。l=1, r=5 で2ポインタ探索。":
      "Fix i=0 (value -4). Search with two pointers l=1, r=5.",
    "sum = -4 + -1 + 2 = -3。": "sum = -4 + -1 + 2 = -3.",
    "sum < 0 なので l を右へ進めて合計を大きくする。":
      "sum < 0, so move l to the right to increase the sum.",
    "sum = -4 + 0 + 2 = -2。": "sum = -4 + 0 + 2 = -2.",
    "sum = -4 + 1 + 2 = -1。": "sum = -4 + 1 + 2 = -1.",
    "i=1 (値 -1) を固定。l=2, r=5 で2ポインタ探索。":
      "Fix i=1 (value -1). Search with two pointers l=2, r=5.",
    "sum = -1 + -1 + 2 = 0。": "sum = -1 + -1 + 2 = 0.",
    "合計 0。三つ組 [-1, -1, 2] を記録。":
      "Sum is 0. Record the triplet [-1, -1, 2].",
    "同じ値の重複を飛ばして l を進め r を戻す。":
      "Skip duplicate values, advance l, and move r back.",
    "sum = -1 + 0 + 1 = 0。": "sum = -1 + 0 + 1 = 0.",
    "合計 0。三つ組 [-1, 0, 1] を記録。":
      "Sum is 0. Record the triplet [-1, 0, 1].",
    "i=2 の値 -1 は直前と同じ。重複をスキップ。":
      "The value -1 at i=2 is the same as the previous one. Skip the duplicate.",
    "i=3 (値 0) を固定。l=4, r=5 で2ポインタ探索。":
      "Fix i=3 (value 0). Search with two pointers l=4, r=5.",
    "sum = 0 + 1 + 2 = 3。": "sum = 0 + 1 + 2 = 3.",
    "sum > 0 なので r を左へ戻して合計を小さくする。":
      "sum > 0, so move r to the left to decrease the sum.",
    "探索完了。2 件の三つ組が見つかった。":
      "Search complete. 2 triplets were found.",
    "配列をソートする: [0, 1, 1]。重複スキップと2ポインタが使える。":
      "Sort the array: [0, 1, 1]. This enables duplicate skipping and two pointers.",
    "i=0 (値 0) を固定。l=1, r=2 で2ポインタ探索。":
      "Fix i=0 (value 0). Search with two pointers l=1, r=2.",
    "sum = 0 + 1 + 1 = 2。": "sum = 0 + 1 + 1 = 2.",
    "探索完了。0 件の三つ組が見つかった。":
      "Search complete. 0 triplets were found.",
    "配列をソートする: [0, 0, 0, 0]。重複スキップと2ポインタが使える。":
      "Sort the array: [0, 0, 0, 0]. This enables duplicate skipping and two pointers.",
    "i=0 (値 0) を固定。l=1, r=3 で2ポインタ探索。":
      "Fix i=0 (value 0). Search with two pointers l=1, r=3.",
    "sum = 0 + 0 + 0 = 0。": "sum = 0 + 0 + 0 = 0.",
    "合計 0。三つ組 [0, 0, 0] を記録。":
      "Sum is 0. Record the triplet [0, 0, 0].",
    "i=1 の値 0 は直前と同じ。重複をスキップ。":
      "The value 0 at i=1 is the same as the previous one. Skip the duplicate.",
    "探索完了。1 件の三つ組が見つかった。":
      "Search complete. 1 triplet was found.",
    "配列をソートする: [0, 0, 0]。重複スキップと2ポインタが使える。":
      "Sort the array: [0, 0, 0]. This enables duplicate skipping and two pointers.",
  },
  details: {},
};

