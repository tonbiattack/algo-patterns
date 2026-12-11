import type { Lesson } from "../engine/lesson";

export const SITE = {
  name: "アルゴリズム図鑑",
  latin: "Algo Atlas",
  url: "https://tonbiattack.github.io/algo-patterns",
  description:
    "解き方を、目で追える図鑑に。配列からビットまでを、実際に動くコードと図で確かめる学習サイト。",
  twitter: "summary_large_image",
};

export interface SeoMeta {
  title: string;
  description: string;
  canonical: string;
  image: string;
  imageAlt: string;
  jsonLd: Record<string, unknown>;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function lessonUrl(id: string): string {
  return `${SITE.url}/lessons/${id}/`;
}

export function lessonImage(id: string): string {
  return `${SITE.url}/og/lessons/${id}.png`;
}

/** 一覧・詳細・教材で重複しないタイトルにする。 */
export function lessonSeo(lesson: Lesson): SeoMeta {
  const title = `${lesson.title}（${lesson.pattern}）— ${SITE.name}`;
  const description = `${lesson.summary} 計算量 ${lesson.complexity.time} / 空間 ${lesson.complexity.space}。`;
  return {
    title,
    description,
    canonical: lessonUrl(lesson.id),
    image: lessonImage(lesson.id),
    imageAlt: `${lesson.title} の図版`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: lesson.title,
      description: lesson.summary,
      inLanguage: "ja",
      url: lessonUrl(lesson.id),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
      about: lesson.tags,
      keywords: [lesson.pattern, ...lesson.tags].join(", "),
    },
  };
}

export function lessonFallbackHtml(lesson: Lesson): string {
  return [
    `<h1>${escapeHtml(lesson.title)}</h1>`,
    `<p>${escapeHtml(lesson.summary)}</p>`,
    `<p>計算量: 時間 ${escapeHtml(lesson.complexity.time)} / 空間 ${escapeHtml(lesson.complexity.space)}</p>`,
    `<p>${escapeHtml(lesson.problem)}</p>`,
    `<p>${escapeHtml(lesson.insight)}</p>`,
    `<p><a href="${SITE.url}/#/lessons/${lesson.id}">図鑑で開く</a></p>`,
  ].join("\n      ");
}

export function injectSeo(template: string, meta: SeoMeta, fallbackHtml: string, redirectTo?: string): string {
  const [canonicalPath, canonicalHash] = meta.canonical.split('#')
  const canonicalBase = canonicalPath.split('?')[0]
  const hashSuffix = canonicalHash ? `#${canonicalHash}` : ''
  const head = [
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<link rel="alternate" hreflang="ja" href="${escapeHtml(`${canonicalBase}?lang=ja${hashSuffix}`)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(`${canonicalBase}?lang=en${hashSuffix}`)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.canonical)}" />`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE.name)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    `<meta property="og:locale" content="ja_JP" />`,
    `<meta property="og:locale:alternate" content="en_US" />`,
    `<meta name="twitter:card" content="${SITE.twitter}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    `<script type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>`,
  ].join("    ");

  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace("</head>", `    ${head}\n  </head>`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"></div>\n    <noscript>\n      <main>\n      ${fallbackHtml}\n      </main>\n    </noscript>${
      redirectTo ? `\n    <script>if (!location.hash) { const target = new URL(${JSON.stringify(redirectTo)}); if (new URLSearchParams(location.search).get("lang") === "en") target.search = "?lang=en"; location.replace(target.toString()); }</script>` : ""
    }`
  );
  return html;
}

export function buildSitemap(ids: string[], pages: string[] = []): string {
  const urls = [
    `${SITE.url}/`,
    `${SITE.url}/lessons/`,
    ...pages.map((page) => `${SITE.url}/${page.replace(/^\/|\/$/g, "")}/`),
    ...ids.map((id) => lessonUrl(id)),
  ];
  const rows = urls
    .map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

export function ogSvg(input: { title: string; pattern: string; plate: number; category: string }): string {
  const words = Array.from(input.title);
  const lines: string[] = [];
  for (let i = 0; i < words.length; i += 14) lines.push(words.slice(i, i + 14).join(""));
  const title = lines
    .map((line, index) => `<text x="80" y="${250 + index * 82}" class="title">${escapeHtml(line)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <style>
    .title { font-family: "Noto Serif CJK JP", "Yu Mincho", serif; font-size: 68px; font-weight: 700; fill: #1b2124; }
    .meta { font-family: "Noto Sans CJK JP", "Yu Gothic", sans-serif; font-size: 30px; fill: #465054; }
    .plate { font-family: "Noto Sans CJK JP", sans-serif; font-size: 24px; fill: #ad3520; letter-spacing: 4px; }
    .site { font-family: "Noto Sans CJK JP", sans-serif; font-size: 26px; fill: #5f676b; }
  </style>
  <rect width="1200" height="630" fill="#f5f1e7" />
  <rect x="0" y="0" width="1200" height="10" fill="#ad3520" />
  <text x="80" y="120" class="plate">図版 ${input.plate}</text>
  <text x="80" y="170" class="meta">${escapeHtml(input.pattern)} · ${escapeHtml(input.category)}</text>
  ${title}
  <text x="80" y="560" class="site">${escapeHtml(SITE.name)} — ${escapeHtml(SITE.latin)}</text>
  <text x="80" y="600" class="meta">${escapeHtml(SITE.url.replace(/^https?:\/\//, ""))}</text>
</svg>`;
}
