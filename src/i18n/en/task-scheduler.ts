import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Task Scheduler lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Task Scheduler",
  "summary": "The same task requires a cooldown of n. Prioritize tasks with the most remaining count, and manage waiting with a queue.",
  "pattern": "Frequency and idle slots",
  "problem": "You are given an array of tasks (each element is A-Z) and a cooldown n. The same kind of task must have n other tasks or idles between them. Return the minimum time needed to finish all tasks.",
  "inputSpec": "Format: \"A,A,A,B,B,B | n\". Example: A,A,A,B,B,B | 2",
  "outputSpec": "Minimum time (integer).",
  "constraints": [
    "1 ≤ tasks.length ≤ 20 (for the lesson example)",
    "0 ≤ n ≤ 10",
    "Tasks are uppercase English letters A-Z"
  ],
  "applicability": [
    "Scheduling with a gap constraint between the same kind of work.",
    "Prioritizing items with larger remaining counts reduces idle time (greedy).",
    "Use a max-heap for the highest frequency and a queue for cooldown management."
  ],
  "counterexamples": [
    "If n = 0, no cooldown is needed and the answer is tasks.length.",
    "If there are many task types and n is small, idle time may not occur."
  ],
  "insight": "Executing the task with the most remaining count first makes it easier to minimize idle time caused by collisions of the same task. After executing a task, decrease its remaining count and put it into cooldown wait until time+n+1. When the wait is over, push it back into the heap.",
  "pitfalls": [
    "Because cooldown means \"put n items between the same task\", the next time it can run is time+n+1.",
    "Even if the heap is empty, idle time is needed while tasks are still in cooldown wait.",
    "There is also a formula solution based on frequency alone, but simulation makes the behavior easier to understand."
  ],
  "tags": [
    "Heap",
    "Greedy",
    "Queue",
    "Scheduling"
  ],
  "presets": [
    "Basic",
    "No idle",
    "n=0"
  ],
  "cases": [
    "Basic",
    "No idle",
    "n=0",
    "Single type"
  ],
  "complexityNote": "T is the total time, U is the number of task types.",
  "bruteForceName": "Exhaustive permutation search",
  "bruteForce": "Exhaustively searching all valid schedules blows up. A frequency-greedy approach is sufficient.",
  "steps": {
    "各タスクの頻度を数え、残り回数を最大ヒープに入れる。n=2（同じタスクは 2 間隔空ける）。": "Count the frequency of each task and put the remaining counts into a max-heap. n=2 (the same task must be 2 slots apart).",
    "t=1: 最も残り回数が多いタスク（残り 3）を実行。残り 2 は t=4 まで待機。": "t=1: Execute the task with the most remaining count (3 left). The remaining 2 waits until t=4.",
    "t=2: 最も残り回数が多いタスク（残り 3）を実行。残り 2 は t=5 まで待機。": "t=2: Execute the task with the most remaining count (3 left). The remaining 2 waits until t=5.",
    "t=3: 実行できるタスクがないので idle。クールダウン待ち。": "t=3: No task can run, so idle. Waiting for cooldown.",
    "t=4: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=7 まで待機。": "t=4: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=7.",
    "t=5: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=8 まで待機。": "t=5: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=8.",
    "t=6: 実行できるタスクがないので idle。クールダウン待ち。": "t=6: No task can run, so idle. Waiting for cooldown.",
    "t=7: 残り回数 1 のタスクを実行して完了（この種類はもう無い）。": "t=7: Execute a task with 1 remaining and finish it (no more of this type).",
    "t=8: 残り回数 1 のタスクを実行して完了（この種類はもう無い）。": "t=8: Execute a task with 1 remaining and finish it (no more of this type).",
    "全タスク完了。かかった時間は 8。": "All tasks completed. The time taken is 8.",
    "各タスクの頻度を数え、残り回数を最大ヒープに入れる。n=1（同じタスクは 1 間隔空ける）。": "Count the frequency of each task and put the remaining counts into a max-heap. n=1 (the same task must be 1 slot apart).",
    "t=1: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=3 まで待機。": "t=1: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=3.",
    "t=2: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=4 まで待機。": "t=2: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=4.",
    "t=3: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=5 まで待機。": "t=3: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=5.",
    "t=4: 残り回数 1 のタスクを実行して完了（この種類はもう無い）。": "t=4: Execute a task with 1 remaining and finish it (no more of this type).",
    "t=5: 残り回数 1 のタスクを実行して完了（この種類はもう無い）。": "t=5: Execute a task with 1 remaining and finish it (no more of this type).",
    "t=6: 残り回数 1 のタスクを実行して完了（この種類はもう無い）。": "t=6: Execute a task with 1 remaining and finish it (no more of this type).",
    "全タスク完了。かかった時間は 6。": "All tasks completed. The time taken is 6.",
    "各タスクの頻度を数え、残り回数を最大ヒープに入れる。n=0（同じタスクは 0 間隔空ける）。": "Count the frequency of each task and put the remaining counts into a max-heap. n=0 (the same task must be 0 slots apart).",
    "t=1: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=2 まで待機。": "t=1: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=2.",
    "t=2: 最も残り回数が多いタスク（残り 2）を実行。残り 1 は t=3 まで待機。": "t=2: Execute the task with the most remaining count (2 left). The remaining 1 waits until t=3.",
    "t=3: 残り回数 1 のタスクを実行して完了（この種類はもう無い）。": "t=3: Execute a task with 1 remaining and finish it (no more of this type).",
    "全タスク完了。かかった時間は 5。": "All tasks completed. The time taken is 5.",
    "t=2: 実行できるタスクがないので idle。クールダウン待ち。": "t=2: No task can run, so idle. Waiting for cooldown.",
    "t=5: 実行できるタスクがないので idle。クールダウン待ち。": "t=5: No task can run, so idle. Waiting for cooldown.",
    "全タスク完了。かかった時間は 7。": "All tasks completed. The time taken is 7."
  },
  "details": {}
}
