import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Find the Duplicate Number lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Find The Duplicate Number",
  "summary": "View nums as a link i -> nums[i]; a duplicate creates a cycle. Use Floyd's tortoise and hare to find the cycle entrance (the duplicate value).",
  "pattern": "Cycle entrance with Floyd",
  "problem": "You are given an array nums with n+1 elements, where each value is in the range 1 to n. Exactly one number is duplicated (it may appear more than once). Without modifying the array and using O(1) extra memory, return that duplicate value.\n\nIf you treat nums[i] as the \"next index,\" it becomes a linked list, and because there is a duplicate, a cycle is formed. The entrance to the cycle is the duplicate value.",
  "inputSpec": "Enter numbers separated by commas/spaces. Length n+1, each value is 1 to n. Example: 1,3,4,2,2",
  "outputSpec": "Return the duplicated value.",
  "constraints": [
    "Array length is 2 to 12",
    "Each value is at least 1 and at most (array length - 1)",
    "At least one value is duplicated"
  ],
  "applicability": [
    "The value range fits the index range, so you can follow i -> nums[i].",
    "You want to find the duplicate with O(1) extra memory without modifying the array."
  ],
  "counterexamples": [
    "If the value range does not correspond to indices, this linked interpretation cannot be used.",
    "For the general case with multiple different duplicates, a different method is needed.",
    "If modifying the array is allowed, other solutions such as sign marking are also possible."
  ],
  "insight": "Because values are 1..n, following \"next\" always stays within range, and since n+1 nodes point into n exits, a cycle must exist. When two nodes point to the same value x, x becomes the entrance. Phase 1 of Floyd finds a meeting point inside the cycle, and phase 2 identifies the entrance (the duplicate value).",
  "pitfalls": [
    "Phase 1 is equivalent to a do-while (advance once first, because they start the same).",
    "In phase 2, move fast one step at a time as well (do not keep it at 2 steps).",
    "Index 0 is not pointed to by any value (values are 1..n), so it can be used as the start."
  ],
  "tags": [
    "array",
    "two-pointers",
    "floyd"
  ],
  "presets": [
    "Basic",
    "Duplicate near front",
    "Same value many times"
  ],
  "cases": [
    "Basic",
    "Near front",
    "All same",
    "3 duplicated"
  ],
  "complexityNote": "N is the array length. Only two pointers.",
  "bruteForceName": "Check with sorting or a set",
  "bruteForce": "Sorting and comparing neighbors uses O(1) extra memory but modifies the array. A set avoids modification but uses O(N) memory.",
  "steps": {
    "配列を「index から nums[index] へ進む」リンク付きリストとみなす。重複があるので閉路ができ、その入口が重複値。": "View the array as a linked list that goes \"from index to nums[index].\" Because there is a duplicate, a cycle forms, and its entrance is the duplicate value.",
    "フェーズ1（合流点探し） step 1: slow = nums[slow] -> 1, fast = nums[nums[fast前]] 的に2歩 -> 3。": "Phase 1 (find meeting point) step 1: slow = nums[slow] -> 1, fast moves 2 steps like nums[nums[fast before]] -> 3.",
    "フェーズ1（合流点探し） step 2: slow = nums[slow] -> 3, fast = nums[nums[fast前]] 的に2歩 -> 4。": "Phase 1 (find meeting point) step 2: slow = nums[slow] -> 3, fast moves 2 steps like nums[nums[fast before]] -> 4.",
    "フェーズ1（合流点探し） step 3: slow = nums[slow] -> 2, fast = nums[nums[fast前]] 的に2歩 -> 4。": "Phase 1 (find meeting point) step 3: slow = nums[slow] -> 2, fast moves 2 steps like nums[nums[fast before]] -> 4.",
    "フェーズ1（合流点探し） step 4: slow = nums[slow] -> 4, fast = nums[nums[fast前]] 的に2歩 -> 4。": "Phase 1 (find meeting point) step 4: slow = nums[slow] -> 4, fast moves 2 steps like nums[nums[fast before]] -> 4.",
    "slow == fast == 4 で合流。閉路の中で出会った。": "They meet at slow == fast == 4. They met inside the cycle.",
    "フェーズ2: slow を先頭(0)に戻し、fast はそのまま。両方 1 歩ずつ進めると閉路の入口で再び合流する。": "Phase 2: reset slow to the start (0) and keep fast where it is. Moving both 1 step at a time makes them meet again at the cycle entrance.",
    "フェーズ2 step 1: slow -> 1, fast -> 2。": "Phase 2 step 1: slow -> 1, fast -> 2.",
    "フェーズ2 step 2: slow -> 3, fast -> 4。": "Phase 2 step 2: slow -> 3, fast -> 4.",
    "フェーズ2 step 3: slow -> 2, fast -> 2。": "Phase 2 step 3: slow -> 2, fast -> 2.",
    "合流点 2 が閉路の入口 = 重複する数。答えは 2。": "Meeting point 2 is the cycle entrance = the duplicate number. The answer is 2.",
    "フェーズ1（合流点探し） step 1: slow = nums[slow] -> 3, fast = nums[nums[fast前]] 的に2歩 -> 4。": "Phase 1 (find meeting point) step 1: slow = nums[slow] -> 3, fast moves 2 steps like nums[nums[fast before]] -> 4.",
    "フェーズ1（合流点探し） step 2: slow = nums[slow] -> 4, fast = nums[nums[fast前]] 的に2歩 -> 3。": "Phase 1 (find meeting point) step 2: slow = nums[slow] -> 4, fast moves 2 steps like nums[nums[fast before]] -> 3.",
    "フェーズ1（合流点探し） step 3: slow = nums[slow] -> 2, fast = nums[nums[fast前]] 的に2歩 -> 2。": "Phase 1 (find meeting point) step 3: slow = nums[slow] -> 2, fast moves 2 steps like nums[nums[fast before]] -> 2.",
    "slow == fast == 2 で合流。閉路の中で出会った。": "They meet at slow == fast == 2. They met inside the cycle.",
    "フェーズ2 step 1: slow -> 3, fast -> 3。": "Phase 2 step 1: slow -> 3, fast -> 3.",
    "合流点 3 が閉路の入口 = 重複する数。答えは 3。": "Meeting point 3 is the cycle entrance = the duplicate number. The answer is 3.",
    "フェーズ1（合流点探し） step 1: slow = nums[slow] -> 2, fast = nums[nums[fast前]] 的に2歩 -> 2。": "Phase 1 (find meeting point) step 1: slow = nums[slow] -> 2, fast moves 2 steps like nums[nums[fast before]] -> 2.",
    "フェーズ2 step 1: slow -> 2, fast -> 2。": "Phase 2 step 1: slow -> 2, fast -> 2.",
    "フェーズ2 step 1: slow -> 1, fast -> 4。": "Phase 2 step 1: slow -> 1, fast -> 4.",
    "フェーズ2 step 2: slow -> 3, fast -> 3。": "Phase 2 step 2: slow -> 3, fast -> 3."
  },
  "details": {
    "各値は 1..4 なので必ずどこかへ進む。": "Each value is 1..4, so it always moves somewhere."
  }
}
