import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Z Algorithm lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Z Algorithm",
  "summary": "For each position, compute how many characters match the prefix, reusing a known match range (the Z-box).",
  "pattern": "Z Algorithm — prefix match length array",
  "problem": "For each index i in a string s, you want to know how many characters s[i..] shares with the prefix of s. Return an array z of length n. Define z[0] as 0.",
  "inputSpec": "Input one string (lowercase English letters assumed). Example: aabxaab",
  "outputSpec": "Return the Z array as comma-separated values. z[0] is 0.",
  "constraints": [
    "1 ≤ string length ≤ 10^5 (examples in this lesson are short)",
    "z[0] is defined as 0",
    "Comparisons are character equality only"
  ],
  "applicability": [
    "You want the prefix match length at every position of a string.",
    "You want to solve pattern search as \"pattern + $ + text\".",
    "You want to reduce comparisons by reusing a previous match range."
  ],
  "counterexamples": [
    "If you only need a comparison at one position, preprocessing may not be worth the cost.",
    "If you need to search for multiple patterns at the same time, a different structure is a better fit.",
    "It cannot be used for problems that measure edit distance rather than character equality."
  ],
  "insight": "Inside an interval [l, r) that is already known to match the prefix, you can reuse the z value of the corresponding earlier position. You only need to compare the characters that fall outside the box.",
  "pitfalls": [
    "Setting z[0] to the string length would split the implementation into cases, so in this lesson it is fixed to 0.",
    "The initial value is min(r-i, z[i-l]); you cannot use it past the end of the box.",
    "After extending with while, update l and r only when the match range extends to the right."
  ],
  "tags": [
    "Z Algorithm",
    "String",
    "Preprocessing"
  ],
  "presets": [
    "Basic",
    "Same character",
    "Repetition"
  ],
  "cases": [
    "Basic",
    "Same character",
    "1 character",
    "Repetition"
  ],
  "complexityNote": "r only increases, so the total number of character comparisons stays linear.",
  "bruteForceName": "Compare from the start at every position",
  "bruteForce": "For each i, count the match length from the beginning. This wastes work on strings with many repetitions.",
  "steps": {
    "文字列 \"aabxaab\"（長さ 7）の Z 配列を作る。z[i] は s と s[i..] の先頭一致長。": "Build the Z array for the string \"aabxaab\" (length 7). z[i] is the prefix match length between s and s[i..].",
    "i=1 を処理する。現在の Z ボックスは [l=0, r=0)。": "Process i=1. The current Z-box is [l=0, r=0).",
    "s[0]='a' と s[1]='a' が一致するので z[1] を伸ばす。": "s[0]='a' and s[1]='a' match, so extend z[1].",
    "一致範囲が右に伸びたので Z ボックスを [l=1, r=2) に更新する。": "The match range extended to the right, so update the Z-box to [l=1, r=2).",
    "i=1 の結果は z[1] = 1。": "The result for i=1 is z[1] = 1.",
    "i=2 を処理する。現在の Z ボックスは [l=1, r=2)。": "Process i=2. The current Z-box is [l=1, r=2).",
    "i=2 の結果は z[2] = 0。": "The result for i=2 is z[2] = 0.",
    "i=3 を処理する。現在の Z ボックスは [l=1, r=2)。": "Process i=3. The current Z-box is [l=1, r=2).",
    "一致範囲が右に伸びたので Z ボックスを [l=3, r=3) に更新する。": "The match range extended to the right, so update the Z-box to [l=3, r=3).",
    "i=3 の結果は z[3] = 0。": "The result for i=3 is z[3] = 0.",
    "i=4 を処理する。現在の Z ボックスは [l=3, r=3)。": "Process i=4. The current Z-box is [l=3, r=3).",
    "s[0]='a' と s[4]='a' が一致するので z[4] を伸ばす。": "s[0]='a' and s[4]='a' match, so extend z[4].",
    "s[1]='a' と s[5]='a' が一致するので z[4] を伸ばす。": "s[1]='a' and s[5]='a' match, so extend z[4].",
    "s[2]='b' と s[6]='b' が一致するので z[4] を伸ばす。": "s[2]='b' and s[6]='b' match, so extend z[4].",
    "一致範囲が右に伸びたので Z ボックスを [l=4, r=7) に更新する。": "The match range extended to the right, so update the Z-box to [l=4, r=7).",
    "i=4 の結果は z[4] = 3。": "The result for i=4 is z[4] = 3.",
    "i=5 を処理する。現在の Z ボックスは [l=4, r=7)。": "Process i=5. The current Z-box is [l=4, r=7).",
    "i がボックス内なので初期値を min(r-i, z[i-l]) = min(2, 1) = 1 にする。": "i is inside the box, so set the initial value to min(r-i, z[i-l]) = min(2, 1) = 1.",
    "i=5 の結果は z[5] = 1。": "The result for i=5 is z[5] = 1.",
    "i=6 を処理する。現在の Z ボックスは [l=4, r=7)。": "Process i=6. The current Z-box is [l=4, r=7).",
    "i がボックス内なので初期値を min(r-i, z[i-l]) = min(1, 0) = 0 にする。": "i is inside the box, so set the initial value to min(r-i, z[i-l]) = min(1, 0) = 0.",
    "i=6 の結果は z[6] = 0。": "The result for i=6 is z[6] = 0.",
    "Z 配列は [0, 1, 0, 0, 3, 1, 0]。": "The Z array is [0, 1, 0, 0, 3, 1, 0].",
    "文字列 \"aaaaa\"（長さ 5）の Z 配列を作る。z[i] は s と s[i..] の先頭一致長。": "Build the Z array for the string \"aaaaa\" (length 5). z[i] is the prefix match length between s and s[i..].",
    "s[1]='a' と s[2]='a' が一致するので z[1] を伸ばす。": "s[1]='a' and s[2]='a' match, so extend z[1].",
    "s[2]='a' と s[3]='a' が一致するので z[1] を伸ばす。": "s[2]='a' and s[3]='a' match, so extend z[1].",
    "s[3]='a' と s[4]='a' が一致するので z[1] を伸ばす。": "s[3]='a' and s[4]='a' match, so extend z[1].",
    "一致範囲が右に伸びたので Z ボックスを [l=1, r=5) に更新する。": "The match range extended to the right, so update the Z-box to [l=1, r=5).",
    "i=1 の結果は z[1] = 4。": "The result for i=1 is z[1] = 4.",
    "i=2 を処理する。現在の Z ボックスは [l=1, r=5)。": "Process i=2. The current Z-box is [l=1, r=5).",
    "i がボックス内なので初期値を min(r-i, z[i-l]) = min(3, 4) = 3 にする。": "i is inside the box, so set the initial value to min(r-i, z[i-l]) = min(3, 4) = 3.",
    "i=2 の結果は z[2] = 3。": "The result for i=2 is z[2] = 3.",
    "i=3 を処理する。現在の Z ボックスは [l=1, r=5)。": "Process i=3. The current Z-box is [l=1, r=5).",
    "i がボックス内なので初期値を min(r-i, z[i-l]) = min(2, 3) = 2 にする。": "i is inside the box, so set the initial value to min(r-i, z[i-l]) = min(2, 3) = 2.",
    "i=3 の結果は z[3] = 2。": "The result for i=3 is z[3] = 2.",
    "i=4 を処理する。現在の Z ボックスは [l=1, r=5)。": "Process i=4. The current Z-box is [l=1, r=5).",
    "i がボックス内なので初期値を min(r-i, z[i-l]) = min(1, 2) = 1 にする。": "i is inside the box, so set the initial value to min(r-i, z[i-l]) = min(1, 2) = 1.",
    "i=4 の結果は z[4] = 1。": "The result for i=4 is z[4] = 1.",
    "Z 配列は [0, 4, 3, 2, 1]。": "The Z array is [0, 4, 3, 2, 1].",
    "文字列 \"abacabac\"（長さ 8）の Z 配列を作る。z[i] は s と s[i..] の先頭一致長。": "Build the Z array for the string \"abacabac\" (length 8). z[i] is the prefix match length between s and s[i..].",
    "一致範囲が右に伸びたので Z ボックスを [l=1, r=1) に更新する。": "The match range extended to the right, so update the Z-box to [l=1, r=1).",
    "i=1 の結果は z[1] = 0。": "The result for i=1 is z[1] = 0.",
    "i=2 を処理する。現在の Z ボックスは [l=1, r=1)。": "Process i=2. The current Z-box is [l=1, r=1).",
    "s[0]='a' と s[2]='a' が一致するので z[2] を伸ばす。": "s[0]='a' and s[2]='a' match, so extend z[2].",
    "一致範囲が右に伸びたので Z ボックスを [l=2, r=3) に更新する。": "The match range extended to the right, so update the Z-box to [l=2, r=3).",
    "i=2 の結果は z[2] = 1。": "The result for i=2 is z[2] = 1.",
    "i=3 を処理する。現在の Z ボックスは [l=2, r=3)。": "Process i=3. The current Z-box is [l=2, r=3).",
    "i=4 を処理する。現在の Z ボックスは [l=2, r=3)。": "Process i=4. The current Z-box is [l=2, r=3).",
    "s[1]='b' と s[5]='b' が一致するので z[4] を伸ばす。": "s[1]='b' and s[5]='b' match, so extend z[4].",
    "s[2]='a' と s[6]='a' が一致するので z[4] を伸ばす。": "s[2]='a' and s[6]='a' match, so extend z[4].",
    "s[3]='c' と s[7]='c' が一致するので z[4] を伸ばす。": "s[3]='c' and s[7]='c' match, so extend z[4].",
    "一致範囲が右に伸びたので Z ボックスを [l=4, r=8) に更新する。": "The match range extended to the right, so update the Z-box to [l=4, r=8).",
    "i=4 の結果は z[4] = 4。": "The result for i=4 is z[4] = 4.",
    "i=5 を処理する。現在の Z ボックスは [l=4, r=8)。": "Process i=5. The current Z-box is [l=4, r=8).",
    "i がボックス内なので初期値を min(r-i, z[i-l]) = min(3, 0) = 0 にする。": "i is inside the box, so set the initial value to min(r-i, z[i-l]) = min(3, 0) = 0.",
    "i=5 の結果は z[5] = 0。": "The result for i=5 is z[5] = 0.",
    "i=6 を処理する。現在の Z ボックスは [l=4, r=8)。": "Process i=6. The current Z-box is [l=4, r=8).",
    "i=6 の結果は z[6] = 1。": "The result for i=6 is z[6] = 1.",
    "i=7 を処理する。現在の Z ボックスは [l=4, r=8)。": "Process i=7. The current Z-box is [l=4, r=8).",
    "i=7 の結果は z[7] = 0。": "The result for i=7 is z[7] = 0.",
    "Z 配列は [0, 0, 1, 0, 4, 0, 1, 0]。": "The Z array is [0, 0, 1, 0, 4, 0, 1, 0].",
    "文字列 \"z\"（長さ 1）の Z 配列を作る。z[i] は s と s[i..] の先頭一致長。": "Build the Z array for the string \"z\" (length 1). z[i] is the prefix match length between s and s[i..].",
    "Z 配列は [0]。": "The Z array is [0]."
  },
  "details": {
    "対応する位置 i-l=1 の結果を再利用できる。": "We can reuse the result of the corresponding position i-l=1.",
    "対応する位置 i-l=2 の結果を再利用できる。": "We can reuse the result of the corresponding position i-l=2.",
    "対応する位置 i-l=3 の結果を再利用できる。": "We can reuse the result of the corresponding position i-l=3."
  }
}
