import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Longest Consecutive Sequence lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Longest Consecutive Sequence",
  "summary": "Find the length of the longest consecutive integer sequence from an unsorted array in O(n). Use a Set for existence checks and extend only from starting points.",
  "pattern": "Find chain starts with a Hash Set",
  "problem": "Given an unsorted integer array nums, return the length of the longest sequence of consecutive integers that can be formed by rearranging elements. The algorithm must run in O(n).",
  "inputSpec": "A sequence of integers separated by commas or spaces. Example: 100, 4, 200, 1, 3, 2",
  "outputSpec": "Return the length (integer) of the longest consecutive sequence.",
  "constraints": [
    "0 <= nums.length <= 10^5 (visualization input is up to 16 elements)",
    "-10^9 <= nums[i] <= 10^9"
  ],
  "applicability": [
    "When only value existence matters and the original order does not.",
    "When you want to avoid O(n log n) sorting.",
    "When you can determine \"consecutive\" by checking existence of adjacent values."
  ],
  "counterexamples": [
    "If the definition of consecutive is not \"difference of 1\" but some other condition, this start-point check does not apply.",
    "If the array is small and simplicity matters more, sorting and scanning is easier to read."
  ],
  "insight": "For each number x, if x-1 is not in the Set, then x can be the start of a consecutive sequence. By extending x+1, x+2... only from starts, each consecutive sequence is scanned only once, making the whole thing O(n).",
  "pitfalls": [
    "If you extend unconditionally from every element, you count the same sequence many times and get O(n^2).",
    "Duplicate elements do not affect the length, but if you don't convert to a Set, unnecessary checks increase.",
    "The answer for an empty array is 0."
  ],
  "tags": [
    "hash-set",
    "sequence",
    "array"
  ],
  "presets": [
    "Basic",
    "With duplicates",
    "Empty/Single"
  ],
  "cases": [
    "Basic",
    "With duplicates",
    "Single element"
  ],
  "complexityNote": "Building the Set takes O(n). Each element is visited at most once for the \"start check\" and at most once while extending a chain.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "配列から Set を作る。重複は消え、存在確認が O(1) になる。": "Build a Set from the array. Duplicates are removed and existence checks become O(1).",
    "x=100 を見る。x-1=99 が無ければここが連鎖の起点。": "Look at x=100. If x-1=99 is missing, this is the start of a chain.",
    "100 は起点。100, 101, ... と連続する値がある限り伸ばす。": "100 is a start. Extend while consecutive values 100, 101, ... exist.",
    "起点 100 の連鎖は長さ 1（100..100）。最長は 1。": "The chain starting at 100 has length 1 (100..100). The longest is 1.",
    "x=4 を見る。x-1=3 が無ければここが連鎖の起点。": "Look at x=4. If x-1=3 is missing, this is the start of a chain.",
    "3 があるので 4 は起点ではない。スキップして二重カウントを防ぐ。": "3 exists, so 4 is not a start. Skip it to avoid double counting.",
    "x=200 を見る。x-1=199 が無ければここが連鎖の起点。": "Look at x=200. If x-1=199 is missing, this is the start of a chain.",
    "200 は起点。200, 201, ... と連続する値がある限り伸ばす。": "200 is a start. Extend while consecutive values 200, 201, ... exist.",
    "起点 200 の連鎖は長さ 1（200..200）。最長は 1。": "The chain starting at 200 has length 1 (200..200). The longest is 1.",
    "x=1 を見る。x-1=0 が無ければここが連鎖の起点。": "Look at x=1. If x-1=0 is missing, this is the start of a chain.",
    "1 は起点。1, 2, ... と連続する値がある限り伸ばす。": "1 is a start. Extend while consecutive values 1, 2, ... exist.",
    "2 が存在するので連鎖を延長。現在の長さは 2。": "2 exists, so extend the chain. Current length is 2.",
    "3 が存在するので連鎖を延長。現在の長さは 3。": "3 exists, so extend the chain. Current length is 3.",
    "4 が存在するので連鎖を延長。現在の長さは 4。": "4 exists, so extend the chain. Current length is 4.",
    "起点 1 の連鎖は長さ 4（1..4）。最長は 4。": "The chain starting at 1 has length 4 (1..4). The longest is 4.",
    "x=3 を見る。x-1=2 が無ければここが連鎖の起点。": "Look at x=3. If x-1=2 is missing, this is the start of a chain.",
    "2 があるので 3 は起点ではない。スキップして二重カウントを防ぐ。": "2 exists, so 3 is not a start. Skip it to avoid double counting.",
    "x=2 を見る。x-1=1 が無ければここが連鎖の起点。": "Look at x=2. If x-1=1 is missing, this is the start of a chain.",
    "1 があるので 2 は起点ではない。スキップして二重カウントを防ぐ。": "1 exists, so 2 is not a start. Skip it to avoid double counting.",
    "走査完了。最長連鎖は 1 から長さ 4。": "Scan complete. The longest chain starts at 1 with length 4.",
    "x=0 を見る。x-1=-1 が無ければここが連鎖の起点。": "Look at x=0. If x-1=-1 is missing, this is the start of a chain.",
    "0 は起点。0, 1, ... と連続する値がある限り伸ばす。": "0 is a start. Extend while consecutive values 0, 1, ... exist.",
    "1 が存在するので連鎖を延長。現在の長さは 2。": "1 exists, so extend the chain. Current length is 2.",
    "2 が存在するので連鎖を延長。現在の長さは 3。": "2 exists, so extend the chain. Current length is 3.",
    "3 が存在するので連鎖を延長。現在の長さは 4。": "3 exists, so extend the chain. Current length is 4.",
    "4 が存在するので連鎖を延長。現在の長さは 5。": "4 exists, so extend the chain. Current length is 5.",
    "5 が存在するので連鎖を延長。現在の長さは 6。": "5 exists, so extend the chain. Current length is 6.",
    "6 が存在するので連鎖を延長。現在の長さは 7。": "6 exists, so extend the chain. Current length is 7.",
    "7 が存在するので連鎖を延長。現在の長さは 8。": "7 exists, so extend the chain. Current length is 8.",
    "8 が存在するので連鎖を延長。現在の長さは 9。": "8 exists, so extend the chain. Current length is 9.",
    "起点 0 の連鎖は長さ 9（0..8）。最長は 9。": "The chain starting at 0 has length 9 (0..8). The longest is 9.",
    "x=7 を見る。x-1=6 が無ければここが連鎖の起点。": "Look at x=7. If x-1=6 is missing, this is the start of a chain.",
    "6 があるので 7 は起点ではない。スキップして二重カウントを防ぐ。": "6 exists, so 7 is not a start. Skip it to avoid double counting.",
    "x=5 を見る。x-1=4 が無ければここが連鎖の起点。": "Look at x=5. If x-1=4 is missing, this is the start of a chain.",
    "4 があるので 5 は起点ではない。スキップして二重カウントを防ぐ。": "4 exists, so 5 is not a start. Skip it to avoid double counting.",
    "x=8 を見る。x-1=7 が無ければここが連鎖の起点。": "Look at x=8. If x-1=7 is missing, this is the start of a chain.",
    "7 があるので 8 は起点ではない。スキップして二重カウントを防ぐ。": "7 exists, so 8 is not a start. Skip it to avoid double counting.",
    "x=6 を見る。x-1=5 が無ければここが連鎖の起点。": "Look at x=6. If x-1=5 is missing, this is the start of a chain.",
    "5 があるので 6 は起点ではない。スキップして二重カウントを防ぐ。": "5 exists, so 6 is not a start. Skip it to avoid double counting.",
    "0 があるので 1 は起点ではない。スキップして二重カウントを防ぐ。": "0 exists, so 1 is not a start. Skip it to avoid double counting.",
    "走査完了。最長連鎖は 0 から長さ 9。": "Scan complete. The longest chain starts at 0 with length 9.",
    "x=9 を見る。x-1=8 が無ければここが連鎖の起点。": "Look at x=9. If x-1=8 is missing, this is the start of a chain.",
    "9 は起点。9, 10, ... と連続する値がある限り伸ばす。": "9 is a start. Extend while consecutive values 9, 10, ... exist.",
    "起点 9 の連鎖は長さ 1（9..9）。最長は 1。": "The chain starting at 9 has length 1 (9..9). The longest is 1.",
    "走査完了。最長連鎖は 9 から長さ 1。": "Scan complete. The longest chain starts at 9 with length 1."
  },
  "details": {}
}
