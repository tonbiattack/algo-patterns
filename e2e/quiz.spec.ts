import { expect, test } from "@playwright/test";

test.describe("クイズ", () => {
  test("解答すると判定と解説が出て、次の問題へ進める", async ({ page }) => {
    await page.goto("./#/quiz");
    await expect(
      page.getByRole("heading", { level: 1, name: /どの型を持ち出すか/ }),
    ).toBeVisible();
    await expect(page.getByText("01 / 15")).toBeVisible();

    const options = page.locator(".quiz-option");
    await expect(options).toHaveCount(4);
    await options.first().click();

    await expect(page.locator(".quiz-feedback")).toBeVisible();
    await expect(
      page.locator('.quiz-option[data-state="correct"]'),
    ).toHaveCount(1);
    await page.getByRole("button", { name: /次の問題/ }).click();
    await expect(page.getByText("02 / 15")).toBeVisible();
  });

  test("最後まで進めると結果と学習記録が残る", async ({ page }) => {
    await page.goto("./#/quiz");
    for (let i = 0; i < 15; i += 1) {
      await page.locator(".quiz-option").first().click();
      await page
        .getByRole("button", { name: i === 14 ? /結果を見る/ : /次の問題/ })
        .click();
    }

    await expect(
      page.getByRole("heading", { level: 1, name: "結果" }),
    ).toBeVisible();
    await expect(page.locator(".quiz-result__score")).toContainText("/ 15");
    await expect(page.locator(".quiz-review li")).toHaveCount(15);

    const saved = await page.evaluate(() =>
      localStorage.getItem("algo-patterns:progress:v1"),
    );
    expect(saved).toContain("pattern-selection");

    await page.getByRole("button", { name: "もう一度解く" }).click();
    await expect(page.getByText("01 / 15")).toBeVisible();
  });
});

test.describe("ランダム出題", () => {
  test("seed を固定すると同じ問題が出て、結果が記録される", async ({
    page,
  }) => {
    await page.goto("./#/quiz/random?seed=42");
    const first = await page.locator(".quiz-prompt").innerText();
    const total = await page.locator(".quiz-progress").innerText();
    expect(total).toMatch(/01 \/ \d+/);

    await page.reload();
    await expect(page.locator(".quiz-prompt")).toHaveText(first);

    const count = Number(total.match(/\/ (\d+)/)?.[1] ?? 1);
    for (let i = 0; i < count; i += 1) {
      await page.locator(".quiz-option").first().click();
      await page
        .getByRole("button", {
          name: i === count - 1 ? /結果を見る/ : /次の問題/,
        })
        .click();
    }
    await expect(
      page.getByRole("heading", { level: 1, name: "結果" }),
    ).toBeVisible();
    await expect(page.locator(".quiz-result__score")).toContainText(
      `/ ${count}`,
    );

    const saved = await page.evaluate(() =>
      localStorage.getItem("algo-patterns:progress:v1"),
    );
    expect(saved).toContain("random-selection");
    const history = await page.evaluate(() =>
      localStorage.getItem("algo-patterns:quiz:random:v1"),
    );
    expect(history).toContain('"seed":42');

    await page.getByRole("button", { name: /同じ seed でもう一度/ }).click();
    await expect(page.locator(".quiz-prompt")).toHaveText(first);
  });

  test("条件で絞ると該当数が変わる", async ({ page }) => {
    await page.goto("./#/quiz/random");
    await page.getByLabel("カテゴリ").selectOption("array-string");
    await page.getByRole("button", { name: /出題する/ }).click();
    await expect(page.locator(".quiz-progress")).toContainText("/");

    await page.goto("./#/quiz/random");
    await page.reload();
    await page.getByLabel("難易度").selectOption("basic");
    await page.getByRole("button", { name: /出題する/ }).click();
    await expect(page.locator(".quiz-prompt")).toBeVisible();
  });
});

test.describe("計算量クイズ", () => {
  test("コードと前提を見て答え、操作回数の例が出る", async ({ page }) => {
    await page.goto("./#/quiz/complexity");
    await expect(
      page.getByRole("heading", { name: "コードから計算量を読む" }),
    ).toBeVisible();
    await expect(page.locator(".qcode")).toContainText("for");
    await expect(page.getByText(/前提:/)).toBeVisible();
    await expect(page.locator(".quiz-option")).toHaveCount(4);

    await page.locator(".quiz-option").nth(2).click();
    await expect(page.locator(".quiz-feedback")).toBeVisible();
    await expect(page.getByText(/操作回数の例/)).toBeVisible();
    await page.getByRole("button", { name: /次の問題/ }).click();
    await expect(page.locator(".quiz-progress")).toContainText("02 /");
  });
});

test("step prediction quiz scores a fixed seed", async ({ page }) => {
  await page.goto("/#/quiz/steps?seed=42");
  await expect(
    page.getByRole("heading", { name: "次の一手を読む" }),
  ).toBeVisible();
  await expect(page.locator(".quiz-option")).toHaveCount(4);
  const prompt = await page.locator(".quiz-prompt").innerText();
  await page.locator(".quiz-option").first().click();
  await expect(page.locator(".quiz-feedback")).toBeVisible();
  await page.getByRole("button", { name: /次の問題/ }).click();
  await expect(page.locator(".quiz-progress")).toContainText("02 / 12");

  await page.goto("/#/quiz/steps?seed=42");
  await expect(page.locator(".quiz-prompt")).toHaveText(prompt);
});

test("fill quiz blanks a line and scores the answer", async ({ page }) => {
  await page.goto("/#/quiz/fill?seed=5");
  await expect(
    page.getByRole("heading", { name: "コードの要所を埋める" }),
  ).toBeVisible();
  await expect(page.locator(".qcode")).toContainText("▁▁");
  await expect(page.locator(".quiz-option")).toHaveCount(4);
  await page.locator(".quiz-option").first().click();
  await expect(page.locator(".quiz-feedback")).toBeVisible();
  await page.getByRole("button", { name: /次の問題/ }).click();
  await expect(page.locator(".quiz-progress")).toContainText("02 /");
});

test("反例探索は前提を破る入力で 2 つの結果が割れる", async ({ page }) => {
  await page.goto("./#/quiz/counterexample");
  await expect(
    page.getByRole("heading", { name: /前提が崩れる入力を探す/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "例: 1,3,4|6" }).click();
  await page.getByRole("button", { name: "実行して比べる" }).click();
  await expect(page.locator(".quiz-feedback")).toContainText(
    "前提が崩れました",
  );
  await expect(page.locator(".quiz-feedback")).toContainText("破れる不変条件");
  await page.getByRole("button", { name: "実行して比べる" }).click();
  await expect(page.getByText("破れた例 1 / 10")).toBeVisible();
});
