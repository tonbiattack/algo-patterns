import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Last Stone Weight lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Last Stone Weight",
  "summary": "Each time take out the two heaviest stones and smash them. A max-heap makes each removal O(log n).",
  "pattern": "Max-heap simulation",
  "problem": "You are given an array of stone weights stones. Each turn, pick the two heaviest stones x ≤ y. If x == y, both are destroyed. If x != y, a stone of weight y-x remains. Return the weight of the last remaining stone (or 0 if none remains).",
  "inputSpec": "A comma/space-separated list of integers. Example: 2, 7, 4, 1, 8, 1",
  "outputSpec": "The weight of the last remaining stone. 0 if none remains.",
  "constraints": [
    "1 ≤ stones.length ≤ 10 (teaching example)",
    "1 ≤ stones[i] ≤ 1000"
  ],
  "applicability": [
    "You need to take out the two largest (or smallest) elements each turn.",
    "A simulation that repeatedly removes and reinserts.",
    "A heap is a natural fit over re-sorting."
  ],
  "counterexamples": [
    "If you only ever need to take out a fixed number of maxima/minima, a heap is optimal.",
    "If you need random access or order statistics, consider a different structure."
  ],
  "insight": "There is no need to re-sort the whole array each turn. All we need is \"the current two heaviest\", so a max-heap fits. Repeat: take out two, put the result back, until the heap is empty or has one element.",
  "pitfalls": [
    "Python's heapq is a min-heap, so you must negate the values.",
    "When the weights are equal, push nothing back (do not push 0).",
    "Stop when the heap has 1 or fewer elements."
  ],
  "tags": [
    "Heap",
    "Simulation",
    "Priority Queue"
  ],
  "presets": [
    "Basic",
    "All destroyed",
    "Only one"
  ],
  "cases": [
    "Basic",
    "All destroyed",
    "Only one",
    "Difference remains"
  ],
  "complexityNote": "Each stone is pushed/popped at most a constant number of times.",
  "bruteForceName": "Sort every time",
  "bruteForce": "Sort the array at every step and process the last two elements. Simple but wasteful.",
  "steps": {
    "全ての石を最大ヒープに入れる。根が常に最も重い石。": "Put all stones into a max-heap. The root is always the heaviest stone.",
    "ヒープ構築完了。根は 8。": "Heap built. The root is 8.",
    "最も重い 8 と次の 7 をぶつける。残り 1 をヒープに戻す。": "Smash the heaviest 8 and the next 7. Put the remainder 1 back into the heap.",
    "最も重い 4 と次の 2 をぶつける。残り 2 をヒープに戻す。": "Smash the heaviest 4 and the next 2. Put the remainder 2 back into the heap.",
    "最も重い 2 と次の 1 をぶつける。残り 1 をヒープに戻す。": "Smash the heaviest 2 and the next 1. Put the remainder 1 back into the heap.",
    "最も重い 1 と次の 1 をぶつける。同じ重さなので両方消える。": "Smash the heaviest 1 and the next 1. Same weight, so both are destroyed.",
    "終了。残った石の重さは 1。": "Done. The remaining stone weighs 1.",
    "ヒープ構築完了。根は 2。": "Heap built. The root is 2.",
    "最も重い 2 と次の 2 をぶつける。同じ重さなので両方消える。": "Smash the heaviest 2 and the next 2. Same weight, so both are destroyed.",
    "終了。残った石の重さは 0。": "Done. The remaining stone weighs 0.",
    "ヒープ構築完了。根は 1。": "Heap built. The root is 1.",
    "ヒープ構築完了。根は 10。": "Heap built. The root is 10.",
    "最も重い 10 と次の 9 をぶつける。残り 1 をヒープに戻す。": "Smash the heaviest 10 and the next 9. Put the remainder 1 back into the heap.",
    "最も重い 3 と次の 2 をぶつける。残り 1 をヒープに戻す。": "Smash the heaviest 3 and the next 2. Put the remainder 1 back into the heap."
  },
  "details": {}
}
