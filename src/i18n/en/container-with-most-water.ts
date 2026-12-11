import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Container With Most Water lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Container With Most Water",
  "summary": "Narrow two pointers from both ends, move the lower one, and update the maximum area.",
  "pattern": "Two Pointers",
  "problem": "You are given a height array height. When choosing two lines to form a container that holds water, return the maximum amount of water (area) that can be stored. The area is (j-i) * min(height[i], height[j]).",
  "inputSpec": "A list of integers separated by commas or spaces. Example: 1, 8, 6, 2, 5, 4, 8, 3, 7",
  "outputSpec": "Return the maximum area (integer).",
  "constraints": [
    "2 <= height.length <= 10^5 (visualization input is up to 15 elements)",
    "0 <= height[i] <= 10^4"
  ],
  "applicability": [
    "When you want to maximize a quantity determined by left and right boundaries.",
    "When the gain/loss of moving one side can be argued monotonically."
  ],
  "counterexamples": [
    "It cannot be used as-is for a 2D problem where the base is irregular rather than height.",
    "If the metric is different, such as the sum or minimum within an interval, another method is needed."
  ],
  "insight": "The width always decreases when the pointers move inward. Therefore, the only case where the area might increase is when you \"raise the lower height.\" Even if you move the higher side, min stays the same or goes down while only the width decreases, so moving the lower side is safe.",
  "pitfalls": [
    "If you move the higher side, you may miss the optimal solution (the proof is the greedy method that moves only the lower side).",
    "The order of min and width in the area calculation does not matter, but the update check is done at every step."
  ],
  "tags": [
    "two-pointers",
    "array",
    "greedy"
  ],
  "presets": [
    "Basic",
    "Minimum",
    "Mountain"
  ],
  "cases": [
    "Basic",
    "Minimum",
    "Mountain"
  ],
  "complexityNote": "Each element is passed over at most once until the left and right pointers meet.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "左右の端 l=0, r=8 から始める。面積 = 幅 * min(height[l], height[r])。": "Start from both ends l=0, r=8. Area = width * min(height[l], height[r]).",
    "幅=8, 高さ=min(1,7)=1 なので面積=8。": "Width=8, height=min(1,7)=1, so area=8.",
    "面積 8 が最大を更新。best=8 (l=0, r=8)。": "Area 8 updates the maximum. best=8 (l=0, r=8).",
    "左の高さ 1 < 右の高さ 7。低い方の l を右へ動かす。": "Left height 1 < right height 7. Move the lower one, l, to the right.",
    "次の組み合わせ l=1, r=8 を調べる。": "Check the next pair l=1, r=8.",
    "幅=7, 高さ=min(8,7)=7 なので面積=49。": "Width=7, height=min(8,7)=7, so area=49.",
    "面積 49 が最大を更新。best=49 (l=1, r=8)。": "Area 49 updates the maximum. best=49 (l=1, r=8).",
    "右の高さ 7 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 7 <= left height 8. Move the lower one, r, to the left.",
    "次の組み合わせ l=1, r=7 を調べる。": "Check the next pair l=1, r=7.",
    "幅=6, 高さ=min(8,3)=3 なので面積=18。": "Width=6, height=min(8,3)=3, so area=18.",
    "右の高さ 3 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 3 <= left height 8. Move the lower one, r, to the left.",
    "次の組み合わせ l=1, r=6 を調べる。": "Check the next pair l=1, r=6.",
    "幅=5, 高さ=min(8,8)=8 なので面積=40。": "Width=5, height=min(8,8)=8, so area=40.",
    "右の高さ 8 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 8 <= left height 8. Move the lower one, r, to the left.",
    "次の組み合わせ l=1, r=5 を調べる。": "Check the next pair l=1, r=5.",
    "幅=4, 高さ=min(8,4)=4 なので面積=16。": "Width=4, height=min(8,4)=4, so area=16.",
    "右の高さ 4 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 4 <= left height 8. Move the lower one, r, to the left.",
    "次の組み合わせ l=1, r=4 を調べる。": "Check the next pair l=1, r=4.",
    "幅=3, 高さ=min(8,5)=5 なので面積=15。": "Width=3, height=min(8,5)=5, so area=15.",
    "右の高さ 5 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 5 <= left height 8. Move the lower one, r, to the left.",
    "次の組み合わせ l=1, r=3 を調べる。": "Check the next pair l=1, r=3.",
    "幅=2, 高さ=min(8,2)=2 なので面積=4。": "Width=2, height=min(8,2)=2, so area=4.",
    "右の高さ 2 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 2 <= left height 8. Move the lower one, r, to the left.",
    "次の組み合わせ l=1, r=2 を調べる。": "Check the next pair l=1, r=2.",
    "幅=1, 高さ=min(8,6)=6 なので面積=6。": "Width=1, height=min(8,6)=6, so area=6.",
    "右の高さ 6 <= 左の高さ 8。低い方の r を左へ動かす。": "Right height 6 <= left height 8. Move the lower one, r, to the left.",
    "ポインタが交差した。最大面積は 49 (index 1, 8)。": "The pointers crossed. The maximum area is 49 (index 1, 8).",
    "左右の端 l=0, r=1 から始める。面積 = 幅 * min(height[l], height[r])。": "Start from both ends l=0, r=1. Area = width * min(height[l], height[r]).",
    "幅=1, 高さ=min(1,1)=1 なので面積=1。": "Width=1, height=min(1,1)=1, so area=1.",
    "面積 1 が最大を更新。best=1 (l=0, r=1)。": "Area 1 updates the maximum. best=1 (l=0, r=1).",
    "右の高さ 1 <= 左の高さ 1。低い方の r を左へ動かす。": "Right height 1 <= left height 1. Move the lower one, r, to the left.",
    "ポインタが交差した。最大面積は 1 (index 0, 1)。": "The pointers crossed. The maximum area is 1 (index 0, 1).",
    "左右の端 l=0, r=6 から始める。面積 = 幅 * min(height[l], height[r])。": "Start from both ends l=0, r=6. Area = width * min(height[l], height[r]).",
    "幅=6, 高さ=min(2,9)=2 なので面積=12。": "Width=6, height=min(2,9)=2, so area=12.",
    "面積 12 が最大を更新。best=12 (l=0, r=6)。": "Area 12 updates the maximum. best=12 (l=0, r=6).",
    "左の高さ 2 < 右の高さ 9。低い方の l を右へ動かす。": "Left height 2 < right height 9. Move the lower one, l, to the right.",
    "幅=5, 高さ=min(3,9)=3 なので面積=15。": "Width=5, height=min(3,9)=3, so area=15.",
    "面積 15 が最大を更新。best=15 (l=1, r=6)。": "Area 15 updates the maximum. best=15 (l=1, r=6).",
    "左の高さ 3 < 右の高さ 9。低い方の l を右へ動かす。": "Left height 3 < right height 9. Move the lower one, l, to the right.",
    "次の組み合わせ l=2, r=6 を調べる。": "Check the next pair l=2, r=6.",
    "幅=4, 高さ=min(10,9)=9 なので面積=36。": "Width=4, height=min(10,9)=9, so area=36.",
    "面積 36 が最大を更新。best=36 (l=2, r=6)。": "Area 36 updates the maximum. best=36 (l=2, r=6).",
    "右の高さ 9 <= 左の高さ 10。低い方の r を左へ動かす。": "Right height 9 <= left height 10. Move the lower one, r, to the left.",
    "次の組み合わせ l=2, r=5 を調べる。": "Check the next pair l=2, r=5.",
    "幅=3, 高さ=min(10,8)=8 なので面積=24。": "Width=3, height=min(10,8)=8, so area=24.",
    "右の高さ 8 <= 左の高さ 10。低い方の r を左へ動かす。": "Right height 8 <= left height 10. Move the lower one, r, to the left.",
    "次の組み合わせ l=2, r=4 を調べる。": "Check the next pair l=2, r=4.",
    "幅=2, 高さ=min(10,7)=7 なので面積=14。": "Width=2, height=min(10,7)=7, so area=14.",
    "右の高さ 7 <= 左の高さ 10。低い方の r を左へ動かす。": "Right height 7 <= left height 10. Move the lower one, r, to the left.",
    "次の組み合わせ l=2, r=3 を調べる。": "Check the next pair l=2, r=3.",
    "幅=1, 高さ=min(10,5)=5 なので面積=5。": "Width=1, height=min(10,5)=5, so area=5.",
    "右の高さ 5 <= 左の高さ 10。低い方の r を左へ動かす。": "Right height 5 <= left height 10. Move the lower one, r, to the left.",
    "ポインタが交差した。最大面積は 36 (index 2, 6)。": "The pointers crossed. The maximum area is 36 (index 2, 6)."
  },
  "details": {}
}
