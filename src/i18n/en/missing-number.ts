import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the missing number lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Missing Number",
  "summary": "XOR all indices from 0 to n together with all array values, and the paired numbers cancel out, leaving only the missing number.",
  "pattern": "XOR — Cancel Indices and Values",
  "problem": "You are given an array nums of length n containing n numbers from 0 to n with exactly one missing. Find the missing number.",
  "inputSpec": "A number sequence (comma-separated, an array from 0 to n with one value missing)",
  "outputSpec": "The missing number",
  "constraints": [
    "n = nums.length",
    "0 ≤ nums[i] ≤ n",
    "All values in nums are unique"
  ],
  "applicability": [
    "You want to pair and cancel the full range 0..n against the array values",
    "You can use the XOR property \"the same value cancels out (a ^ a = 0)\"",
    "You want to keep extra memory to a constant amount"
  ],
  "counterexamples": [
    "If two or more numbers are missing, XOR alone cannot narrow it down to one",
    "If the range is not 0..n but scattered values, this pairing does not apply"
  ],
  "insight": "Initialize missing to n, then XOR i and nums[i] for each i. Every number in 0..n appears exactly twice, either on the \"index side\" or the \"value side\", and only the missing number appears once. XOR cancels the pairs and leaves the missing number.",
  "pitfalls": [
    "Forgetting to initialize missing to n gives a wrong answer when n is the missing value",
    "You can also solve it with sums (n*(n+1)/2 - sum), but watch for overflow. XOR is a bitwise operation and safe",
    "The key point is to XOR both the index i and the value nums[i]"
  ],
  "tags": [
    "Bit Manipulation",
    "XOR",
    "Array"
  ],
  "presets": [
    "Basic (3,0,1)",
    "0 is missing",
    "Last is missing"
  ],
  "cases": [
    "Basic (3,0,1)",
    "0 is missing",
    "Last is missing",
    "Only one element [0]"
  ],
  "complexityNote": "Scan the array once, with only a constant number of variables.",
  "bruteForceName": "Check existence each time",
  "bruteForce": "For each value from 0 to n, linearly search whether it exists in the array. Simple, but it becomes a double loop.",
  "steps": {
    "missing を n = 3 で初期化する": "Initialize missing to n = 3",
    "i = 0, nums[0] = 3 を見る": "Look at i = 0, nums[0] = 3",
    "missing = 3 ^ 0 ^ 3 = 0": "missing = 3 ^ 0 ^ 3 = 0",
    "i = 1, nums[1] = 0 を見る": "Look at i = 1, nums[1] = 0",
    "missing = 0 ^ 1 ^ 0 = 1": "missing = 0 ^ 1 ^ 0 = 1",
    "i = 2, nums[2] = 1 を見る": "Look at i = 2, nums[2] = 1",
    "missing = 1 ^ 2 ^ 1 = 2": "missing = 1 ^ 2 ^ 1 = 2",
    "残った missing = 2 が欠けている数": "The remaining missing = 2 is the missing number",
    "i = 0, nums[0] = 1 を見る": "Look at i = 0, nums[0] = 1",
    "missing = 3 ^ 0 ^ 1 = 2": "missing = 3 ^ 0 ^ 1 = 2",
    "i = 1, nums[1] = 2 を見る": "Look at i = 1, nums[1] = 2",
    "missing = 2 ^ 1 ^ 2 = 1": "missing = 2 ^ 1 ^ 2 = 1",
    "i = 2, nums[2] = 3 を見る": "Look at i = 2, nums[2] = 3",
    "missing = 1 ^ 2 ^ 3 = 0": "missing = 1 ^ 2 ^ 3 = 0",
    "残った missing = 0 が欠けている数": "The remaining missing = 0 is the missing number",
    "i = 0, nums[0] = 0 を見る": "Look at i = 0, nums[0] = 0",
    "missing = 3 ^ 0 ^ 0 = 3": "missing = 3 ^ 0 ^ 0 = 3",
    "i = 1, nums[1] = 1 を見る": "Look at i = 1, nums[1] = 1",
    "missing = 3 ^ 1 ^ 1 = 3": "missing = 3 ^ 1 ^ 1 = 3",
    "i = 2, nums[2] = 2 を見る": "Look at i = 2, nums[2] = 2",
    "missing = 3 ^ 2 ^ 2 = 3": "missing = 3 ^ 2 ^ 2 = 3",
    "残った missing = 3 が欠けている数": "The remaining missing = 3 is the missing number",
    "missing を n = 2 で初期化する": "Initialize missing to n = 2",
    "missing = 2 ^ 0 ^ 0 = 2": "missing = 2 ^ 0 ^ 0 = 2",
    "missing = 2 ^ 1 ^ 1 = 2": "missing = 2 ^ 1 ^ 1 = 2",
    "missing を n = 1 で初期化する": "Initialize missing to n = 1",
    "missing = 1 ^ 0 ^ 1 = 0": "missing = 1 ^ 0 ^ 1 = 0"
  },
  "details": {
    "0..n のうち n は添字として現れないので、最初に missing に入れておく。": "n in 0..n never appears as an index, so put it into missing at the start.",
    "XOR は同じ値を2回かけると 0 になる。対になった数は消える。": "XORing the same value twice gives 0. Paired numbers cancel out."
  }
}
