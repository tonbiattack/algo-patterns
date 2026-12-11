import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the longest-repeating-character-replacement lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Longest Repeating Character Replacement",
  "summary": "Maintain a sliding window and shrink the left edge when (window length - maximum frequency in window) exceeds k.",
  "pattern": "Window + maximum frequency",
  "problem": "You are given a string s and an integer k. You may replace at most k characters with any other character. Return the length of the longest substring that consists of the same character.",
  "inputSpec": "Format: \"string | k\". Example: AABABBA | 1",
  "outputSpec": "Return the maximum length that satisfies the condition as an integer.",
  "constraints": [
    "1 ≤ s.length ≤ 10^5",
    "s consists of English letters",
    "0 ≤ k ≤ s.length"
  ],
  "applicability": [
    "You can expand and shrink while maintaining a condition over a contiguous subsequence (window).",
    "There is a monotonicity: when the window becomes invalid, moving the left end forward makes it valid again."
  ],
  "counterexamples": [
    "If operations other than replacement, such as deletion/insertion, are involved, the condition formula changes.",
    "This window cannot be used for problems that handle subsequences (not contiguous)."
  ],
  "insight": "If we keep the most frequent character in the window and replace the remaining (window length - maxCount) characters, we can make the whole window the same character. The window is valid as long as this required number of replacements is at most k.",
  "pitfalls": [
    "Even if maxCount is not strictly decreased when shrinking, it only works in the direction of loosening the condition, so it does not affect the best update (this standard implementation).",
    "Do not mix up the order of decrementing counts and advancing left."
  ],
  "tags": [
    "string",
    "sliding-window",
    "hash-map"
  ],
  "presets": [
    "Basic",
    "k=2",
    "All same"
  ],
  "cases": [
    "Basic",
    "k=2",
    "No replacement needed"
  ],
  "complexityNote": "If the character set is English letters, counts has constant size.",
  "bruteForceName": "Try every interval and count frequencies",
  "bruteForce": "Count frequencies for every substring and check whether it can be made valid by replacements.",
  "steps": {
    "left=0, maxCount=0, best=0。右端を伸ばしながら窓内の最大頻度文字を基準にする。": "left=0, maxCount=0, best=0. Expand the right end while using the most frequent character in the window as the baseline.",
    "right=0 ('A') を追加。count['A']=1、maxCount=1。": "Add right=0 ('A'). count['A']=1, maxCount=1.",
    "現在の有効な窓 [0, 0] 長さ=1。best=1。": "Current valid window [0, 0], length=1. best=1.",
    "right=1 ('A') を追加。count['A']=2、maxCount=2。": "Add right=1 ('A'). count['A']=2, maxCount=2.",
    "現在の有効な窓 [0, 1] 長さ=2。best=2。": "Current valid window [0, 1], length=2. best=2.",
    "right=2 ('B') を追加。count['B']=1、maxCount=2。": "Add right=2 ('B'). count['B']=1, maxCount=2.",
    "現在の有効な窓 [0, 2] 長さ=3。best=3。": "Current valid window [0, 2], length=3. best=3.",
    "right=3 ('A') を追加。count['A']=3、maxCount=3。": "Add right=3 ('A'). count['A']=3, maxCount=3.",
    "現在の有効な窓 [0, 3] 長さ=4。best=4。": "Current valid window [0, 3], length=4. best=4.",
    "right=4 ('B') を追加。count['B']=2、maxCount=3。": "Add right=4 ('B'). count['B']=2, maxCount=3.",
    "窓サイズ 5 - maxCount 3 > k(1)。left=0 ('A') を外して縮める。": "Window size 5 - maxCount 3 > k(1). Remove left=0 ('A') and shrink.",
    "現在の有効な窓 [1, 4] 長さ=4。best=4。": "Current valid window [1, 4], length=4. best=4.",
    "right=5 ('B') を追加。count['B']=3、maxCount=3。": "Add right=5 ('B'). count['B']=3, maxCount=3.",
    "窓サイズ 5 - maxCount 3 > k(1)。left=1 ('A') を外して縮める。": "Window size 5 - maxCount 3 > k(1). Remove left=1 ('A') and shrink.",
    "現在の有効な窓 [2, 5] 長さ=4。best=4。": "Current valid window [2, 5], length=4. best=4.",
    "right=6 ('A') を追加。count['A']=2、maxCount=3。": "Add right=6 ('A'). count['A']=2, maxCount=3.",
    "窓サイズ 5 - maxCount 3 > k(1)。left=2 ('B') を外して縮める。": "Window size 5 - maxCount 3 > k(1). Remove left=2 ('B') and shrink.",
    "現在の有効な窓 [3, 6] 長さ=4。best=4。": "Current valid window [3, 6], length=4. best=4.",
    "走査完了。置換 1 回以内で作れる同一文字列の最長長さは 4。": "Scan complete. The longest same-character string that can be made with at most 1 replacement has length 4.",
    "right=1 ('B') を追加。count['B']=1、maxCount=1。": "Add right=1 ('B'). count['B']=1, maxCount=1.",
    "right=2 ('A') を追加。count['A']=2、maxCount=2。": "Add right=2 ('A'). count['A']=2, maxCount=2.",
    "right=3 ('B') を追加。count['B']=2、maxCount=2。": "Add right=3 ('B'). count['B']=2, maxCount=2.",
    "走査完了。置換 2 回以内で作れる同一文字列の最長長さは 4。": "Scan complete. The longest same-character string that can be made with at most 2 replacements has length 4.",
    "right=2 ('A') を追加。count['A']=3、maxCount=3。": "Add right=2 ('A'). count['A']=3, maxCount=3.",
    "right=3 ('A') を追加。count['A']=4、maxCount=4。": "Add right=3 ('A'). count['A']=4, maxCount=4.",
    "走査完了。置換 0 回以内で作れる同一文字列の最長長さは 4。": "Scan complete. The longest same-character string that can be made with at most 0 replacements has length 4."
  },
  "details": {}
}
