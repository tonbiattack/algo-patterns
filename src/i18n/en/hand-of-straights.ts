import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Hand of Straights lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Hand of Straights",
  "summary": "Count the cards, and repeatedly form a group of groupSize consecutive cards starting from the smallest remaining card to determine if it is possible.",
  "pattern": "Greedy (consume consecutive runs from the minimum)",
  "problem": "Given an integer array hand and an integer groupSize, return true if hand can be divided into groups of exactly groupSize consecutive integers, otherwise false.",
  "inputSpec": "Line 1: an integer array of cards (comma-separated). Line 2: groupSize (integer). Example: 1,2,3,6,2,3,4,7,8 / 3",
  "outputSpec": "Return 'true' if it can be divided, otherwise 'false'.",
  "constraints": [
    "1 <= hand.length <= 14 (for illustration)",
    "0 <= hand[i] <= 20",
    "1 <= groupSize <= 14"
  ],
  "applicability": [
    "When you want to determine whether the cards can be split into consecutive sequences of the same size.",
    "When it can be justified to greedily build groups starting from the smallest remaining element.",
    "When you can manage counts with a frequency map."
  ],
  "counterexamples": [
    "If consecutive is not required (just same-size partitioning), it is a different problem.",
    "If groupSize is variable and you need to find an optimal partition, this greedy approach cannot be used as-is.",
    "If the number range is very wide and the cost of managing distinct kinds dominates, implementation tricks are needed."
  ],
  "insight": "The smallest remaining card x has no smaller card, so it must be the start of some group. Therefore the greedy strategy of consuming x, x+1, ..., x+groupSize-1 in the needed amounts starting at x is correct. If you run short along the way, it is impossible.",
  "pitfalls": [
    "If hand.length is not divisible by groupSize, return false immediately.",
    "Process from the smallest card (starting from the largest breaks the starting-point condition).",
    "When the same value appears multiple times, you must consume need copies at once."
  ],
  "tags": [
    "greedy",
    "hash-map",
    "sorting"
  ],
  "presets": [
    "Basic (true)",
    "Impossible (false)",
    "One by one"
  ],
  "cases": [
    "Basic (true)",
    "Impossible (false)",
    "One by one",
    "Same value into different groups"
  ],
  "complexityNote": "Sorting (or ordering the distinct kinds) and the count map dominate.",
  "bruteForceName": "Try all permutations",
  "bruteForce": "Trying every permutation to see whether it can be cut into consecutive groups is unrealistic.",
  "steps": {
    "手札を確認する。枚数 9 が groupSize 3 で割り切れないと、そもそも分割できない。": "Check the hand. If the count 9 is not divisible by groupSize 3, it cannot be divided at all.",
    "各カードの枚数を数える（カウントマップ）。小さいカードから順にグループの先頭にする。": "Count how many of each card there are (count map). Use smaller cards as group heads in order.",
    "カード 1 が 1 枚残っている。1 を先頭とする長さ 3 のグループを 1 組作る必要がある。": "1 copy of card 1 remains. We need to form 1 group of length 3 starting with 1.",
    "カード 1 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 1: 1 → 0.",
    "カード 2 を 1 枚消費: 2 → 1。": "Consume 1 copy of card 2: 2 → 1.",
    "カード 3 を 1 枚消費: 2 → 1。": "Consume 1 copy of card 3: 2 → 1.",
    "カード 2 が 1 枚残っている。2 を先頭とする長さ 3 のグループを 1 組作る必要がある。": "1 copy of card 2 remains. We need to form 1 group of length 3 starting with 2.",
    "カード 2 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 2: 1 → 0.",
    "カード 3 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 3: 1 → 0.",
    "カード 4 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 4: 1 → 0.",
    "カード 3 は残り 0 枚。すでに使い切っているのでスキップ。": "0 copies of card 3 remain. It is already used up, so skip.",
    "カード 4 は残り 0 枚。すでに使い切っているのでスキップ。": "0 copies of card 4 remain. It is already used up, so skip.",
    "カード 6 が 1 枚残っている。6 を先頭とする長さ 3 のグループを 1 組作る必要がある。": "1 copy of card 6 remains. We need to form 1 group of length 3 starting with 6.",
    "カード 6 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 6: 1 → 0.",
    "カード 7 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 7: 1 → 0.",
    "カード 8 を 1 枚消費: 1 → 0。": "Consume 1 copy of card 8: 1 → 0.",
    "カード 7 は残り 0 枚。すでに使い切っているのでスキップ。": "0 copies of card 7 remain. It is already used up, so skip.",
    "カード 8 は残り 0 枚。すでに使い切っているのでスキップ。": "0 copies of card 8 remain. It is already used up, so skip.",
    "すべてのカードを連続グループに分けられた。答えは true。": "All cards could be divided into consecutive groups. The answer is true.",
    "手札を確認する。枚数 5 が groupSize 4 で割り切れないと、そもそも分割できない。": "Check the hand. If the count 5 is not divisible by groupSize 4, it cannot be divided at all.",
    "枚数が割り切れないので false。": "The count is not divisible, so false.",
    "手札を確認する。枚数 3 が groupSize 1 で割り切れないと、そもそも分割できない。": "Check the hand. If the count 3 is not divisible by groupSize 1, it cannot be divided at all.",
    "カード 1 が 1 枚残っている。1 を先頭とする長さ 1 のグループを 1 組作る必要がある。": "1 copy of card 1 remains. We need to form 1 group of length 1 starting with 1.",
    "カード 2 が 1 枚残っている。2 を先頭とする長さ 1 のグループを 1 組作る必要がある。": "1 copy of card 2 remains. We need to form 1 group of length 1 starting with 2.",
    "カード 3 が 1 枚残っている。3 を先頭とする長さ 1 のグループを 1 組作る必要がある。": "1 copy of card 3 remains. We need to form 1 group of length 1 starting with 3.",
    "手札を確認する。枚数 4 が groupSize 2 で割り切れないと、そもそも分割できない。": "Check the hand. If the count 4 is not divisible by groupSize 2, it cannot be divided at all.",
    "カード 1 が 1 枚残っている。1 を先頭とする長さ 2 のグループを 1 組作る必要がある。": "1 copy of card 1 remains. We need to form 1 group of length 2 starting with 1.",
    "カード 2 が 1 枚残っている。2 を先頭とする長さ 2 のグループを 1 組作る必要がある。": "1 copy of card 2 remains. We need to form 1 group of length 2 starting with 2."
  },
  "details": {}
}
