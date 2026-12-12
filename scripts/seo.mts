import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { Resvg } from "@resvg/resvg-js";

import { CATEGORY_MAP } from "../src/engine/lesson";
import { EN_LESSONS } from "../src/i18n/en";
import { LESSONS } from "../src/lessons";
import {
  buildSitemap,
  escapeHtml,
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

// English static pages: same content, lang=en, canonical with ?lang=en.
let writtenEn = 0;
for (const lesson of LESSONS) {
  const t = EN_LESSONS[lesson.id];
  const base = lessonSeo(lesson);
  const title = `${t?.title ?? lesson.title} (${t?.pattern ?? lesson.pattern}) — ${SITE.latin}`;
  const summary = t?.summary ?? lesson.summary;
  const canonical = `${SITE.url}/?lang=en#/lessons/${lesson.id}`;
  const fallback = [
    `<h1>${escapeHtml(t?.title ?? lesson.title)}</h1>`,
    `<p>${escapeHtml(summary)}</p>`,
    `<p>${escapeHtml(`Time ${lesson.complexity.time} / space ${lesson.complexity.space}`)}</p>`,
    `<p><a href="${canonical}">Open in Algo Atlas</a></p>`,
  ].join("\n      ");
  const englishJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: t?.title ?? lesson.title,
    description: summary,
    inLanguage: 'en',
    url: canonical,
    isPartOf: { '@type': 'WebSite', name: 'Algo Atlas', url: SITE.url },
    about: [t?.pattern ?? lesson.pattern],
  };
  const html = injectSeo(
    template,
    { ...base, title, description: summary, canonical, imageAlt: `${t?.title ?? lesson.title} plate` },
    fallback,
    canonical
  )
    .replace(/<html lang="ja">/, '<html lang="en">')
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(summary)}" />`)
    .replace('<meta property="og:site_name" content="アルゴリズム図鑑" />', '<meta property="og:site_name" content="Algo Atlas" />')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(englishJsonLd)}</script>`)
    .replace(`hreflang="x-default" href="${canonical}"`, `hreflang="x-default" href="${SITE.url}/lessons/${lesson.id}/"`);
  const file = join(dist, "en", "lessons", lesson.id, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, "utf8");
  writtenEn += 1;
}

await mkdir(join(dist, "lessons"), { recursive: true });
await writeFile(
  join(dist, "lessons", "index.html"),
  `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${SITE.url}/#/lessons"><title>図鑑 — ${SITE.name}</title></head><body><p><a href="${SITE.url}/#/lessons">図鑑を開く</a></p></body></html>`,
  "utf8"
);

const sitemap = buildSitemap(LESSONS.map((lesson) => lesson.id)).replace(
  "</urlset>",
  `${LESSONS.map((lesson) => `  <url><loc>${SITE.url}/en/lessons/${lesson.id}/</loc></url>`).join("\n")}\n</urlset>`
);
await writeFile(join(dist, "sitemap.xml"), sitemap, "utf8");
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`, "utf8");

console.log(`静的 HTML: ${written} 図版（日）/ ${writtenEn} 図版（英） / OGP 画像 ${written} 枚 / sitemap.xml`);


