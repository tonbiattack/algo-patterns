import { access, readFile, stat } from "node:fs/promises";
import { join, resolve } from "node:path";

import { LESSONS } from "../src/lessons";
import { lessonImage, lessonUrl, SITE } from "../src/lib/seo";

const dist = resolve("dist");
const problems: string[] = [];
const titles = new Map<string, string>();

async function exists(path: string) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

for (const lesson of LESSONS) {
  const file = join(dist, "lessons", lesson.id, "index.html");
  if (!(await exists(file))) {
    problems.push(`${lesson.id}: 静的 HTML がありません`);
    continue;
  }
  const html = await readFile(file, "utf8");
  if (!html.includes(`rel="canonical" href="${lessonUrl(lesson.id)}"`)) problems.push(`${lesson.id}: canonical が違います`);
  if (!html.includes('property="og:title"')) problems.push(`${lesson.id}: og:title がありません`);
  if (!html.includes(`property="og:image" content="${lessonImage(lesson.id)}"`)) problems.push(`${lesson.id}: og:image が違います`);
  if (!html.includes("<noscript>")) problems.push(`${lesson.id}: 本文の代替がありません`);
  const match = html.match(/<title>([^<]+)<\/title>/);
  if (!match) {
    problems.push(`${lesson.id}: title がありません`);
  } else if (titles.has(match[1])) {
    problems.push(`${lesson.id}: title が ${titles.get(match[1])} と重複しています`);
  } else {
    titles.set(match[1], lesson.id);
  }
  const image = join(dist, "og", "lessons", `${lesson.id}.png`);
  if (!(await exists(image))) {
    problems.push(`${lesson.id}: OGP 画像がありません`);
  } else if ((await stat(image)).size < 1000) {
    problems.push(`${lesson.id}: OGP 画像が小さすぎます`);
  }
}

for (const lesson of LESSONS) {
  const enFile = join(dist, "en", "lessons", lesson.id, "index.html");
  if (!(await exists(enFile))) {
    problems.push(`${lesson.id}: English static HTML is missing`);
    continue;
  }
  const enHtml = await readFile(enFile, "utf8");
  const enUrl = `${SITE.url}/?lang=en#/lessons/${lesson.id}`;
  if (!enHtml.includes('<html lang="en">')) problems.push(`${lesson.id}: English page is not lang=en`);
  const enDescription = /<meta name="description" content="([^"]*)"/.exec(enHtml)?.[1] ?? '';
  if (!/[A-Za-z]/.test(enDescription)) problems.push(`${lesson.id}: English meta description is missing`);
  if (/[ぁ-んァ-ヶ一-龠]/.test(enDescription)) problems.push(`${lesson.id}: English meta description contains Japanese`);
  if (!enHtml.includes('content="Algo Atlas"')) problems.push(`${lesson.id}: English og:site_name is not Algo Atlas`);
  if (!enHtml.includes(`hreflang="x-default" href="${SITE.url}/lessons/${lesson.id}/"`)) {
    problems.push(`${lesson.id}: x-default does not point at the Japanese page`);
  }
  if (!enHtml.includes(`rel="canonical" href="${enUrl}"`)) problems.push(`${lesson.id}: English canonical is wrong`);
  if (!enHtml.includes("<noscript>")) problems.push(`${lesson.id}: English page has no fallback body`);
}

const sitemap = await readFile(join(dist, "sitemap.xml"), "utf8");
for (const lesson of LESSONS) {
  if (!sitemap.includes(`<loc>${lessonUrl(lesson.id)}</loc>`)) problems.push(`${lesson.id}: sitemap にありません`);
  if (!sitemap.includes(`<loc>${SITE.url}/en/lessons/${lesson.id}/</loc>`)) problems.push(`${lesson.id}: sitemap に英語版がありません`);
}
if (!sitemap.includes(`<loc>${SITE.url}/</loc>`)) problems.push("sitemap にホームがありません");
const robots = await readFile(join(dist, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${SITE.url}/sitemap.xml`)) problems.push("robots.txt に sitemap がありません");

if (problems.length > 0) {
  console.error(`SEO の欠落 ${problems.length} 件:`);
  for (const problem of problems.slice(0, 40)) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`SEO: ${LESSONS.length} 図版（日英）の静的 HTML・OGP 画像・sitemap を確認しました`);

