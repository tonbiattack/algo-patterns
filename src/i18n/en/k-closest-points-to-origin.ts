import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the K Closest Points to Origin lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "K Closest Points to Origin",
  "summary": "Compare by squared distance from the origin and keep a max-heap of size k. Discard far points and keep only the k closest.",
  "pattern": "Distance heap/sort",
  "problem": "You are given an array of points and an integer k. Return the k points closest to the origin (0,0). Compare by Euclidean distance (sqrt is not needed).",
  "inputSpec": "Format: \"(x,y),(x,y),... | k\". Example: (1,3),(3,4),(2,-1) | 2",
  "outputSpec": "Return points separated by commas in ascending order of distance. Example: (2,-1), (1,3)",
  "constraints": [
    "1 ≤ k ≤ points.length ≤ 12 (teaching example)",
    "-100 ≤ x,y ≤ 100"
  ],
  "applicability": [
    "You want the top/bottom k items by distance or score.",
    "Keeping k items can be lighter than sorting everything.",
    "Comparing by squared distance is enough (same monotonicity)."
  ],
  "counterexamples": [
    "If k is close to n, sorting is simple enough.",
    "If you need the actual distance value itself, use sqrt (not needed for comparison only)."
  ],
  "insight": "Since we want to keep the k closest, maintain a max-heap (farthest at the root) of size k. Push a new point and if size exceeds k, pop the root (the farthest). What remains at the end is the k closest. Compare using x*x+y*y.",
  "pitfalls": [
    "A min-heap would discard the closest points. Use a max-heap to discard the farthest.",
    "sqrt introduces floating-point error and unnecessary computation, so compare by squared distance.",
    "If k equals points.length, all points are the answer."
  ],
  "tags": [
    "Heap",
    "Sorting",
    "Geometry"
  ],
  "presets": [
    "Basic",
    "k=1",
    "Negative coordinates"
  ],
  "cases": [
    "Basic",
    "k=1",
    "Negative coordinates"
  ],
  "complexityNote": "Sorting all points is O(n log n). A heap is advantageous when k is small.",
  "bruteForceName": "Sort all by distance",
  "bruteForce": "Sort all points by distance and return the first k. Simple to implement.",
  "steps": {
    "原点からの距離^2 = x*x + y*y を使う（sqrt は不要）。サイズ 2 の最大ヒープを維持する。": "Use squared distance from the origin d2 = x*x + y*y (sqrt is not needed). Maintain a max-heap of size 2.",
    "(1,3) (d2=10) をヒープに追加。 サイズ 1 (<= 2)。": "Add (1,3) (d2=10) to the heap. Size 1 (<= 2).",
    "(3,4) (d2=25) をヒープに追加。 サイズ 2 (<= 2)。": "Add (3,4) (d2=25) to the heap. Size 2 (<= 2).",
    "(2,-1) (d2=5) をヒープに追加。 サイズが 2 を超えたので最も遠い (3,4) (d2=25) を捨てる。": "Add (2,-1) (d2=5) to the heap. Size exceeded 2, so discard the farthest (3,4) (d2=25).",
    "ヒープに残った 2 個が原点に最も近い点。結果: (2,-1), (1,3)": "The 2 points remaining in the heap are the closest to the origin. Result: (2,-1), (1,3)",
    "原点からの距離^2 = x*x + y*y を使う（sqrt は不要）。サイズ 1 の最大ヒープを維持する。": "Use squared distance from the origin d2 = x*x + y*y (sqrt is not needed). Maintain a max-heap of size 1.",
    "(1,3) (d2=10) をヒープに追加。 サイズ 1 (<= 1)。": "Add (1,3) (d2=10) to the heap. Size 1 (<= 1).",
    "(-2,2) (d2=8) をヒープに追加。 サイズが 1 を超えたので最も遠い (1,3) (d2=10) を捨てる。": "Add (-2,2) (d2=8) to the heap. Size exceeded 1, so discard the farthest (1,3) (d2=10).",
    "ヒープに残った 1 個が原点に最も近い点。結果: (-2,2)": "The 1 point remaining in the heap is the closest to the origin. Result: (-2,2)",
    "(-5,4) (d2=41) をヒープに追加。 サイズ 1 (<= 2)。": "Add (-5,4) (d2=41) to the heap. Size 1 (<= 2).",
    "(-6,-5) (d2=61) をヒープに追加。 サイズ 2 (<= 2)。": "Add (-6,-5) (d2=61) to the heap. Size 2 (<= 2).",
    "(4,6) (d2=52) をヒープに追加。 サイズが 2 を超えたので最も遠い (-6,-5) (d2=61) を捨てる。": "Add (4,6) (d2=52) to the heap. Size exceeded 2, so discard the farthest (-6,-5) (d2=61).",
    "ヒープに残った 2 個が原点に最も近い点。結果: (-5,4), (4,6)": "The 2 points remaining in the heap are the closest to the origin. Result: (-5,4), (4,6)"
  },
  "details": {}
}
