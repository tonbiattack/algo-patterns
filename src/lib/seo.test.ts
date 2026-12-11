import { describe, expect, it } from "vitest";

import { LESSONS } from "../lessons";
import {
  buildSitemap,
  escapeHtml,
  injectSeo,
  lessonFallbackHtml,
  lessonSeo,
  lessonUrl,
  ogSvg,
  SITE,
} from "./seo";

describe("seo", () => {
  it("HTML の特殊文字をエスケープする", () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
  });

  it("言語別の hreflang と OGP ロケールを出す", () => {
    const meta = lessonSeo(LESSONS[0]);
    const html = injectSeo("<!doctype html><html><head></head><body><div id=\"root\"></div></body></html>", meta, "fallback");
    expect(html).toContain('hreflang="ja"');
    expect(html).toContain('hreflang="en"');
    expect(html).toContain("?lang=en");
    expect(html).toContain('og:locale:alternate');
  });

  it("教材のタイトル・説明・canonical が重複しない", () => {
    const metas = LESSONS.map(lessonSeo);
    expect(new Set(metas.map((meta) => meta.title)).size).toBe(LESSONS.length);
    for (const meta of metas) {
      expect(meta.title.length).toBeGreaterThan(8);
      expect(meta.description.length).toBeGreaterThan(20);
      expect(meta.canonical).toMatch(/^https:\/\/tonbiattack\.github\.io\/algo-patterns\/lessons\/[a-z0-9-]+\/$/);
    }
    expect(lessonUrl("two-sum")).toBe(`${SITE.url}/lessons/two-sum/`);
  });

  it("meta を head に、代替本文を noscript に入れる", () => {
    const lesson = LESSONS[0];
    const html = injectSeo(
      "<html><head><title>古い</title></head><body><div id=\"root\"></div></body></html>",
      lessonSeo(lesson),
      lessonFallbackHtml(lesson)
    );
    expect(html).toContain(`<title>${lessonSeo(lesson).title}</title>`);
    expect(html).toContain('property="og:image"');
    expect(html).toContain("application/ld+json");
    expect(html).toContain("<noscript>");
    expect(html).toContain(escapeHtml(lesson.title));
    expect(html).not.toContain("古い");
  });

  it("sitemap はホーム・一覧・全教材を含む", () => {
    const xml = buildSitemap(LESSONS.map((lesson) => lesson.id));
    expect(xml).toContain(`<loc>${SITE.url}/</loc>`);
    expect(xml).toContain(`<loc>${SITE.url}/lessons/</loc>`);
    for (const lesson of LESSONS) expect(xml).toContain(`<loc>${lessonUrl(lesson.id)}</loc>`);
    expect((xml.match(/<url>/g) ?? []).length).toBe(LESSONS.length + 2);
  });

  it("OGP の SVG はタイトルと図版番号を含む", () => {
    const svg = ogSvg({ title: "2 数の和を 1 回の走査で見つける", pattern: "Hash Map", plate: 1, category: "配列・文字列" });
    expect(svg).toContain("図版 1");
    expect(svg).toContain("Hash Map");
    expect(svg).toContain("width=\"1200\"");
    expect(svg).toContain("height=\"630\"");
  });
});
