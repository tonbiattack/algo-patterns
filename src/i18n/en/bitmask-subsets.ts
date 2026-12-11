import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Bitmask Subsets lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Subsets with a Bitmask",
  "summary": "Represent each choice among n elements as a single integer from 0 to 2ⁿ−1, and enumerate subsets by inspecting each bit.",
  "pattern": "Bitmask enumeration",
  "problem": "You are given n distinct integers. Enumerate all subsets (including the empty set). The order of subsets and the order of elements within each subset must follow the order of the original array.",
  "inputSpec": "A sequence of numbers (1 to 4 items, each value 1 to 9, no duplicates)",
  "outputSpec": "All subsets (e.g. [] [1] [2] [1, 2])",
  "constraints": [
    "1 ≤ n ≤ 4",
    "Values have no duplicates",
    "The empty set is also a subset"
  ],
  "applicability": [
    "n is small (up to around 20) so you can try all 2ⁿ possibilities.",
    "The two choices include/exclude can be mapped to bits of an integer.",
    "You can extract \"was the i-th element chosen?\" with bit operations on the mask."
  ],
  "counterexamples": [
    "When n exceeds 20, 2ⁿ is not realistic (you need search ordering or pruning).",
    "If the same value appears more than once, the same subset appears multiple times, so deduplicate with a set or sort first and skip duplicates."
  ],
  "insight": "Choosing whether to include element i has 2 options. n independent binary choices can be represented by an n-bit integer. If you decide that element i is chosen when bit i of mask is 1, then counting from 0 to 2ⁿ−1 enumerates every subset exactly once.",
  "pitfalls": [
    "1 << n breaks due to sign issues when n is 31 or more (not a problem in this diagram's range).",
    "Mixing up the bit order of the mask and the array index order changes the displayed subset order.",
    "The empty set (mask = 0) is easy to forget."
  ],
  "tags": [
    "Bit Manipulation",
    "Exhaustive Search",
    "Subsets"
  ],
  "presets": [
    "1 item",
    "2 items",
    "3 items"
  ],
  "cases": [
    "1 item",
    "2 items",
    "3 items",
    "1 element"
  ],
  "complexityNote": "The output itself has 2ⁿ items, so it cannot be less than that.",
  "bruteForceName": "Recursively choose / not choose",
  "bruteForce": "Branch the recursion in two for each element. It is the same enumeration written recursively, and the bitmask version is its iterative form.",
  "steps": {
    "要素数は 3、部分集合は 2^3 = 8 通り": "There are 3 elements, so there are 2^3 = 8 subsets",
    "mask = 0（0b000）の部分集合を作る": "Build the subset for mask = 0 (0b000)",
    "0 ビット目を取り出す": "Extract bit 0",
    "1 ビット目を取り出す": "Extract bit 1",
    "2 ビット目を取り出す": "Extract bit 2",
    "mask = 1（0b001）の部分集合を作る": "Build the subset for mask = 1 (0b001)",
    "1 なので nums[0] = 1 を選ぶ": "The bit is 1, so choose nums[0] = 1",
    "mask = 2（0b010）の部分集合を作る": "Build the subset for mask = 2 (0b010)",
    "1 なので nums[1] = 2 を選ぶ": "The bit is 1, so choose nums[1] = 2",
    "mask = 3（0b011）の部分集合を作る": "Build the subset for mask = 3 (0b011)",
    "mask = 4（0b100）の部分集合を作る": "Build the subset for mask = 4 (0b100)",
    "1 なので nums[2] = 3 を選ぶ": "The bit is 1, so choose nums[2] = 3",
    "mask = 5（0b101）の部分集合を作る": "Build the subset for mask = 5 (0b101)",
    "mask = 6（0b110）の部分集合を作る": "Build the subset for mask = 6 (0b110)",
    "mask = 7（0b111）の部分集合を作る": "Build the subset for mask = 7 (0b111)",
    "8 通りの部分集合を列挙できた": "All 8 subsets have been enumerated",
    "要素数は 1、部分集合は 2^1 = 2 通り": "There is 1 element, so there are 2^1 = 2 subsets",
    "mask = 0（0b0）の部分集合を作る": "Build the subset for mask = 0 (0b0)",
    "mask = 1（0b1）の部分集合を作る": "Build the subset for mask = 1 (0b1)",
    "2 通りの部分集合を列挙できた": "All 2 subsets have been enumerated",
    "要素数は 2、部分集合は 2^2 = 4 通り": "There are 2 elements, so there are 2^2 = 4 subsets",
    "mask = 0（0b00）の部分集合を作る": "Build the subset for mask = 0 (0b00)",
    "mask = 1（0b01）の部分集合を作る": "Build the subset for mask = 1 (0b01)",
    "mask = 2（0b10）の部分集合を作る": "Build the subset for mask = 2 (0b10)",
    "mask = 3（0b11）の部分集合を作る": "Build the subset for mask = 3 (0b11)",
    "4 通りの部分集合を列挙できた": "All 4 subsets have been enumerated",
    "1 なので nums[0] = 9 を選ぶ": "The bit is 1, so choose nums[0] = 9"
  },
  "details": {}
}
