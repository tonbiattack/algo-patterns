import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Rolling Hash lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Rolling Hash",
  "summary": "Update a string window's hash by removing the leading character and adding the trailing one, and only do a full comparison on hash matches.",
  "pattern": "Rolling Hash — window hash update",
  "problem": "We want to find the first position where pattern appears in text. Comparing the characters of each window from scratch is costly, so use a window hash to narrow down candidates. Return the first matching position (0-based), or -1 if there is none.",
  "inputSpec": "Format: \"text | pattern\". Example: abracadabra | cad",
  "outputSpec": "The starting position of the first match. -1 if none.",
  "constraints": [
    "1 ≤ pattern.length ≤ text.length ≤ 10^5 (examples in this lesson are short)",
    "Strings are assumed to be ASCII",
    "When hashes match, also confirm by comparing the strings"
  ],
  "applicability": [
    "When you want to compare fixed-length string windows many times.",
    "When you want to narrow full comparisons down to only hash-match candidates.",
    "When the window shifts by one character at a time, so incremental updates are effective."
  ],
  "counterexamples": [
    "If there is only one pattern and you only need a strict linear-time guarantee, KMP is also a strong choice.",
    "If you accept a hash match without a full comparison, a collision can cause a false positive.",
    "It cannot be used as-is for variable-length matching."
  ],
  "insight": "When you shift the window by one, only one character leaves and one enters. By subtracting the contribution of the leading character, multiplying the rest by base, and adding the trailing character, you can update the hash in O(1).",
  "pitfalls": [
    "Even if the hashes are equal, the strings may not be equal, so do a full comparison at the end.",
    "After subtraction, mod can become negative, so add mod and then take mod again.",
    "When removing the leading character, use power = base^(m-1). If the digit weight does not match, the result will be off."
  ],
  "tags": [
    "Rolling Hash",
    "String Search",
    "Hashing"
  ],
  "presets": [
    "Basic",
    "At start",
    "Not found"
  ],
  "cases": [
    "Basic",
    "At start",
    "Not found",
    "At end"
  ],
  "complexityNote": "Hash updates are O(1). A full comparison may be performed when there is a collision.",
  "bruteForceName": "Compare each window character by character",
  "bruteForce": "Compare m characters at each starting position. It does not reuse the overlap between windows.",
  "steps": {
    "base=131, mod=1000000007 を使う。先頭文字の重み power = base^(m-1) mod mod を作る。": "Use base=131, mod=1000000007. Compute the leading-character weight power = base^(m-1) mod mod.",
    "パターンのハッシュと最初の窓（text[0..2]）のハッシュを計算した。": "Computed the hash of the pattern and the hash of the first window (text[0..2]).",
    "位置 0 の窓 [0, 2] を調べる。まずハッシュを比較する。": "Examine the window [0, 2] at position 0. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 'a' を外し末尾 'a' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'a', add trailing 'a', and update the hash.",
    "位置 1 の窓 [1, 3] を調べる。まずハッシュを比較する。": "Examine the window [1, 3] at position 1. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 'b' を外し末尾 'c' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'b', add trailing 'c', and update the hash.",
    "位置 2 の窓 [2, 4] を調べる。まずハッシュを比較する。": "Examine the window [2, 4] at position 2. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 'r' を外し末尾 'a' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'r', add trailing 'a', and update the hash.",
    "位置 3 の窓 [3, 5] を調べる。まずハッシュを比較する。": "Examine the window [3, 5] at position 3. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 'a' を外し末尾 'd' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'a', add trailing 'd', and update the hash.",
    "位置 4 の窓 [4, 6] を調べる。まずハッシュを比較する。": "Examine the window [4, 6] at position 4. Compare the hashes first.",
    "ハッシュが一致し、文字列も一致。位置 4 で見つかった。": "The hashes match, and the strings also match. Found at position 4.",
    "パターンのハッシュと最初の窓（text[0..3]）のハッシュを計算した。": "Computed the hash of the pattern and the hash of the first window (text[0..3]).",
    "位置 0 の窓 [0, 3] を調べる。まずハッシュを比較する。": "Examine the window [0, 3] at position 0. Compare the hashes first.",
    "ハッシュが一致し、文字列も一致。位置 0 で見つかった。": "The hashes match, and the strings also match. Found at position 0.",
    "一致しないので窓を 1 つ右へ。先頭 'a' を外し末尾 'b' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'a', add trailing 'b', and update the hash.",
    "ハッシュが一致し、文字列も一致。位置 3 で見つかった。": "The hashes match, and the strings also match. Found at position 3.",
    "最後まで一致する窓は無かったので -1。": "No matching window was found until the end, so -1.",
    "一致しないので窓を 1 つ右へ。先頭 'm' を外し末尾 'i' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'm', add trailing 'i', and update the hash.",
    "位置 1 の窓 [1, 4] を調べる。まずハッシュを比較する。": "Examine the window [1, 4] at position 1. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 'i' を外し末尾 's' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'i', add trailing 's', and update the hash.",
    "位置 2 の窓 [2, 5] を調べる。まずハッシュを比較する。": "Examine the window [2, 5] at position 2. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 's' を外し末尾 's' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 's', add trailing 's', and update the hash.",
    "位置 3 の窓 [3, 6] を調べる。まずハッシュを比較する。": "Examine the window [3, 6] at position 3. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 's' を外し末尾 'i' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 's', add trailing 'i', and update the hash.",
    "位置 4 の窓 [4, 7] を調べる。まずハッシュを比較する。": "Examine the window [4, 7] at position 4. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 'i' を外し末尾 'p' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 'i', add trailing 'p', and update the hash.",
    "位置 5 の窓 [5, 8] を調べる。まずハッシュを比較する。": "Examine the window [5, 8] at position 5. Compare the hashes first.",
    "一致しないので窓を 1 つ右へ。先頭 's' を外し末尾 'p' を入れてハッシュを更新。": "No match, so move the window one step to the right. Remove leading 's', add trailing 'p', and update the hash.",
    "位置 6 の窓 [6, 9] を調べる。まずハッシュを比較する。": "Examine the window [6, 9] at position 6. Compare the hashes first.",
    "位置 7 の窓 [7, 10] を調べる。まずハッシュを比較する。": "Examine the window [7, 10] at position 7. Compare the hashes first.",
    "ハッシュが一致し、文字列も一致。位置 7 で見つかった。": "The hashes match, and the strings also match. Found at position 7."
  },
  "details": {}
}
