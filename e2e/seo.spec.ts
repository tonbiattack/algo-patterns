import { expect, test } from "@playwright/test";

test("教材ごとの静的 HTML は OGP・canonical・代替本文を持つ", async ({ request }) => {
  const response = await request.get("./lessons/two-sum/");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('property="og:title"');
  expect(html).toContain('rel="canonical" href="https://tonbiattack.github.io/algo-patterns/lessons/two-sum/"');
  expect(html).toContain('property="og:image" content="https://tonbiattack.github.io/algo-patterns/og/lessons/two-sum.png"');
  expect(html).toContain("<noscript>");
  expect(html).toContain("2 数の和");
});

test("sitemap・robots・OGP 画像を配信している", async ({ request }) => {
  const sitemap = await request.get("./sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain("<loc>https://tonbiattack.github.io/algo-patterns/lessons/two-sum/</loc>");
  expect((xml.match(/<loc>/g) ?? []).length).toBeGreaterThan(190);

  const robots = await request.get("./robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Sitemap: https://tonbiattack.github.io/algo-patterns/sitemap.xml");

  const image = await request.get("./og/lessons/two-sum.png");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/png");
});

test("静的 URL を開くと図鑑の教材へ遷移する", async ({ page }) => {
  await page.goto("./lessons/two-sum/");
  await expect(page).toHaveURL(/#\/lessons\/two-sum/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("2 数の和");
});

test("英語の静的 HTML は lang・canonical・hreflang を持つ", async ({ request }) => {
  const response = await request.get("./en/lessons/two-sum/");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('<html lang="en">');
  expect(html).toContain('rel="canonical" href="https://tonbiattack.github.io/algo-patterns/?lang=en#/lessons/two-sum"');
  expect(html).toContain('hreflang="ja" href="https://tonbiattack.github.io/algo-patterns/?lang=ja#/lessons/two-sum"');
  expect(html).toContain('hreflang="x-default" href="https://tonbiattack.github.io/algo-patterns/lessons/two-sum/"');
  expect(html).toContain("Find two numbers");
  expect(html).toContain("<noscript>");
});

test("英語の静的 URL を開くと英語の教材へ遷移する", async ({ page }) => {
  await page.goto("./en/lessons/two-sum/");
  await expect(page).toHaveURL(/lang=en/);
  await expect(page).toHaveURL(/#\/lessons\/two-sum/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/two numbers/i);
});

test("英語ルートは主要画面が英語で表示される", async ({ page }) => {
  for (const route of ["", "lessons", "quiz", "verification", "cases", "plan"]) {
    await page.goto(`./?lang=en#/${route}`);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    const text = (await h1.innerText()).trim();
    expect(text, route).toMatch(/[A-Za-z]/);
    expect(text, route).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
  }
});

