import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Gas Station lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Gas Station",
  "summary": "Scan the difference between gas and cost; if the tank becomes negative midway, discard the start position to the next one. If the total balance is non-negative, you can complete the circuit from that start position.",
  "pattern": "Greedy (cumulative balance)",
  "problem": "There are n gas stations on a circular route. At station i you gain gas[i] fuel, and it costs cost[i] to go to the next station. Return the index of the starting station from which you can complete one circuit and return. If none exists, return -1. The solution is unique.",
  "inputSpec": "Line 1: gas array (comma-separated). Line 2: cost array (comma-separated). Example: 1,2,3,4,5 / 3,4,5,1,2",
  "outputSpec": "The starting index that can complete the circuit (integer). -1 if impossible.",
  "constraints": [
    "1 <= n <= 10 (for visualization)",
    "0 <= gas[i], cost[i] <= 20",
    "If a solution exists, it is unique"
  ],
  "applicability": [
    "When you want to determine a feasible starting point on a circular route in one pass.",
    "When you can justify discarding a local deficit interval by cumulative balance.",
    "When you can use the property \"if the total is in surplus, a solution exists.\""
  ],
  "counterexamples": [
    "If you need the minimum-cost path itself, a different algorithm is required.",
    "If constraints change, such as being able to choose how much to refuel midway, this simple difference-greedy does not apply.",
    "If there are multiple solutions and you want to list them all, extra condition analysis is needed."
  ],
  "insight": "Let diff[i]=gas[i]-cost[i]. If the sum of an interval is negative, starting anywhere in that interval will fail midway. Therefore, when tank becomes negative at point i, you can discard all start candidates up to i and set start=i+1. On the other hand, if total (the overall sum) >= 0, you can always complete one circuit from some point, and the remaining start is it.",
  "pitfalls": [
    "Separate total and tank. total is for judging feasibility, tank is for resetting the start position.",
    "If tank becomes negative, set start to i+1 and reset tank to 0 (i itself cannot be a start candidate either).",
    "If overall balance total < 0, it is impossible from any start, so return -1."
  ],
  "tags": [
    "greedy",
    "array",
    "prefix-sum"
  ],
  "presets": [
    "Basic (possible)",
    "Impossible",
    "Answer is start"
  ],
  "cases": [
    "Basic (possible)",
    "Impossible",
    "Answer is in the middle"
  ],
  "complexityNote": "Just a single pass over the array.",
  "bruteForceName": "Simulate from each start",
  "bruteForce": "Simulating one full circuit from every starting position becomes a double loop.",
  "steps": {
    "total=0（全体の収支）、tank=0（現在のスタートからの燃料）、start=0（候補の開始位置）で初期化する。": "Initialize with total=0 (overall balance), tank=0 (fuel from the current start), start=0 (candidate start position).",
    "駅 0: diff = gas[0] - cost[0] = 1 - 3 = -2。total=-2, tank=-2。": "Station 0: diff = gas[0] - cost[0] = 1 - 3 = -2. total=-2, tank=-2.",
    "tank が -2 で負になった。開始位置 0〜0 からは 1 へ届かないので、start を 1 にリセット。": "tank became negative at -2. You cannot reach 1 from start positions 0–0, so reset start to 1.",
    "tank を 0 に戻して、次の位置から再スタートする。": "Reset tank to 0 and restart from the next position.",
    "駅 1: diff = gas[1] - cost[1] = 2 - 4 = -2。total=-4, tank=-2。": "Station 1: diff = gas[1] - cost[1] = 2 - 4 = -2. total=-4, tank=-2.",
    "tank が -2 で負になった。開始位置 1〜1 からは 2 へ届かないので、start を 2 にリセット。": "tank became negative at -2. You cannot reach 2 from start positions 1–1, so reset start to 2.",
    "駅 2: diff = gas[2] - cost[2] = 3 - 5 = -2。total=-6, tank=-2。": "Station 2: diff = gas[2] - cost[2] = 3 - 5 = -2. total=-6, tank=-2.",
    "tank が -2 で負になった。開始位置 2〜2 からは 3 へ届かないので、start を 3 にリセット。": "tank became negative at -2. You cannot reach 3 from start positions 2–2, so reset start to 3.",
    "駅 3: diff = gas[3] - cost[3] = 4 - 1 = 3。total=-3, tank=3。": "Station 3: diff = gas[3] - cost[3] = 4 - 1 = 3. total=-3, tank=3.",
    "駅 4: diff = gas[4] - cost[4] = 5 - 2 = 3。total=0, tank=6。": "Station 4: diff = gas[4] - cost[4] = 5 - 2 = 3. total=0, tank=6.",
    "全体の収支 total=0 >= 0 なので一周できる。答えは開始 index 3。": "Overall balance total=0 >= 0, so you can complete the circuit. The answer is start index 3.",
    "駅 0: diff = gas[0] - cost[0] = 2 - 3 = -1。total=-1, tank=-1。": "Station 0: diff = gas[0] - cost[0] = 2 - 3 = -1. total=-1, tank=-1.",
    "tank が -1 で負になった。開始位置 0〜0 からは 1 へ届かないので、start を 1 にリセット。": "tank became negative at -1. You cannot reach 1 from start positions 0–0, so reset start to 1.",
    "駅 1: diff = gas[1] - cost[1] = 3 - 4 = -1。total=-2, tank=-1。": "Station 1: diff = gas[1] - cost[1] = 3 - 4 = -1. total=-2, tank=-1.",
    "tank が -1 で負になった。開始位置 1〜1 からは 2 へ届かないので、start を 2 にリセット。": "tank became negative at -1. You cannot reach 2 from start positions 1–1, so reset start to 2.",
    "駅 2: diff = gas[2] - cost[2] = 4 - 3 = 1。total=-1, tank=1。": "Station 2: diff = gas[2] - cost[2] = 4 - 3 = 1. total=-1, tank=1.",
    "全体の収支 total=-1 < 0 なので、どこから始めても一周できない。答えは -1。": "Overall balance total=-1 < 0, so you cannot complete the circuit from any start. The answer is -1.",
    "駅 0: diff = gas[0] - cost[0] = 5 - 4 = 1。total=1, tank=1。": "Station 0: diff = gas[0] - cost[0] = 5 - 4 = 1. total=1, tank=1.",
    "駅 1: diff = gas[1] - cost[1] = 1 - 4 = -3。total=-2, tank=-2。": "Station 1: diff = gas[1] - cost[1] = 1 - 4 = -3. total=-2, tank=-2.",
    "tank が -2 で負になった。開始位置 0〜1 からは 2 へ届かないので、start を 2 にリセット。": "tank became negative at -2. You cannot reach 2 from start positions 0–1, so reset start to 2.",
    "駅 2: diff = gas[2] - cost[2] = 2 - 1 = 1。total=-1, tank=1。": "Station 2: diff = gas[2] - cost[2] = 2 - 1 = 1. total=-1, tank=1.",
    "駅 3: diff = gas[3] - cost[3] = 3 - 5 = -2。total=-3, tank=-1。": "Station 3: diff = gas[3] - cost[3] = 3 - 5 = -2. total=-3, tank=-1.",
    "tank が -1 で負になった。開始位置 2〜3 からは 4 へ届かないので、start を 4 にリセット。": "tank became negative at -1. You cannot reach 4 from start positions 2–3, so reset start to 4.",
    "駅 4: diff = gas[4] - cost[4] = 4 - 1 = 3。total=0, tank=3。": "Station 4: diff = gas[4] - cost[4] = 4 - 1 = 3. total=0, tank=3.",
    "全体の収支 total=0 >= 0 なので一周できる。答えは開始 index 4。": "Overall balance total=0 >= 0, so you can complete the circuit. The answer is start index 4."
  },
  "details": {}
}
