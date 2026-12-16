import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "./", name: "ホーム" },
  { path: "./#/lessons", name: "図鑑" },
  { path: "./#/lessons/two-sum", name: "教材" },
  { path: "./#/quiz", name: "クイズ" },
  { path: "./#/quiz/random", name: "ランダム出題" },
  { path: "./#/quiz/generated?seed=7", name: "自動生成クイズ" },
  { path: "./#/quiz/complexity", name: "計算量クイズ" },
  { path: "./#/quiz/steps?seed=42", name: "ステップ予測クイズ" },
  { path: "./#/quiz/fill?seed=5", name: "穴埋めクイズ" },
  { path: "./#/quiz/random?seed=42", name: "ランダム出題（出題中）" },
  { path: "./#/quiz/bugs", name: "バグ修正チャレンジ" },
  { path: "./#/quiz/game?seed=1", name: "クイズゲーム" },
  { path: "./#/review", name: "復習ダッシュボード" },
  { path: "./#/daily", name: "デイリーチャレンジ" },
  { path: "./#/roadmap", name: "ロードマップ" },
  { path: "./#/verification", name: "検証" },
  { path: "./#/compare", name: "比較" },
  { path: "./#/compare/two-pointers-vs-hash", name: "比較の詳細" },
  { path: "./#/compare/speed", name: "操作回数と実測時間" },
  { path: "./#/course", name: "学習コース" },
  { path: "./#/edge-cases", name: "境界値と壊れた入力" },
  { path: "./#/complexity", name: "計算量" },
  { path: "./#/cases", name: "実務事例" },
  { path: "./#/diagnose", name: "診断" },
  { path: "./#/map", name: "つながり" },
  { path: "./#/slideshow?scope=custom&ids=two-sum", name: "スライドショー" },
];

for (const target of PAGES) {
  test(`${target.name} に重大なアクセシビリティ違反がない`, async ({
    page,
  }) => {
    await page.goto(target.path);
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const serious = results.violations.filter(
      (violation) =>
        violation.impact === "serious" || violation.impact === "critical",
    );
    const detail = serious
      .map(
        (violation) =>
          `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`,
      )
      .join("\n");
    expect(serious, detail).toEqual([]);
  });
}



