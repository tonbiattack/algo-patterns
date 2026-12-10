import { expect, test } from "@playwright/test";

test("復習ダッシュボードは当日の復習とカテゴリ別の記録を出す", async ({ page }) => {
  await page.addInitScript(() => {
    const now = new Date();
    const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).toISOString();
    window.localStorage.setItem(
      "algo-patterns.review.v1",
      JSON.stringify({
        version: 1,
        cards: {
          "selection:two-sum": {
            questionId: "selection:two-sum",
            lessonId: "two-sum",
            category: "解法選択",
            variant: "two-sum",
            attempts: 2,
            correct: 0,
            streak: 0,
            lastAt: now.toISOString(),
            due,
          },
          "complexity:sum-loop": {
            questionId: "complexity:sum-loop",
            lessonId: "array-scan",
            category: "計算量",
            variant: "sum-loop",
            attempts: 3,
            correct: 2,
            streak: 0,
            lastAt: now.toISOString(),
            due,
          },
        },
      })
    );
  });
  await page.goto("./#/review");
  await expect(page.getByRole("heading", { name: "復習ダッシュボード" })).toBeVisible();
  await expect(page.getByText("今日の復習（2 件）")).toBeVisible();
  await expect(page.getByText("未習得").first()).toBeVisible();
  await expect(page.getByRole("table").getByText("解法選択")).toBeVisible();
  const lessonHref = await page.locator(".review__lesson a").first().getAttribute("href");
  expect(lessonHref).toContain("#/lessons/two-sum");
});

test("復習の予定が無いときは空の案内を出す", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.removeItem("algo-patterns.review.v1"));
  await page.goto("./#/review");
  await expect(page.getByText(/今日の復習はありません/)).toBeVisible();
});
