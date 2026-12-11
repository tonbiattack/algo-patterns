import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Car Fleet lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Car Fleet",
  "summary": "Look from the car closest to the goal toward earlier ones by arrival time. A car that can reach earlier than the current fleet merges into it; a slower car forms a new fleet.",
  "pattern": "Sort + Stack — monotonic stack of arrival times",
  "problem": "On a straight road there are several cars. Each car starts at position position[i] with speed speed[i] heading to target. Cars cannot pass; if one catches up to another ahead, they move together as a fleet at the speed of the front car. Return the number of fleets that arrive at the goal.",
  "inputSpec": "In the form \"target | position list | speed list\". Example: 12 | 10,8,0,5,3 | 2,4,1,1,3",
  "outputSpec": "The number of fleets that arrive (integer).",
  "constraints": [
    "1 ≤ number of cars ≤ 12",
    "0 ≤ position[i] < target",
    "1 ≤ speed[i]",
    "Values in position are distinct"
  ],
  "applicability": [
    "Passing is not allowed and a car behind merges into the car ahead if it catches up",
    "You can compute each element’s arrival time to the goal",
    "Checking from the goalward side lets merge decisions stay local"
  ],
  "counterexamples": [
    "If passing is allowed, the problem becomes a simple comparison of arrival times rather than merging",
    "If speed changes over time, this static arrival-time model does not apply",
    "Problems that ask for pass order at an intermediate point have different conditions"
  ],
  "insight": "Cars closer to the goal are candidates that may block cars behind them. Process positions in descending order: if the current car’s arrival time is <= the arrival time of the stack top (the fleet just ahead), it catches up and merges (do not push); if it is greater, it cannot catch up and forms a new fleet.",
  "pitfalls": [
    "Processing in ascending position order means merge information from ahead is not yet known and cannot be decided",
    "The comparison is by arrival time. Position or speed alone does not determine whether merging happens",
    "Same arrival time means it catches up (do not create a new fleet)"
  ],
  "tags": [
    "Stack",
    "Sorting",
    "Greedy"
  ],
  "presets": [
    "Basic",
    "All merge",
    "All separate fleets"
  ],
  "cases": [
    "Basic",
    "All merge",
    "One car"
  ],
  "complexityNote": "Sorting by position dominates. The scan itself is O(n).",
  "bruteForceName": "Simulation",
  "bruteForce": "Advancing time step by step to simulate collisions and merges makes state management heavy.",
  "steps": {
    "各車の到達時間を計算し、位置の降順（ゴールに近い順）に並べる。": "Compute each car’s arrival time and sort by position in descending order (closest to goal first).",
    "車(pos=10) は最初の隊列になる。到達時間 1.00 を push。": "Car (pos=10) becomes the first fleet. Push arrival time 1.00.",
    "車(pos=8) の到達時間 1.00 は先頭隊列 1.00 以下。追いついて合流する（pushしない）。": "Car (pos=8) has arrival time 1.00, <= the fleet at top 1.00. It catches up and merges (do not push).",
    "車(pos=5) の到達時間 7.00 は先頭隊列 1.00 より遅い。追いつけず新しい隊列。": "Car (pos=5) has arrival time 7.00, slower than the fleet at top 1.00. It cannot catch up and forms a new fleet.",
    "車(pos=3) の到達時間 3.00 は先頭隊列 7.00 以下。追いついて合流する（pushしない）。": "Car (pos=3) has arrival time 3.00, <= the fleet at top 7.00. It catches up and merges (do not push).",
    "車(pos=0) の到達時間 12.00 は先頭隊列 7.00 より遅い。追いつけず新しい隊列。": "Car (pos=0) has arrival time 12.00, slower than the fleet at top 7.00. It cannot catch up and forms a new fleet.",
    "走査完了。スタックに残った数が隊列数 = 3。": "Scan complete. The number left on the stack is the fleet count = 3.",
    "車(pos=5) は最初の隊列になる。到達時間 5.00 を push。": "Car (pos=5) becomes the first fleet. Push arrival time 5.00.",
    "車(pos=3) の到達時間 2.33 は先頭隊列 5.00 以下。追いついて合流する（pushしない）。": "Car (pos=3) has arrival time 2.33, <= the fleet at top 5.00. It catches up and merges (do not push).",
    "走査完了。スタックに残った数が隊列数 = 1。": "Scan complete. The number left on the stack is the fleet count = 1.",
    "車(pos=4) は最初の隊列になる。到達時間 6.00 を push。": "Car (pos=4) becomes the first fleet. Push arrival time 6.00.",
    "車(pos=2) の到達時間 2.67 は先頭隊列 6.00 以下。追いついて合流する（pushしない）。": "Car (pos=2) has arrival time 2.67, <= the fleet at top 6.00. It catches up and merges (do not push).",
    "車(pos=0) の到達時間 5.00 は先頭隊列 6.00 以下。追いついて合流する（pushしない）。": "Car (pos=0) has arrival time 5.00, <= the fleet at top 6.00. It catches up and merges (do not push).",
    "車(pos=0) は最初の隊列になる。到達時間 100.00 を push。": "Car (pos=0) becomes the first fleet. Push arrival time 100.00."
  },
  "details": {}
}