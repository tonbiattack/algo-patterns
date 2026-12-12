import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { EN_LESSONS } from "../src/i18n/en";
import { LESSONS } from "../src/lessons";
import {
  EXPORT_SCHEMA_VERSION,
  buildExportIndex,
  lessonExport,
  lessonMarkdown,
  validateExports,
} from "../src/lib/export-data";

/**
 * 全教材を JSON / Markdown で `dist/export/` に書き出す。
 * 索引・スキーマ・利用方法（README）も同時に生成する。
 *
 * `--check` を付けると、書き出さずに生成物が最新かを確かめる（CI 用）。
 */
const check = process.argv.includes("--check");
const lang = process.argv.includes("--lang=en") ? "en" : "ja";
const out = resolve(lang === "en" ? "dist/export/en" : "dist/export");

const source =
  lang === "en"
    ? LESSONS.map((lesson) => {
        const t = EN_LESSONS[lesson.id];
        return t
          ? {
              ...lesson,
              title: t.title,
              summary: t.summary,
              problem: t.problem ?? lesson.problem,
              insight: t.insight ?? lesson.insight,
              tags: t.tags ?? lesson.tags,
              pattern: t.pattern ?? lesson.pattern,
            }
          : lesson;
      })
    : LESSONS;
const all = source.map(lessonExport);
const index = buildExportIndex(source);
const problems = validateExports(all, index);
if (problems.length > 0) {
  for (const problem of problems.slice(0, 40)) console.error(`- ${problem}`);
  console.error(`教材データの検査で ${problems.length} 件の問題`);
  process.exit(1);
}

const schema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://tonbiattack.github.io/algo-patterns/export/schema.json",
  title: "応用アルゴリズム図鑑 教材データ",
  description: "1 教材ぶんの機械可読データ。教材定義から生成し、学習者のデータは含まない。",
  type: "object",
  required: [
    "schemaVersion",
    "id",
    "plate",
    "title",
    "pattern",
    "category",
    "difficulty",
    "summary",
    "tags",
    "problem",
    "inputSpec",
    "outputSpec",
    "constraints",
    "applicability",
    "counterexamples",
    "insight",
    "pitfalls",
    "complexity",
    "code",
    "steps",
    "cases",
    "relations",
    "verification",
    "links",
    "license",
  ],
  properties: {
    schemaVersion: { type: "string", const: EXPORT_SCHEMA_VERSION },
    id: { type: "string", pattern: "^[a-z0-9-]+$" },
    plate: { type: "integer", minimum: 1 },
    title: { type: "string", minLength: 1 },
    pattern: { type: "string" },
    category: {
      type: "object",
      required: ["id", "label"],
      properties: { id: { type: "string" }, label: { type: "string" } },
    },
    difficulty: { type: "string" },
    summary: { type: "string", minLength: 1 },
    tags: { type: "array", items: { type: "string" } },
    problem: { type: "string" },
    inputSpec: { type: "string" },
    outputSpec: { type: "string" },
    constraints: { type: "array", items: { type: "string" } },
    applicability: { type: "array", items: { type: "string" } },
    counterexamples: { type: "array", items: { type: "string" } },
    insight: { type: "string" },
    pitfalls: { type: "array", items: { type: "string" } },
    complexity: {
      type: "object",
      required: ["time", "space"],
      properties: { time: { type: "string" }, space: { type: "string" }, note: { type: "string" } },
    },
    code: {
      type: "object",
      required: ["ts", "python", "go"],
      properties: { ts: { type: "string" }, python: { type: "string" }, go: { type: "string" } },
    },
    steps: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: ["line", "note"],
        properties: { line: { type: "integer", minimum: 1 }, note: { type: "string" } },
      },
    },
    cases: {
      type: "array",
      items: {
        type: "object",
        required: ["label", "input", "expect"],
        properties: { label: { type: "string" }, input: { type: "string" }, expect: { type: "string" } },
      },
    },
    relations: {
      type: "array",
      items: {
        type: "object",
        required: ["id", "type", "label", "direction"],
        properties: {
          id: { type: "string" },
          type: { type: "string" },
          label: { type: "string" },
          direction: { enum: ["from", "to"] },
        },
      },
    },
    verification: {
      type: "object",
      required: ["executed"],
      properties: {
        executed: { type: "boolean" },
        languages: { type: "array", items: { type: "string" } },
        note: { type: "string" },
      },
    },
    links: {
      type: "object",
      required: ["page", "json", "markdown"],
      properties: { page: { type: "string" }, json: { type: "string" }, markdown: { type: "string" } },
    },
    license: { type: "string", const: "MIT" },
  },
};

const readme = [
  "# 教材データの書き出し",
  "",
  `スキーマ版: **${EXPORT_SCHEMA_VERSION}**`,
  "",
  "全教材を機械可読な JSON と Markdown で公開しています。教材定義（リポジトリの `src/lessons`）から生成しており、学習者の進捗・履歴・クイズ結果は含みません。",
  "",
  "## 取得方法",
  "",
  "- 索引: [`index.json`](./index.json) / 一覧は [`index.md`](./index.md)",
  "- 個別の JSON: `export/lessons/<id>.json`",
  "- 個別の Markdown: `export/lessons/<id>.md`",
  "- スキーマ: [`schema.json`](./schema.json)",
  "",
  "例: 2 数の和は [`lessons/two-sum.json`](./lessons/two-sum.json) と [`lessons/two-sum.md`](./lessons/two-sum.md)。",
  "",
  "## 項目",
  "",
  "| 項目 | 内容 |",
  "| --- | --- |",
  "| `schemaVersion` | スキーマの版。破壊的変更のときだけ上げる |",
  "| `problem` / `inputSpec` / `outputSpec` | このサイト用に書いた問題の要約・入出力の仕様 |",
  "| `applicability` / `counterexamples` | 使える条件・使えない条件 |",
  "| `complexity` / `bruteForce` | 計算量 |",
  "| `code.ts` / `code.python` / `code.go` | 3 言語のコード |",
  "| `steps` | 既定入力でのトレース（行番号と説明） |",
  "| `cases` | 境界値などのケース |",
  "| `relations` | 前提・応用・代替・類似の関係 |",
  "| `verification` | 3 言語の実行照合の有無 |",
  "",
  "## 注意",
  "",
  "- 外部サイトの問題文・画像は含みません。問題の説明はこのサイトの教材として書いたものです。",
  "- 学習者のデータ（学習履歴・クイズ結果・メモ）は含みません。",
  "- 数値・リンク・コードは生成時点の教材定義が正本です。",
  "",
  "## ライセンス",
  "",
  "このリポジトリと同じ MIT ライセンスです。引用するときは出典（応用アルゴリズム図鑑 / tonbiattack/algo-patterns）を添えてください。",
  "",
].join("\n");

const indexData = {
  ...index,
  lessons: index.lessons.map((entry) => {
    const data = all.find((item) => item.id === entry.id);
    return data
      ? { ...entry, title: data.title, pattern: data.pattern, complexity: data.complexity }
      : entry;
  }),
};
if (check) {
  const problems2: string[] = [];
  const read = async (path: string) => {
    try {
      return await readFile(join(out, path), "utf8");
    } catch {
      return null;
    }
  };
  const expectFile = async (path: string, expected: string) => {
    const actual = await read(path);
    if (actual === null) problems2.push(`生成物がない: ${path}`);
    else if (actual !== expected) problems2.push(`生成物が古い: ${path}`);
  };
  await expectFile("index.json", JSON.stringify(indexData, null, 2) + "\n");
  await expectFile("schema.json", JSON.stringify(schema, null, 2) + "\n");
  await expectFile("README.md", readme);
  await expectFile("index.md", indexMarkdown());
  for (const data of all) {
    await expectFile(`lessons/${data.id}.json`, JSON.stringify(data, null, 2) + "\n");
    await expectFile(`lessons/${data.id}.md`, lessonMarkdown(data));
  }
  const files = await readdirSafe(out);
  if (problems2.length > 0) {
    for (const problem of problems2.slice(0, 20)) console.error(`- ${problem}`);
    console.error(`教材データの生成物が最新ではありません（${problems2.length} 件）。npm run export で再生成してください。`);
    process.exit(1);
  }
  if (files.length === 0) {
    console.error("教材データが書き出されていません。npm run build を実行してください。");
    process.exit(1);
  }
  console.log(`教材データ: ${all.length} 件・索引・スキーマ・README（最新）`);
} else {
  await mkdir(join(out, "lessons"), { recursive: true });
  for (const data of all) {
    await writeFile(join(out, "lessons", `${data.id}.json`), JSON.stringify(data, null, 2) + "\n", "utf8");
    await writeFile(join(out, "lessons", `${data.id}.md`), lessonMarkdown(data), "utf8");
  }
  await writeFile(join(out, "index.json"), JSON.stringify(indexData, null, 2) + "\n", "utf8");
  await writeFile(join(out, "index.md"), indexMarkdown(), "utf8");
  await writeFile(join(out, "schema.json"), JSON.stringify(schema, null, 2) + "\n", "utf8");
  await writeFile(join(out, "README.md"), readme, "utf8");
  console.log(`教材データ: ${all.length} 件を書き出し（索引・スキーマ・README 付き）`);
}

function indexMarkdown() {
  return [
    "# 教材データ索引",
    "",
    `スキーマ版: ${EXPORT_SCHEMA_VERSION} / 教材 ${indexData.counts.lessons} 件 / 実行照合 ${indexData.counts.executed} 件`,
    "",
    "| 図鑑番号 | 教材 | JSON | Markdown |",
    "| --- | --- | --- | --- |",
    ...indexData.lessons.map(
      (entry) =>
        `| ${entry.plate} | ${entry.title} | [json](${entry.json}) | [md](${entry.markdown}) |`,
    ),
    "",
  ].join("\n");
}

async function readdirSafe(path: string) {
  try {
    const { readdir } = await import("node:fs/promises");
    return await readdir(path);
  } catch {
    return [];
  }
}

