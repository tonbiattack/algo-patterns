import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Trapping Rain Water lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Trapping Rain Water",
  "summary": "Precompute the left and right maxima at each position, then accumulate min(leftMax, rightMax) - height to get the trapped water.",
  "pattern": "Left and right maxima",
  "problem": "You are given a height array height. The amount of rainwater trapped at each position is determined by the smaller of the maximum height on its left and on its right, minus its own height. Return the total amount of trapped water.",
  "inputSpec": "A comma-separated list of integers (each element is a height). Example: 0,1,0,2,1,0,1,3,2,1,2,1",
  "outputSpec": "Return the total trapped water as an integer.",
  "constraints": [
    "1 ≤ height.length ≤ 10^4",
    "0 ≤ height[i] ≤ 10^5"
  ],
  "applicability": [
    "Each position's value depends on boundaries on the left and right (maxima/minima).",
    "The boundary information can be precomputed by scanning from the left and right.",
    "You want to compute each position's contribution independently in O(1)."
  ],
  "counterexamples": [
    "For a 2D terrain (a height map), left/right maxima in 1D are not enough; a priority queue or similar is needed.",
    "If the boundary becomes circular instead of left/right, a different handling such as cutting it open is needed."
  ],
  "insight": "The water trapped at position i is min(max(height[0..i]), max(height[i..n-1])) - height[i]. If we keep the left and right maxima in arrays, each position can be decided in O(1), and the whole thing is O(n).",
  "pitfalls": [
    "Forgetting to initialize leftMax/rightMax with the height at the end shifts the boundary.",
    "It is guaranteed that add is never negative because max includes the position itself, but a wrong formula can add negative water.",
    "For an empty array or length 1, the answer is 0."
  ],
  "tags": [
    "array",
    "prefix",
    "two-pass"
  ],
  "presets": [
    "Basic",
    "Valley",
    "Monotonic"
  ],
  "cases": [
    "Basic",
    "Valley",
    "Monotonic increasing",
    "Nearly empty"
  ],
  "complexityNote": "Uses two arrays, leftMax and rightMax.",
  "bruteForceName": "Scan left and right at every position",
  "bruteForce": "For each i, linearly scan for the maximum on the left and on the right. Correct, but it becomes a double loop.",
  "steps": {
    "leftMax[0] = height[0] = 0。左から見た最大高の初期値を置く。": "leftMax[0] = height[0] = 0. Set the initial value for the maximum height seen from the left.",
    "左から右へ走査して leftMax を埋めた。各位置で「そこまでの最大高」が分かる。": "Scanned left to right to fill leftMax. Now we know the \"maximum height so far\" at each position.",
    "右から左へ走査して rightMax を埋めた。各位置で「そこから右側の最大高」が分かる。": "Scanned right to left to fill rightMax. Now we know the \"maximum height to the right\" at each position.",
    "water = 0。各位置で min(leftMax[i], rightMax[i]) - height[i] を足していく。": "water = 0. At each position, add min(leftMax[i], rightMax[i]) - height[i].",
    "i=0: level=min(0, 3)=0、add=0-0=0、water=0。": "i=0: level=min(0, 3)=0, add=0-0=0, water=0.",
    "i=1: level=min(1, 3)=1、add=1-1=0、water=0。": "i=1: level=min(1, 3)=1, add=1-1=0, water=0.",
    "i=2: level=min(1, 3)=1、add=1-0=1、water=1。": "i=2: level=min(1, 3)=1, add=1-0=1, water=1.",
    "i=3: level=min(2, 3)=2、add=2-2=0、water=1。": "i=3: level=min(2, 3)=2, add=2-2=0, water=1.",
    "i=4: level=min(2, 3)=2、add=2-1=1、water=2。": "i=4: level=min(2, 3)=2, add=2-1=1, water=2.",
    "i=5: level=min(2, 3)=2、add=2-0=2、water=4。": "i=5: level=min(2, 3)=2, add=2-0=2, water=4.",
    "i=6: level=min(2, 3)=2、add=2-1=1、water=5。": "i=6: level=min(2, 3)=2, add=2-1=1, water=5.",
    "i=7: level=min(3, 3)=3、add=3-3=0、water=5。": "i=7: level=min(3, 3)=3, add=3-3=0, water=5.",
    "i=8: level=min(3, 2)=2、add=2-2=0、water=5。": "i=8: level=min(3, 2)=2, add=2-2=0, water=5.",
    "i=9: level=min(3, 2)=2、add=2-1=1、water=6。": "i=9: level=min(3, 2)=2, add=2-1=1, water=6.",
    "i=10: level=min(3, 2)=2、add=2-2=0、water=6。": "i=10: level=min(3, 2)=2, add=2-2=0, water=6.",
    "i=11: level=min(3, 1)=1、add=1-1=0、water=6。": "i=11: level=min(3, 1)=1, add=1-1=0, water=6.",
    "全位置を処理した。たまる水の合計は 6。": "Processed all positions. The total trapped water is 6.",
    "leftMax[0] = height[0] = 3。左から見た最大高の初期値を置く。": "leftMax[0] = height[0] = 3. Set the initial value for the maximum height seen from the left.",
    "i=0: level=min(3, 4)=3、add=3-3=0、water=0。": "i=0: level=min(3, 4)=3, add=3-3=0, water=0.",
    "i=1: level=min(3, 4)=3、add=3-0=3、water=3。": "i=1: level=min(3, 4)=3, add=3-0=3, water=3.",
    "i=2: level=min(3, 4)=3、add=3-2=1、water=4。": "i=2: level=min(3, 4)=3, add=3-2=1, water=4.",
    "i=3: level=min(3, 4)=3、add=3-0=3、water=7。": "i=3: level=min(3, 4)=3, add=3-0=3, water=7.",
    "i=4: level=min(4, 4)=4、add=4-4=0、water=7。": "i=4: level=min(4, 4)=4, add=4-4=0, water=7.",
    "全位置を処理した。たまる水の合計は 7。": "Processed all positions. The total trapped water is 7.",
    "leftMax[0] = height[0] = 1。左から見た最大高の初期値を置く。": "leftMax[0] = height[0] = 1. Set the initial value for the maximum height seen from the left.",
    "i=0: level=min(1, 4)=1、add=1-1=0、water=0。": "i=0: level=min(1, 4)=1, add=1-1=0, water=0.",
    "i=1: level=min(2, 4)=2、add=2-2=0、water=0。": "i=1: level=min(2, 4)=2, add=2-2=0, water=0.",
    "i=2: level=min(3, 4)=3、add=3-3=0、water=0。": "i=2: level=min(3, 4)=3, add=3-3=0, water=0.",
    "i=3: level=min(4, 4)=4、add=4-4=0、water=0。": "i=3: level=min(4, 4)=4, add=4-4=0, water=0.",
    "全位置を処理した。たまる水の合計は 0。": "Processed all positions. The total trapped water is 0.",
    "leftMax[0] = height[0] = 2。左から見た最大高の初期値を置く。": "leftMax[0] = height[0] = 2. Set the initial value for the maximum height seen from the left.",
    "i=0: level=min(2, 2)=2、add=2-2=0、water=0。": "i=0: level=min(2, 2)=2, add=2-2=0, water=0."
  },
  "details": {}
}
