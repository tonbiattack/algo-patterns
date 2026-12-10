import { describe, expect, it } from "vitest";

import {
  DAILY_STORAGE_KEY,
  buildDailyQuestions,
  currentStreak,
  dateKey,
  emptyDailyStore,
  parseDailyStore,
  previousDateKey,
  recentDays,
  updateDaily,
  type DailyStore,
} from "./daily";
import { REVIEW_STORAGE_KEY } from "./review";

function storeWith(days: DailyStore["days"]): DailyStore {
  return { version: 1, days };
}

describe("daily challenge", () => {
  it("同じ日付と同じ版なら同じ問題を返す", () => {
    const key = "2026-12-10";
    const first = buildDailyQuestions(key).map((question) => question.id);
    const second = buildDailyQuestions(key).map((question) => question.id);
    expect(first).toEqual(second);
    expect(first).toHaveLength(3);
    expect(new Set(first).size).toBe(3);
  });

  it("日付が変われば並びも変わる", () => {
    const sets = Array.from({ length: 10 }, (_, index) =>
      buildDailyQuestions(`2026-12-${String(index + 1).padStart(2, "0")}`)
        .map((question) => question.id)
        .join(",")
    );
    expect(new Set(sets).size).toBeGreaterThan(1);
  });

  it("日付の境界と月またぎを正しく扱う", () => {
    expect(dateKey(new Date(2026, 11, 31, 23, 59, 59))).toBe("2026-12-31");
    expect(dateKey(new Date(2026, 0, 1, 0, 0, 0))).toBe("2026-01-01");
    expect(previousDateKey("2026-01-01")).toBe("2025-12-31");
    expect(previousDateKey("2026-03-01")).toBe("2026-02-28");
  });

  it("壊れた保存内容は空として扱う", () => {
    expect(parseDailyStore(null)).toEqual(emptyDailyStore());
    expect(parseDailyStore("")).toEqual(emptyDailyStore());
    expect(parseDailyStore("{oops")).toEqual(emptyDailyStore());
    expect(parseDailyStore('{"days":{"2026-12-10":{"completed":true}}}').days["2026-12-10"].total).toBe(0);
  });

  it("達成は全問正解のときだけ", () => {
    const base = emptyDailyStore();
    const partial = updateDaily(base, "2026-12-10", { correct: 2, total: 3 });
    const full = updateDaily(base, "2026-12-10", { correct: 3, total: 3 });
    expect(partial.days["2026-12-10"].completed).toBe(false);
    expect(full.days["2026-12-10"].completed).toBe(true);
    expect(Object.keys(base.days)).toHaveLength(0);
  });

  it("連続日数は今日または昨日から数える", () => {
    const store = storeWith({
      "2026-12-08": { completed: true, correct: 3, total: 3, at: "" },
      "2026-12-09": { completed: true, correct: 3, total: 3, at: "" },
      "2026-12-10": { completed: true, correct: 3, total: 3, at: "" },
    });
    expect(currentStreak(store, "2026-12-10")).toBe(3);
    expect(currentStreak(store, "2026-12-11")).toBe(3);
    expect(currentStreak(store, "2026-12-12")).toBe(0);
    expect(currentStreak(emptyDailyStore(), "2026-12-10")).toBe(0);
  });

  it("未達成の日は連続を途切れさせる", () => {
    const store = storeWith({
      "2026-12-07": { completed: true, correct: 3, total: 3, at: "" },
      "2026-12-08": { completed: false, correct: 1, total: 3, at: "" },
      "2026-12-09": { completed: true, correct: 3, total: 3, at: "" },
    });
    expect(currentStreak(store, "2026-12-09")).toBe(1);
  });

  it("直近の履歴は新しい順で、未受験は null", () => {
    const store = storeWith({
      "2026-12-10": { completed: true, correct: 3, total: 3, at: "" },
      "2026-12-08": { completed: true, correct: 3, total: 3, at: "" },
    });
    const rows = recentDays(store, "2026-12-10", 3);
    expect(rows.map((row) => row.key)).toEqual(["2026-12-10", "2026-12-09", "2026-12-08"]);
    expect(rows[1].record).toBeNull();
    expect(rows[0].record?.completed).toBe(true);
  });

  it("保存キーが復習ダッシュボードと衝突しない", () => {
    expect(DAILY_STORAGE_KEY).not.toBe(REVIEW_STORAGE_KEY);
    expect(DAILY_STORAGE_KEY).toBe("algo-patterns.daily.v1");
  });
});
