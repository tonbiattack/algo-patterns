import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Daily Temperatures lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Daily Temperatures",
  "summary": "For each day, find how many days you must wait until the first warmer day, all at once using a stack that keeps temperatures in decreasing order.",
  "pattern": "Monotonic stack (next greater element)",
  "problem": "You are given an array of daily temperatures. For each day, find how many days later the first day with a higher temperature is. If there is no such day, return 0.\n\nThe input is a comma-separated list of temperatures. Return the wait for each day separated by spaces.",
  "inputSpec": "Enter the temperatures on one line, separated by commas. Example: 73,74,75,71,69,72,76,73",
  "outputSpec": "Return the wait for each day separated by spaces. Example: 1 1 4 2 1 1 0 0",
  "constraints": [
    "Number of days is 1–20",
    "Temperatures are integers from -50 to 50"
  ],
  "applicability": [
    "You want the distance to the \"next greater element\" for every element.",
    "Scanning to the right for each element is O(n²), but a monotonic stack makes it O(n).",
    "You can keep an index pending until its answer is known."
  ],
  "counterexamples": [
    "If you want the \"next smaller element\", reverse the comparison direction.",
    "You want distances, not values, so the stack holds indices, not temperatures."
  ],
  "insight": "Push days whose answer is not yet known onto a stack, kept in monotonically decreasing temperature order. If today's temperature is higher than the top of the stack, then today is that day's first warmer day. Pop it and fix the distance i-j, and repeat as long as the popped day is colder than today. Each index is pushed once and popped once, so it is O(n).",
  "pitfalls": [
    "Pushing only the temperature values onto the stack, leaving no index to compute \"how many days later\".",
    "Popping days that are not colder than today, fixing answers too early.",
    "Not leaving days with no warmer day as 0, and outputting them as unresolved."
  ],
  "tags": [
    "Stack",
    "Monotonic stack",
    "Array",
    "Next greater element"
  ],
  "presets": [
    "Basic",
    "Strictly increasing",
    "Strictly decreasing"
  ],
  "cases": [
    "Basic",
    "Strictly increasing",
    "Strictly decreasing",
    "Same temperature"
  ],
  "complexityNote": "n is the number of days. Each index is pushed/popped at most once.",
  "bruteForceName": "Linear scan to the right for each day",
  "bruteForce": "For each day, scan to the right in order and look for the first day with a higher temperature. Simple when n is small, but a monotonic stack finishes in a single pass.",
  "steps": {
    "8 日分の気温を読む。各日について「次に暖かくなる日」を求める。": "Read 8 days of temperatures. For each day, find the next warmer day.",
    "0 日目（73℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 0 (73°C). If any day colder than today remains on the stack, today is its answer.",
    "今日（0 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 0) has no answer yet, so push it onto the stack.",
    "1 日目（74℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 1 (74°C). If any day colder than today remains on the stack, today is its answer.",
    "0 日目（73℃）は今日（74℃）が初めての暖かい日。1 日後と確定。": "For day 0 (73°C), today (74°C) is the first warmer day. Fix it to 1 day later.",
    "今日（1 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 1) has no answer yet, so push it onto the stack.",
    "2 日目（75℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 2 (75°C). If any day colder than today remains on the stack, today is its answer.",
    "1 日目（74℃）は今日（75℃）が初めての暖かい日。1 日後と確定。": "For day 1 (74°C), today (75°C) is the first warmer day. Fix it to 1 day later.",
    "今日（2 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 2) has no answer yet, so push it onto the stack.",
    "3 日目（71℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 3 (71°C). If any day colder than today remains on the stack, today is its answer.",
    "今日（3 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 3) has no answer yet, so push it onto the stack.",
    "4 日目（69℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 4 (69°C). If any day colder than today remains on the stack, today is its answer.",
    "今日（4 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 4) has no answer yet, so push it onto the stack.",
    "5 日目（72℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 5 (72°C). If any day colder than today remains on the stack, today is its answer.",
    "4 日目（69℃）は今日（72℃）が初めての暖かい日。1 日後と確定。": "For day 4 (69°C), today (72°C) is the first warmer day. Fix it to 1 day later.",
    "3 日目（71℃）は今日（72℃）が初めての暖かい日。2 日後と確定。": "For day 3 (71°C), today (72°C) is the first warmer day. Fix it to 2 days later.",
    "今日（5 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 5) has no answer yet, so push it onto the stack.",
    "6 日目（76℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 6 (76°C). If any day colder than today remains on the stack, today is its answer.",
    "5 日目（72℃）は今日（76℃）が初めての暖かい日。1 日後と確定。": "For day 5 (72°C), today (76°C) is the first warmer day. Fix it to 1 day later.",
    "2 日目（75℃）は今日（76℃）が初めての暖かい日。4 日後と確定。": "For day 2 (75°C), today (76°C) is the first warmer day. Fix it to 4 days later.",
    "今日（6 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 6) has no answer yet, so push it onto the stack.",
    "7 日目（73℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 7 (73°C). If any day colder than today remains on the stack, today is its answer.",
    "今日（7 日目）はまだ答えが出ないのでスタックに積む。": "Today (day 7) has no answer yet, so push it onto the stack.",
    "全日を処理した。スタックに残った日は、それより暖かい日が来ないので 0 のまま。": "All days have been processed. Days left on the stack never get a warmer day, so they remain 0.",
    "4 日分の気温を読む。各日について「次に暖かくなる日」を求める。": "Read 4 days of temperatures. For each day, find the next warmer day.",
    "0 日目（30℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 0 (30°C). If any day colder than today remains on the stack, today is its answer.",
    "1 日目（40℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 1 (40°C). If any day colder than today remains on the stack, today is its answer.",
    "0 日目（30℃）は今日（40℃）が初めての暖かい日。1 日後と確定。": "For day 0 (30°C), today (40°C) is the first warmer day. Fix it to 1 day later.",
    "2 日目（50℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 2 (50°C). If any day colder than today remains on the stack, today is its answer.",
    "1 日目（40℃）は今日（50℃）が初めての暖かい日。1 日後と確定。": "For day 1 (40°C), today (50°C) is the first warmer day. Fix it to 1 day later.",
    "3 日目（60℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 3 (60°C). If any day colder than today remains on the stack, today is its answer.",
    "2 日目（50℃）は今日（60℃）が初めての暖かい日。1 日後と確定。": "For day 2 (50°C), today (60°C) is the first warmer day. Fix it to 1 day later.",
    "0 日目（60℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 0 (60°C). If any day colder than today remains on the stack, today is its answer.",
    "1 日目（50℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 1 (50°C). If any day colder than today remains on the stack, today is its answer.",
    "2 日目（40℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 2 (40°C). If any day colder than today remains on the stack, today is its answer.",
    "3 日目（30℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 3 (30°C). If any day colder than today remains on the stack, today is its answer.",
    "3 日分の気温を読む。各日について「次に暖かくなる日」を求める。": "Read 3 days of temperatures. For each day, find the next warmer day.",
    "0 日目（50℃）を処理する。今日より寒い日がスタックに残っていれば、その日は今日が答え。": "Process day 0 (50°C). If any day colder than today remains on the stack, today is its answer."
  },
  "details": {}
}
