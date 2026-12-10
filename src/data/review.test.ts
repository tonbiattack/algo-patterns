import { describe, expect, it } from "vitest";
import {
  LEGACY_REVIEW_KEY,
  REVIEW_INTERVALS,
  REVIEW_STORAGE_KEY,
  categoryAccuracy,
  dueCards,
  emptyReviewStore,
  gradeAnswer,
  loadReviewStore,
  mastery,
  parseReviewStore,
  saveReviewStore,
} from "./review";

const at = (iso: string) => new Date(`${iso}T00:00:00`);

function answer(correct: boolean, now: Date, id = "selection:q1") {
  return gradeAnswer(
    emptyReviewStore(),
    { questionId: id, lessonId: "two-sum", category: "解法選択", correct, variant: "v1" },
    now
  );
}

function memoryStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
}

describe("復習スケジュール", () => {
  it("誤答は同じ日に復習対象になる", () => {
    const store = answer(false, at("2026-12-10"));
    const card = store.cards["selection:q1"];
    expect(card.streak).toBe(0);
    expect(card.attempts).toBe(1);
    expect(card.correct).toBe(0);
    expect(new Date(card.due).getTime()).toBeGreaterThan(at("2026-12-10").getTime());
    expect(new Date(card.due).getTime()).toBeLessThanOrEqual(new Date("2026-12-10T23:59:59.999").getTime());
    expect(dueCards(store, at("2026-12-10")).map((c) => c.questionId)).toEqual(["selection:q1"]);
  });

  it("連続正解で 1・3・7・14・30 日後の順に伸び、30 日で頭打ちになる", () => {
    let store = emptyReviewStore();
    const days: number[] = [];
    for (let streak = 1; streak <= 8; streak += 1) {
      const now = at("2026-12-10");
      store = gradeAnswer(
        store,
        { questionId: "selection:q1", lessonId: "two-sum", category: "解法選択", correct: true },
        now
      );
      const card = store.cards["selection:q1"];
      expect(card.streak).toBe(streak);
      days.push(Math.round((new Date(card.due).getTime() - at("2026-12-10").getTime()) / 86_400_000));
    }
    expect(days).toEqual([1, 3, 7, 14, 30, 30, 30, 30]);
    expect(REVIEW_INTERVALS).toEqual([0, 1, 3, 7, 14, 30]);
  });

  it("誤答すると連続正解がリセットされ、同日に戻る", () => {
    let store = gradeAnswer(
      emptyReviewStore(),
      { questionId: "selection:q1", lessonId: "two-sum", category: "解法選択", correct: true },
      at("2026-12-01")
    );
    store = gradeAnswer(
      store,
      { questionId: "selection:q1", lessonId: "two-sum", category: "解法選択", correct: true },
      at("2026-12-02")
    );
    expect(store.cards["selection:q1"].streak).toBe(2);
    store = gradeAnswer(
      store,
      { questionId: "selection:q1", lessonId: "two-sum", category: "解法選択", correct: false },
      at("2026-12-03")
    );
    expect(store.cards["selection:q1"].streak).toBe(0);
    expect(store.cards["selection:q1"].attempts).toBe(3);
    expect(store.cards["selection:q1"].correct).toBe(2);
    expect(dueCards(store, at("2026-12-03"))).toHaveLength(1);
  });

  it("日付境界では翌日 0 時以降に復習対象になる", () => {
    const store = answer(true, new Date("2026-12-10T23:59:59"));
    expect(dueCards(store, new Date("2026-12-10T23:59:59"))).toHaveLength(0);
    expect(dueCards(store, new Date("2026-12-11T00:00:01"))).toHaveLength(1);
  });

  it("旧形式（バージョンなし）の保存値を移行できる", () => {
    const legacy = JSON.stringify({
      "selection:old": {
        questionId: "selection:old",
        lessonId: "two-sum",
        category: "解法選択",
        correct: 2,
        attempts: 3,
        streak: 2,
        due: "2026-12-01T00:00:00.000Z",
        lastAt: "2026-11-29T00:00:00.000Z",
      },
    });
    const migrated = parseReviewStore(legacy);
    expect(migrated.version).toBe(1);
    expect(migrated.cards["selection:old"].correct).toBe(2);
    expect(migrated.cards["selection:old"].variant).toBe("");
  });

  it("壊れた保存値は空の状態として扱う", () => {
    expect(parseReviewStore("{not json").cards).toEqual({});
    expect(parseReviewStore(null).cards).toEqual({});
    expect(parseReviewStore("[1,2]").cards).toEqual({});
  });

  it("新しい保存キーが無ければ旧キーを読み、保存は新キーに行う", () => {
    const legacyCard = {
      questionId: "selection:q1",
      lessonId: "two-sum",
      category: "解法選択",
      attempts: 1,
      correct: 0,
      streak: 0,
      due: "2026-12-01T00:00:00.000Z",
      lastAt: "2026-12-01T00:00:00.000Z",
    };
    const storage = memoryStorage({ [LEGACY_REVIEW_KEY]: JSON.stringify({ "selection:q1": legacyCard }) });
    const loaded = loadReviewStore(storage);
    expect(loaded.cards["selection:q1"]).toBeDefined();
    saveReviewStore(storage, loaded);
    expect(storage.getItem(REVIEW_STORAGE_KEY)).toBeTruthy();
    expect(storage.getItem(REVIEW_STORAGE_KEY)).toContain("selection:q1");
  });

  it("入力が変わった問題を優先し、未習得を先に並べる", () => {
    const now = at("2026-12-10");
    let store = emptyReviewStore();
    store = gradeAnswer(store, { questionId: "a", lessonId: "l", category: "c", correct: false }, now);
    store = gradeAnswer(store, { questionId: "b", lessonId: "l", category: "c", correct: true, variant: "v1" }, at("2026-12-09"));
    const cards = dueCards(store, now, (card) => (card.questionId === "b" ? "v2" : undefined));
    expect(cards[0].questionId).toBe("b");
    expect(cards[0].variantChanged).toBe(true);
    expect(cards[1].questionId).toBe("a");
  });

  it("カテゴリ別正答率と習得状況を集計する", () => {
    let store = emptyReviewStore();
    store = gradeAnswer(store, { questionId: "a", lessonId: "l", category: "解法選択", correct: true }, at("2026-12-01"));
    store = gradeAnswer(store, { questionId: "a", lessonId: "l", category: "解法選択", correct: true }, at("2026-12-02"));
    store = gradeAnswer(store, { questionId: "a", lessonId: "l", category: "解法選択", correct: true }, at("2026-12-03"));
    store = gradeAnswer(store, { questionId: "b", lessonId: "l", category: "計算量", correct: false }, at("2026-12-04"));
    const rows = categoryAccuracy(store);
    expect(rows.find((row) => row.category === "解法選択")?.rate).toBe(1);
    expect(rows.find((row) => row.category === "計算量")?.rate).toBe(0);
    expect(mastery(store)).toEqual({ total: 2, mastered: 1, rate: 0.5 });
  });
});
