/**
 * プロパティ検証の棚卸し表を生成する。
 *
 *   npm run property:inventory          # docs/property-inventory.md を書き出す
 *   npm run property:inventory:check    # 現在のファイルと一致するか確かめる（CI 用）
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS, getLesson } from '../src/lessons';
import { PROPERTY_SPECS } from '../src/property/specs';
import { PROPERTY_EXEMPTIONS } from '../src/property/specs/exemptions';

const OUTPUT = 'docs/property-inventory.md';

const CATEGORY_LABEL: Record<string, string> = {
  'array-string': '配列・文字列',
  'search-stack': '探索・区間・ヒープ',
  'graph-tree': 'グラフ・木',
  'dp-backtracking': '動的計画法・探索',
  bit: 'ビット操作',
  math: '数学',
};

const lines: string[] = [];
lines.push('# プロパティ検証の棚卸し');
lines.push('');
lines.push('このファイルは `npm run property:inventory` で生成します。手で編集しないでください。');
lines.push('');
lines.push(`- 教材: ${LESSONS.length}`);
lines.push(`- プロパティ定義: ${PROPERTY_SPECS.length}`);
lines.push(`- 免除: ${Object.keys(PROPERTY_EXEMPTIONS).length}`);
lines.push('');
lines.push('## プロパティ定義');
lines.push('');
lines.push('| カテゴリ | 教材 | 確かめていること |');
lines.push('| --- | --- | --- |');
const grouped = new Map<string, typeof PROPERTY_SPECS>();
for (const spec of PROPERTY_SPECS) {
  const lesson = getLesson(spec.id);
  const category = lesson?.category ?? 'unknown';
  const list = grouped.get(category) ?? [];
  list.push(spec);
  grouped.set(category, list);
}
for (const [category, specs] of grouped) {
  for (const spec of specs) {
    const lesson = getLesson(spec.id);
    const title = (lesson?.title ?? spec.id).replaceAll('|', '\\|');
    const property = spec.property.replaceAll('|', '\\|');
    lines.push(`| ${CATEGORY_LABEL[category] ?? category} | \`${spec.id}\` ${title} | ${property} |`);
  }
}
lines.push('');
lines.push('## 免除');
lines.push('');
const exemptions = Object.entries(PROPERTY_EXEMPTIONS);
if (exemptions.length === 0) {
  lines.push('免除されている教材はありません。');
} else {
  lines.push('| 教材 | 理由 | 代替検証 |');
  lines.push('| --- | --- | --- |');
  for (const [id, exemption] of exemptions) {
    const lesson = getLesson(id);
    const title = (lesson?.title ?? id).replaceAll('|', '\\|');
    const reason = exemption.reason.replaceAll('|', '\\|');
    const alternative = exemption.alternative.replaceAll('|', '\\|');
    lines.push(`| \`${id}\` ${title} | ${reason} | ${alternative} |`);
  }
}
lines.push('');
const content = `${lines.join('\n')}\n`;

const check = process.argv.includes('--check');
if (check) {
  let current = '';
  try {
    current = readFileSync(OUTPUT, 'utf8');
  } catch {
    console.error(`${OUTPUT} がありません。npm run property:inventory を実行してください。`);
    process.exit(1);
  }
  if (current.replaceAll('\r\n', '\n') !== content) {
    console.error(`${OUTPUT} が最新ではありません。npm run property:inventory を実行してください。`);
    process.exit(1);
  }
  console.log(`${OUTPUT} は最新です`);
} else {
  writeFileSync(OUTPUT, content, 'utf8');
  console.log(`更新しました: ${OUTPUT} (プロパティ ${PROPERTY_SPECS.length} / 免除 ${exemptions.length})`);
}
