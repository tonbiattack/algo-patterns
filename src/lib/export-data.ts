import { CATEGORY_MAP } from '../engine/lesson';
import type { Lesson } from '../engine/lesson';
import { EXEC_EXCLUDED_REASONS, EXEC_VERIFIED } from '../data/verification';
import { RELATION_LABEL, RELATIONS } from '../data/map';

/**
 * 教材を機械可読な形へ変換する。サイトの表示とビルド時の書き出しで同じ関数を使い、
 * 教材定義（src/lessons）だけを情報源にする。
 */
export const EXPORT_SCHEMA_VERSION = '1.0';

export interface ExportedStep {
  line: number;
  note: string;
}

export interface ExportedCase {
  label: string;
  input: string;
  expect: string;
}

export interface ExportedRelation {
  id: string;
  type: string;
  label: string;
  direction: 'from' | 'to';
}

export interface LessonExport {
  schemaVersion: string;
  id: string;
  plate: number;
  title: string;
  pattern: string;
  category: { id: string; label: string };
  difficulty: string;
  summary: string;
  tags: string[];
  problem: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string[];
  applicability: string[];
  counterexamples: string[];
  insight: string;
  pitfalls: string[];
  complexity: { time: string; space: string; note?: string };
  bruteForce?: { name: string; time: string; space: string; description: string };
  code: { ts: string; python: string; go: string };
  steps: ExportedStep[];
  cases: ExportedCase[];
  relations: ExportedRelation[];
  verification: { executed: boolean; languages: string[]; note?: string };
  links: { page: string; json: string; markdown: string };
  license: 'MIT';
}

export interface ExportIndex {
  schemaVersion: string;
  generatedBy: string;
  license: 'MIT';
  counts: { lessons: number; executed: number; relationEdges: number };
  lessons: { id: string; plate: number; title: string; json: string; markdown: string }[];
}

const SITE = 'https://tonbiattack.github.io/algo-patterns/';

export function lessonExport(lesson: Lesson): LessonExport {
  const category = CATEGORY_MAP.get(lesson.category)!;
  const relations: ExportedRelation[] = [];
  for (const relation of RELATIONS) {
    if (relation.from === lesson.id) {
      relations.push({
        id: relation.to,
        type: relation.type,
        label: RELATION_LABEL[relation.type],
        direction: 'from',
      });
    } else if (relation.to === lesson.id) {
      relations.push({
        id: relation.from,
        type: relation.type,
        label: RELATION_LABEL[relation.type],
        direction: 'to',
      });
    }
  }
  relations.sort((a, b) => (a.direction + a.id).localeCompare(b.direction + b.id));

  let steps: ExportedStep[] = [];
  try {
    const trace = lesson.run(lesson.defaultInput);
    steps = trace.steps.map((step) => ({ line: step.line, note: step.note }));
  } catch {
    /* 既定入力で失敗する教材はステップを空にする（検証で検出する） */
  }

  const executed = EXEC_VERIFIED.has(lesson.id);
  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    id: lesson.id,
    plate: lesson.plate,
    title: lesson.title,
    pattern: lesson.pattern,
    category: { id: category.id, label: category.label },
    difficulty: lesson.difficulty,
    summary: lesson.summary,
    tags: lesson.tags,
    problem: lesson.problem,
    inputSpec: lesson.inputSpec,
    outputSpec: lesson.outputSpec,
    constraints: lesson.constraints,
    applicability: lesson.applicability,
    counterexamples: lesson.counterexamples,
    insight: lesson.insight,
    pitfalls: lesson.pitfalls,
    complexity: lesson.complexity,
    bruteForce: lesson.bruteForce,
    code: lesson.code,
    steps,
    cases: lesson.cases.map((item) => ({ label: item.label, input: item.input, expect: item.expect })),
    relations,
    verification: {
      executed,
      languages: executed ? ['ts', 'python', 'go'] : [],
      note: executed ? undefined : EXEC_EXCLUDED_REASONS[lesson.id],
    },
    links: {
      page: `${SITE}#/lessons/${lesson.id}`,
      json: `${SITE}export/lessons/${lesson.id}.json`,
      markdown: `${SITE}export/lessons/${lesson.id}.md`,
    },
    license: 'MIT',
  };
}

export function buildExportIndex(lessons: readonly Lesson[]): ExportIndex {
  const sorted = [...lessons].sort((a, b) => a.plate - b.plate);
  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    generatedBy: 'scripts/export.mts（教材データを単一の情報源として生成）',
    license: 'MIT',
    counts: {
      lessons: sorted.length,
      executed: sorted.filter((lesson) => EXEC_VERIFIED.has(lesson.id)).length,
      relationEdges: RELATIONS.length,
    },
    lessons: sorted.map((lesson) => ({
      id: lesson.id,
      plate: lesson.plate,
      title: lesson.title,
      json: `./lessons/${lesson.id}.json`,
      markdown: `./lessons/${lesson.id}.md`,
    })),
  };
}

const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

export function lessonMarkdown(data: LessonExport): string {
  const code = (lang: 'ts' | 'python' | 'go') => {
    const fence = lang === 'ts' ? 'ts' : lang === 'python' ? 'python' : 'go';
    return `\`\`\`${fence}\n${data.code[lang]}\n\`\`\``;
  };
  return [
    `# ${data.title}`,
    '',
    `- id: \`${data.id}\``,
    `- 図鑑番号: ${data.plate}`,
    `- カテゴリ: ${data.category.label}`,
    `- 難易度: ${data.difficulty}`,
    `- パターン: ${data.pattern}`,
    `- タグ: ${data.tags.join(', ')}`,
    `- 計算量: 時間 ${data.complexity.time} / 空間 ${data.complexity.space}`,
    `- 実行照合: ${data.verification.executed ? '済み（TypeScript / Python / Go）' : '未実施'}`,
    '',
    '## 要約',
    '',
    data.summary,
    '',
    '## 問題',
    '',
    data.problem,
    '',
    `入力: ${data.inputSpec}`,
    '',
    `出力: ${data.outputSpec}`,
    '',
    '### 制約',
    '',
    list(data.constraints),
    '',
    '## 使える条件',
    '',
    list(data.applicability),
    '',
    '## 使えない条件・反例',
    '',
    list(data.counterexamples),
    '',
    '## なぜ成り立つか',
    '',
    data.insight,
    '',
    '## つまずきやすい点',
    '',
    list(data.pitfalls),
    '',
    '## コード',
    '',
    '### TypeScript',
    '',
    code('ts'),
    '',
    '### Python',
    '',
    code('python'),
    '',
    '### Go',
    '',
    code('go'),
    '',
    '## トレース（既定入力）',
    '',
    data.steps.map((step) => `- 行 ${step.line}: ${step.note}`).join('\n'),
    '',
    '## ケース',
    '',
    '| ラベル | 入力 | 期待する出力 |',
    '| --- | --- | --- |',
    ...data.cases.map((item) => `| ${item.label} | \`${item.input.replace(/\n/g, ' ')}\` | \`${item.expect}\` |`),
    '',
    '## 関連教材',
    '',
    data.relations.map((relation) => `- ${relation.label}: ${relation.id}（${relation.direction}）`).join('\n'),
    '',
    '## リンク',
    '',
    `- 図版: ${data.links.page}`,
    `- JSON: ${data.links.json}`,
    '',
    `ライセンス: ${data.license}（この教材データはリポジトリの MIT ライセンスに従います。外部の問題文は含みません）`,
    '',
  ].join('\n');
}

/**
 * 書き出したデータの検査。CI はここで落ちるので、壊れた出力を公開しない。
 * 学習者のデータ（進捗・履歴）が混ざっていないことも確かめる。
 */
export function validateExports(exportsData: readonly LessonExport[], index: ExportIndex): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const related = new Set(exportsData.flatMap((item) => item.relations.map((relation) => relation.id)));

  if (index.lessons.length !== exportsData.length) {
    problems.push(`索引の件数 ${index.lessons.length} が教材数 ${exportsData.length} と違う`);
  }
  if (index.counts.lessons !== exportsData.length) {
    problems.push(`索引の counts.lessons が ${index.counts.lessons} で教材数と違う`);
  }

  for (const item of exportsData) {
    if (ids.has(item.id)) problems.push(`id が重複: ${item.id}`);
    ids.add(item.id);
    if (item.schemaVersion !== EXPORT_SCHEMA_VERSION) problems.push(`スキーマ版が違う: ${item.id}`);
    if (!item.title || !item.summary) problems.push(`必須項目が空: ${item.id}`);
    if (item.steps.length === 0) problems.push(`ステップが空: ${item.id}`);
    for (const step of item.steps) {
      if (!Number.isInteger(step.line) || step.line < 1) problems.push(`行番号が不正: ${item.id} ${step.line}`);
    }
    for (const lang of ['ts', 'python', 'go'] as const) {
      if (!item.code[lang] || item.code[lang].trim().length === 0) problems.push(`コードが空: ${item.id} ${lang}`);
    }
    if (item.cases.length === 0) problems.push(`ケースが空: ${item.id}`);
    for (const relation of item.relations) {
      if (!relation.id) problems.push(`関連の参照先が空: ${item.id}`);
    }
  }

  for (const target of related) {
    if (!ids.has(target)) problems.push(`関連の参照先が存在しない: ${target}`);
  }
  for (const entry of index.lessons) {
    if (!ids.has(entry.id)) problems.push(`索引にあるが教材がない: ${entry.id}`);
    if (!entry.json.endsWith(`/lessons/${entry.id}.json`) && entry.json !== `./lessons/${entry.id}.json`) {
      problems.push(`索引の JSON リンクが不正: ${entry.id}`);
    }
  }

  const json = JSON.stringify(exportsData);
  for (const forbidden of ['"progress"', '"seen"', '"lastVisited"', '"quizAttempts"']) {
    if (json.includes(forbidden)) problems.push(`学習者データらしきキーが含まれる: ${forbidden}`);
  }

  return problems;
}

