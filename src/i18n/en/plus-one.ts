import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Plus One lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Plus One",
  "summary": "Represent a large non-negative integer as an array of digits, add 1 from the right end, and handle carries. A run of 9s becomes 0s, and a 1 appears at the front.",
  "pattern": "Digit carry",
  "problem": "You are given an array digits representing a non-negative integer. Each element is one digit (0-9) in order from the most significant digit, and there is no extra leading 0. Return the result of adding 1 to this integer in the same array format.",
  "inputSpec": "A comma-separated array of digits. Example: 1,2,3 (represents the integer 123)",
  "outputSpec": "Return the array of digits after adding 1, separated by spaces. Example: '1 2 4'.",
  "constraints": [
    "1 <= digits.length <= 100",
    "0 <= digits[i] <= 9",
    "The first element is not 0 (except when digits is [0])"
  ],
  "applicability": [
    "When you want to add to a large integer represented as an array.",
    "When carry processing from the right end (the idea of an adder) can be used."
  ],
  "counterexamples": [
    "Adding two arbitrary large integers requires general digit-by-digit addition (this problem fixes the addition to +1).",
    "This form cannot be used as-is for representations that include negative numbers or a decimal point."
  ],
  "insight": "If the rightmost digit is not 9, add 1 there and you are done. If it is 9, turn it into 0 and carry to the left. Only the case where every digit is 9 (e.g. 9,9,9) grows by one digit and becomes 1,0,0,0.",
  "pitfalls": [
    "Forgetting to add a 1 at the front in the all-9s case like 999.",
    "Leaving a digit that produced a carry as 10 instead of resetting it to 0.",
    "Scanning in the wrong direction instead of from right to left."
  ],
  "tags": [
    "array",
    "math",
    "carry"
  ],
  "presets": [
    "Basic",
    "Carry",
    "All 9s"
  ],
  "cases": [
    "Basic",
    "Trailing 9",
    "All 9s",
    "Only 0"
  ],
  "complexityNote": "It advances only while the carry continues from the right end. Aside from the result array, extra memory is constant.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "末尾（index 2）から左へ走査して +1 を処理する。": "Scan leftward from the end (index 2) and handle +1.",
    "i=2 を確認する。digits[2] = 3。": "Check i=2. digits[2] = 3.",
    "digits[2] は 9 未満なので +1 して 4 にする。繰り上がりは発生しない。": "digits[2] is less than 9, so add 1 to make it 4. No carry occurs.",
    "結果を返す: 1 2 4": "Return the result: 1 2 4",
    "i=2 を確認する。digits[2] = 9。": "Check i=2. digits[2] = 9.",
    "digits[2] は 9 だったので 0 にして繰り上がりを左へ伝える。": "digits[2] was 9, so set it to 0 and carry to the left.",
    "i=1 を確認する。digits[1] = 2。": "Check i=1. digits[1] = 2.",
    "digits[1] は 9 未満なので +1 して 3 にする。繰り上がりは発生しない。": "digits[1] is less than 9, so add 1 to make it 3. No carry occurs.",
    "結果を返す: 1 3 0": "Return the result: 1 3 0",
    "i=1 を確認する。digits[1] = 9。": "Check i=1. digits[1] = 9.",
    "digits[1] は 9 だったので 0 にして繰り上がりを左へ伝える。": "digits[1] was 9, so set it to 0 and carry to the left.",
    "i=0 を確認する。digits[0] = 9。": "Check i=0. digits[0] = 9.",
    "digits[0] は 9 だったので 0 にして繰り上がりを左へ伝える。": "digits[0] was 9, so set it to 0 and carry to the left.",
    "全桁が 9 だった。先頭に 1 を追加して桁が増える。": "All digits were 9. Add a 1 at the front and the number gains a digit.",
    "結果を返す: 1 0 0 0": "Return the result: 1 0 0 0",
    "末尾（index 0）から左へ走査して +1 を処理する。": "Scan leftward from the end (index 0) and handle +1.",
    "i=0 を確認する。digits[0] = 0。": "Check i=0. digits[0] = 0.",
    "digits[0] は 9 未満なので +1 して 1 にする。繰り上がりは発生しない。": "digits[0] is less than 9, so add 1 to make it 1. No carry occurs.",
    "結果を返す: 1": "Return the result: 1"
  },
  "details": {
    "9 + 1 = 10 なのでこの桁は 0、左の桁に +1 する。": "9 + 1 = 10, so this digit becomes 0 and we add 1 to the digit on the left."
  }
}
