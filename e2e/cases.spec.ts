import { expect, test } from "@playwright/test";

test.describe("実務事例", () => {
  test("事例を絞り込み、実在例と架空例を区別して読める", async ({ page }) => {
    await page.goto("./#/cases");
    await expect(
      page.getByRole("heading", { level: 1, name: /実務での使いどころ/ }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(15);

    // 実在の採用例には外部リンクがある
    const documented = page
      .getByRole("article")
      .filter({ hasText: "実在の採用例" });
    await expect(documented).not.toHaveCount(0);
    await expect(
      documented.first().getByRole("link", { name: /↗/ }),
    ).toHaveAttribute("href", /^https:\/\//);

    // 架空の設計演習に絞ると件数が減る
    await page.getByRole("button", { name: "架空の設計演習" }).click();
    await expect(page.getByRole("article").first()).toContainText(
      "架空の例（設計演習）",
    );
    await expect(page.getByRole("article")).not.toHaveCount(15);

    // 検索でパターン名から絞れる
    await page.getByRole("button", { name: "すべて" }).click();
    await page.getByRole("searchbox").fill("レート制限");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.locator(".case-card__example")).toContainText("拒否");
  });

  test("関連する図版へ移動できる", async ({ page }) => {
    await page.goto("./#/cases");
    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      page
        .getByRole("article")
        .filter({ hasText: "2 つのテーブルを ID で突き合わせる" })
        .getByRole("link", { name: "2 数の和" })
        .click(),
    ]);
    await expect(popup).toHaveURL(/#\/lessons\/two-sum/);
    await expect(
      popup.getByRole("heading", { level: 1, name: /2 数の和/ }),
    ).toBeVisible();
  });
});
