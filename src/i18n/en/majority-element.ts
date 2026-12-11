import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the majority element lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Majority Element (Boyer-Moore)",
  "summary": "Repeatedly cancel votes to leave the element that appears more than half the time, in one pass with constant memory.",
  "pattern": "Boyer-Moore — voting",
  "problem": "An integer array nums of length n is guaranteed to contain exactly one element that appears more than n/2 times (the majority element). Return that element. Think of a way to solve it without keeping a counting table.",
  "inputSpec": "Give an integer sequence in one line, comma-separated. Use input where a majority element exists. Example: 2, 2, 1, 1, 1, 2, 2",
  "outputSpec": "The majority element (an integer).",
  "constraints": [
    "1 ≤ nums.length ≤ 5*10^4 (up to 15 elements in the diagram)",
    "A majority element always exists",
    "Elements are integers (negatives allowed)"
  ],
  "applicability": [
    "It is guaranteed that some value appears more than half of the total.",
    "You want to avoid holding a hash map of counts and use only O(1) memory.",
    "You want to decide in a single pass, like a stream."
  ],
  "counterexamples": [
    "If a majority element is not guaranteed to exist, you need a second pass to verify that the remaining candidate is really a majority.",
    "An extension like \"list all elements appearing more than n/3 times\" needs a variant that keeps 2 candidates."
  ],
  "insight": "The majority element still remains even if you cancel it one-to-one against all other elements. If the value is the same as the candidate, add a vote; if different, subtract a vote; when it reaches 0, replace the candidate. The candidate left at the end is the majority element.",
  "pitfalls": [
    "When count is 0, replace the candidate first.",
    "In the general case where a majority does not exist, this single pass alone does not guarantee correctness.",
    "\"Exactly half\" is not a majority (this problem states more than n/2)."
  ],
  "tags": [
    "Boyer-Moore",
    "Array",
    "Voting"
  ],
  "presets": [
    "Basic",
    "Almost the same value",
    "1 element"
  ],
  "cases": [
    "Basic",
    "Different value",
    "1 element",
    "Contains negatives"
  ],
  "complexityNote": "Only the candidate and a counter are kept.",
  "bruteForceName": "Count with a hash map",
  "bruteForce": "Count occurrences of each value and return the maximum. Easy to understand, but needs memory proportional to the number of distinct elements.",
  "steps": {
    "候補 candidate と票数 count を初期化する。": "Initialize the candidate and the vote count.",
    "nums[0] = 2 を見る。": "Look at nums[0] = 2.",
    "count が 0 なので候補を 2 に入れ替える。": "count is 0, so replace the candidate with 2.",
    "value が candidate と同じなので count を +1 して 1。": "The value is the same as candidate, so increment count by +1 to 1.",
    "nums[1] = 2 を見る。": "Look at nums[1] = 2.",
    "value が candidate と同じなので count を +1 して 2。": "The value is the same as candidate, so increment count by +1 to 2.",
    "nums[2] = 1 を見る。": "Look at nums[2] = 1.",
    "value が candidate と違うので count を -1 して 1（相殺）。": "The value differs from candidate, so decrement count by -1 to 1 (cancellation).",
    "nums[3] = 1 を見る。": "Look at nums[3] = 1.",
    "value が candidate と違うので count を -1 して 0（相殺）。": "The value differs from candidate, so decrement count by -1 to 0 (cancellation).",
    "nums[4] = 1 を見る。": "Look at nums[4] = 1.",
    "count が 0 なので候補を 1 に入れ替える。": "count is 0, so replace the candidate with 1.",
    "nums[5] = 2 を見る。": "Look at nums[5] = 2.",
    "nums[6] = 2 を見る。": "Look at nums[6] = 2.",
    "最後に残った candidate = 2 が過半数要素。": "The candidate left at the end, 2, is the majority element.",
    "nums[0] = 3 を見る。": "Look at nums[0] = 3.",
    "count が 0 なので候補を 3 に入れ替える。": "count is 0, so replace the candidate with 3.",
    "nums[1] = 3 を見る。": "Look at nums[1] = 3.",
    "nums[2] = 4 を見る。": "Look at nums[2] = 4.",
    "nums[3] = 3 を見る。": "Look at nums[3] = 3.",
    "nums[4] = 3 を見る。": "Look at nums[4] = 3.",
    "value が candidate と同じなので count を +1 して 3。": "The value is the same as candidate, so increment count by +1 to 3.",
    "最後に残った candidate = 3 が過半数要素。": "The candidate left at the end, 3, is the majority element.",
    "nums[0] = 9 を見る。": "Look at nums[0] = 9.",
    "count が 0 なので候補を 9 に入れ替える。": "count is 0, so replace the candidate with 9.",
    "最後に残った candidate = 9 が過半数要素。": "The candidate left at the end, 9, is the majority element.",
    "nums[0] = -1 を見る。": "Look at nums[0] = -1.",
    "count が 0 なので候補を -1 に入れ替える。": "count is 0, so replace the candidate with -1.",
    "nums[1] = -1 を見る。": "Look at nums[1] = -1.",
    "nums[2] = 2 を見る。": "Look at nums[2] = 2.",
    "nums[3] = -1 を見る。": "Look at nums[3] = -1.",
    "最後に残った candidate = -1 が過半数要素。": "The candidate left at the end, -1, is the majority element."
  },
  "details": {}
}
