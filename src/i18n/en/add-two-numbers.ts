import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Add Two Numbers lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Add Two Numbers",
  "summary": "Traverse each digit in reverse order at the same time, put sum%10 into the result, and carry sum/10 to the next digit.",
  "pattern": "Carry",
  "problem": "You are given two non-negative integers, each represented as a list of digits in reverse order. Return their sum in the same form (a list of digits in reverse order).\n\nEach element is a single digit (0–9). There are no extra leading zeros (except the number 0 itself).",
  "inputSpec": "In the form \"list A | list B\". Each list lists the digits from the least significant digit first in reverse order, separated by commas/spaces. Example: 2,4,3 | 5,6,4 (represents 342 + 465 = 807)",
  "outputSpec": "Return the sum as a comma-separated list of digits in reverse order.",
  "constraints": [
    "Each list has length 1–10",
    "Each element is 0–9",
    "The most significant digit of the number (the last element in reverse order) is not 0 (except 0 itself)"
  ],
  "applicability": [
    "Problems that add digit by digit while propagating a carry.",
    "You want to traverse two sequences of possibly different lengths together and combine them."
  ],
  "counterexamples": [
    "If the digits are given in forward order (most significant first), you need reversal or a stack.",
    "You could convert to arbitrary-precision integers and add them, but if you must process the digit lists as given, this method is straightforward."
  ],
  "insight": "Same as pencil-and-paper addition. Add from the least significant digit; if the sum is 10 or more, carry 1. Because the lists are in reverse order, the traversal direction matches least-to-most significant digits, so you can scan once from the front. If lengths differ, treat the missing side as 0 and use the same loop.",
  "pitfalls": [
    "Do not forget the final carry (e.g. 5+5=10). Keep looping while carry > 0.",
    "When one side is shorter, treat it as 0 to avoid out-of-bounds access.",
    "Do not confuse the timing of updating carry (update it after pushing the digit)."
  ],
  "tags": [
    "linked-list",
    "math"
  ],
  "presets": [
    "Basic (342+465)",
    "Carry chain",
    "Different lengths"
  ],
  "cases": [
    "Basic",
    "Carry chain",
    "Different lengths",
    "Zero"
  ],
  "complexityNote": "N,M are the lengths of each list. You need space for the result list.",
  "bruteForceName": "Convert to integers and add",
  "bruteForce": "Convert the lists to numbers, add, and convert back. Breaks if values exceed the language’s integer range, so digit-by-digit processing is safer.",
  "steps": {
    "2つのリストは 1 の位から逆順に並んでいる。同じ桁位置を足し、繰り上がり carry を次へ渡す。": "The two lists are in reverse order starting from the ones place. Add the same digit positions and pass the carry to the next.",
    "i=0, j=0: 2 + 5 + carry(0) = 7。digit=7, carry=0。": "i=0, j=0: 2 + 5 + carry(0) = 7. digit=7, carry=0.",
    "i=1, j=1: 4 + 6 + carry(0) = 10。digit=0, carry=1。": "i=1, j=1: 4 + 6 + carry(0) = 10. digit=0, carry=1.",
    "i=2, j=2: 3 + 4 + carry(1) = 8。digit=8, carry=0。": "i=2, j=2: 3 + 4 + carry(1) = 8. digit=8, carry=0.",
    "全桁処理完了。結果: [7, 0, 8]。": "All digits processed. Result: [7, 0, 8].",
    "i=0, j=0: 9 + 1 + carry(0) = 10。digit=0, carry=1。": "i=0, j=0: 9 + 1 + carry(0) = 10. digit=0, carry=1.",
    "i=1, j=-: 9 + 0 + carry(1) = 10。digit=0, carry=1。": "i=1, j=-: 9 + 0 + carry(1) = 10. digit=0, carry=1.",
    "i=2, j=-: 9 + 0 + carry(1) = 10。digit=0, carry=1。": "i=2, j=-: 9 + 0 + carry(1) = 10. digit=0, carry=1.",
    "i=-, j=-: 0 + 0 + carry(1) = 1。digit=1, carry=0。": "i=-, j=-: 0 + 0 + carry(1) = 1. digit=1, carry=0.",
    "全桁処理完了。結果: [0, 0, 0, 1]。": "All digits processed. Result: [0, 0, 0, 1].",
    "全桁処理完了。結果: [0, 0, 1]。": "All digits processed. Result: [0, 0, 1].",
    "i=0, j=0: 0 + 0 + carry(0) = 0。digit=0, carry=0。": "i=0, j=0: 0 + 0 + carry(0) = 0. digit=0, carry=0.",
    "全桁処理完了。結果: [0]。": "All digits processed. Result: [0]."
  },
  "details": {
    "繰り上がりなし。": "No carry.",
    "10 以上なので 1 を次の桁へ繰り上げる。": "Since it is 10 or more, carry 1 to the next digit."
  }
}