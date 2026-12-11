import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Next Permutation lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Next Permutation",
  "summary": "Find a pivot from the right, swap it, and reverse the suffix to produce the next lexicographic permutation.",
  "pattern": "Permutation — pivot and reversal",
  "problem": "Given an integer array nums representing a permutation (or arrangement), rearrange it into the next lexicographically greater arrangement. If no next arrangement exists, rearrange it into the smallest arrangement (ascending order). Return the resulting array.",
  "inputSpec": "Give an integer list as one comma-separated line. Example: 1, 2, 3",
  "outputSpec": "The next permutation (e.g. [1, 3, 2]). If it is the last one, the array rearranged into ascending order.",
  "constraints": [
    "1 ≤ nums.length ≤ 100 (up to 10 elements in the diagram)",
    "Elements are integers (duplicates are allowed)"
  ],
  "applicability": [
    "You want to generate the \"next arrangement\" in lexicographic order in place.",
    "You want to use it as one step of an algorithm that enumerates permutations one by one.",
    "You want to define the next lexicographic arrangement even when the arrangement contains duplicate elements."
  ],
  "counterexamples": [
    "If you just want one random permutation, Fisher-Yates shuffle is more appropriate.",
    "Keeping all permutations and sorting them wastes memory and time."
  ],
  "insight": "To make it the next one in lexicographic order, make it \"just a little larger\" as far to the right as possible. Scanning from the right, the first position i where the increasing order breaks is the pivot; swapping it with the \"smallest value greater than the pivot\" on the right and reversing the suffix gives the smallest possible increase.",
  "pitfalls": [
    "Scan for the pivot with \">=\" to skip descending runs. With \">\", duplicates can make it return the same permutation.",
    "After the swap, the suffix is guaranteed to be in descending order, so reversing it makes it ascending (the smallest).",
    "If there is no pivot (the whole array is descending), reverse the entire array to wrap back to the beginning."
  ],
  "tags": [
    "Array",
    "Permutation",
    "Lexicographic Order"
  ],
  "presets": [
    "Basic",
    "Wrap from the end",
    "With duplicates"
  ],
  "cases": [
    "Basic",
    "Wrap from the end",
    "Middle",
    "With duplicates"
  ],
  "complexityNote": "The scans and the reversal run at most a few times.",
  "bruteForceName": "Enumerate all permutations and find the next one",
  "bruteForce": "Generate all permutations, sort them, and return the one after the current arrangement. This is not practical even for slightly large n.",
  "steps": {
    "右端から見て、初めて「右より小さい」位置 i（ピボット）を探す。": "Scan from the right end and find the first position i (the pivot) that is \"smaller than its right neighbor\".",
    "ピボット i=1（値 2）が見つかった。ここを少しだけ大きくする。": "Found pivot i=1 (value 2). Make it just a little larger here.",
    "右端から pivot より大きい最小の要素 j=2（値 3）を探す。": "Scan from the right end to find the smallest element greater than the pivot, j=2 (value 3).",
    "pivot と nums[j] を交換する。": "Swap the pivot and nums[j].",
    "i+1 以降は降順になっているので、反転して最小の並び（辞書順で次）にする。": "Everything from i+1 onward is in descending order, so reverse it to get the smallest arrangement (the next in lexicographic order).",
    "尾部を反転した結果が次の順列。": "The result after reversing the suffix is the next permutation.",
    "i=1: nums[1]=2 >= nums[2]=1 なので、まだ降順。左へ進む。": "i=1: nums[1]=2 >= nums[2]=1, so it is still descending. Move left.",
    "i=0: nums[0]=3 >= nums[1]=2 なので、まだ降順。左へ進む。": "i=0: nums[0]=3 >= nums[1]=2, so it is still descending. Move left.",
    "ピボットが見つからない（全体が降順）。これは最後の順列なので、先頭に戻す。": "No pivot was found (the whole array is descending). This is the last permutation, so wrap back to the beginning.",
    "ピボット i=1（値 1）が見つかった。ここを少しだけ大きくする。": "Found pivot i=1 (value 1). Make it just a little larger here.",
    "右端から pivot より大きい最小の要素 j=2（値 5）を探す。": "Scan from the right end to find the smallest element greater than the pivot, j=2 (value 5).",
    "i=1: nums[1]=3 >= nums[2]=2 なので、まだ降順。左へ進む。": "i=1: nums[1]=3 >= nums[2]=2, so it is still descending. Move left.",
    "ピボット i=0（値 1）が見つかった。ここを少しだけ大きくする。": "Found pivot i=0 (value 1). Make it just a little larger here.",
    "右端から pivot より大きい最小の要素 j=2（値 2）を探す。": "Scan from the right end to find the smallest element greater than the pivot, j=2 (value 2)."
  },
  "details": {}
}
