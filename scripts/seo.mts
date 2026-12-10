import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { Resvg } from "@resvg/resvg-js";

import { CATEGORY_MAP } from "../src/engine/lesson";
import { LESSONS } from "../src/lessons";
import {
  buildSitemap,
  injectSeo,
  lessonFallbackHtml,
  lessonSeo,
  ogSvg,
  SITE,
} from "../src/lib/seo";

const dist = resolve("dist");
const template = await readFile(join(dist, "index.html"), "utf8");

let written = 0;
for (const lesson of LESSONS) {
  const meta = lessonSeo(lesson);
  const html = injectSeo(template, meta, lessonFallbackHtml(lesson), `${SITE.url}/#/lessons/${lesson.id}`);
  const file = join(dist, "lessons", lesson.id, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, "utf8");

  const category = CATEGORY_MAP.get(lesson.category);
  const svg = ogSvg({
    title: lesson.title,
    pattern: lesson.pattern,
    plate: lesson.plate,
    category: category?.label ?? lesson.category,
  });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  const image = join(dist, "og", "lessons", `${lesson.id}.png`);
  await mkdir(dirname(image), { recursive: true });
  await writeFile(image, png);
  written += 1;
}

await mkdir(join(dist, "lessons"), { recursive: true });
await writeFile(
  join(dist, "lessons", "index.html"),
  `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${SITE.url}/#/lessons"><title>図鑑 — ${SITE.name}</title></head><body><p><a href="${SITE.url}/#/lessons">図鑑を開く</a></p></body></html>`,
  "utf8"
);

await writeFile(join(dist, "sitemap.xml"), buildSitemap(LESSONS.map((lesson) => lesson.id)), "utf8");
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`, "utf8");

console.log(`静的 HTML: ${written} 図版 / OGP 画像 ${written} 枚 / sitemap.xml`);
