/**
 * 図版数・ケース数・実行テストの対象を実データから数え、
 *  - src/data/verification.ts（実行テスト対象の一覧と対象外の理由）
 *  - README.md の統計ブロック
 * を生成する。`npm run stats` で更新、`npm run stats:check` で差分を検査する。
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LESSONS } from '../src/lessons/index.ts';
import { NC_PROBLEMS } from '../src/data/neetcode.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapterDir = join(root, 'scripts', 'exec-adapters');
const checkOnly = process.argv.includes('--check');

const adapterIds = new Set<string>();
const adapterLanguages = new Map<string, number>();
const coreAdapters = (await import(pathToFileURL(join(adapterDir, 'core.mjs')).href)) as {
  default: Record<string, { languages?: string[] }>;
};
for (const [id, adapter] of Object.entries(coreAdapters.default)) {
  adapterIds.add(id);
  adapterLanguages.set(id, adapter.languages?.length ?? 3);
}
for (const file of readdirSync(adapterDir).filter(
  (name) => name.endsWith('.mjs') && name !== 'skipped.mjs' && name !== 'core.mjs',
)) {
  const module = await import(pathToFileURL(join(adapterDir, file)).href);
  for (const [id, adapter] of Object.entries(module.default as Record<string, { languages?: string[] }>)) {
    adapterIds.add(id);
    adapterLanguages.set(id, adapter.languages?.length ?? 3);
  }
}
const { SKIPPED } = (await import(pathToFileURL(join(adapterDir, 'skipped.mjs')).href)) as {
  SKIPPED: Record<string, string>;
};
for (const id of Object.keys(SKIPPED)) adapterIds.delete(id);

const lessonIds = new Set(LESSONS.map((lesson) => lesson.id));
const verified = LESSONS.filter((lesson) => adapterIds.has(lesson.id));
const excluded = LESSONS.filter((lesson) => !adapterIds.has(lesson.id));
const caseCount = LESSONS.reduce((sum, lesson) => sum + lesson.cases.length, 0);
const presetCount = LESSONS.reduce((sum, lesson) => sum + lesson.presets.length, 0);
const execCaseCount = verified.reduce((sum, lesson) => sum + lesson.cases.length, 0);

const stats = {
  lessonCount: LESSONS.length,
  categoryCount: new Set(LESSONS.map((lesson) => lesson.category)).size,
  caseCount,
  presetCount,
  execVerifiedCount: verified.length,
  execCaseCount,
  execRunCount: verified.reduce((sum, lesson) => sum + lesson.cases.length * (adapterLanguages.get(lesson.id) ?? 3), 0),
  execExcludedCount: excluded.length,
  ncProblemCount: NC_PROBLEMS.length,
};

const reasons: Record<string, string> = {};
for (const lesson of excluded) {
  reasons[lesson.id] = SKIPPED[lesson.id] ?? '戻り値が複合的な形、または状態を持つクラスを操作するため、単一関数呼び出しのハーネスでは実行できない。';
}

const verificationSource = `// 生成ファイル: \`npm run stats\` で更新する。手で編集しない。
// 実行テスト（scripts/verify-exec.mjs）が対象にしている教材の一覧と、対象外の理由。

export const EXEC_RUN_COUNT = ${stats.execRunCount};

export const EXEC_VERIFIED_IDS: readonly string[] = ${JSON.stringify(
  verified.map((lesson) => lesson.id).sort(),
  null,
  2,
)};

export const EXEC_VERIFIED: ReadonlySet<string> = new Set(EXEC_VERIFIED_IDS);

/** 実行テストの対象外になっている教材と、その理由。 */
export const EXEC_EXCLUDED_REASONS: Readonly<Record<string, string>> = ${JSON.stringify(reasons, null, 2)};
`;

const verificationPath = join(root, 'src', 'data', 'verification.ts');
const readmePath = join(root, 'README.md');
const readme = readFileSync(readmePath, 'utf8');

const block = `<!-- stats:start -->
| 項目 | 値 |
| --- | ---: |
| 収蔵している図版 | ${stats.lessonCount} 枚 |
| カテゴリ | ${stats.categoryCount} |
| 境界値・既定入力を含む自動照合ケース | ${stats.caseCount} 件 |
| プリセット入力 | ${stats.presetCount} 件 |
| 実行照合している図版（TS / Python / Go） | ${stats.execVerifiedCount} 枚 |
| 実行照合の組み合わせ | ${stats.execRunCount} 件 |
| 実行照合の対象外（アダプタ未整備） | ${stats.execExcludedCount} 枚 |
| NeetCode 150 との対応 | ${stats.ncProblemCount} 問 |
<!-- stats:end -->`;

const startMarker = '<!-- stats:start -->';
const endMarker = '<!-- stats:end -->';
const start = readme.indexOf(startMarker);
const end = readme.indexOf(endMarker);
if (start === -1 || end === -1 || end < start) {
  console.error('README.md に統計ブロックのマーカーがありません。');
  process.exit(1);
}
const nextReadme = `${readme.slice(0, start)}${block}${readme.slice(end + endMarker.length)}`;

const currentVerification = (() => {
  try {
    return readFileSync(verificationPath, 'utf8');
  } catch {
    return '';
  }
})();

if (checkOnly) {
  const mismatches: string[] = [];
  if (currentVerification !== verificationSource) mismatches.push('src/data/verification.ts');
  if (nextReadme !== readme) mismatches.push('README.md の統計ブロック');
  const staleIds = [...adapterIds].filter((id) => !lessonIds.has(id));
  if (staleIds.length > 0) mismatches.push(`存在しない教材のアダプタ: ${staleIds.join(', ')}`);
  if (mismatches.length > 0) {
    console.error(`統計が最新ではありません: ${mismatches.join(' / ')}`);
    console.error('`npm run stats` を実行して更新してください。');
    process.exit(1);
  }
  console.log('統計は最新です。');
} else {
  writeFileSync(verificationPath, verificationSource);
  writeFileSync(readmePath, nextReadme);
  console.log(
    `更新しました: 図版 ${stats.lessonCount} / ケース ${stats.caseCount} / 実行照合 ${stats.execVerifiedCount} 図版・${stats.execRunCount} 組み合わせ / 対象外 ${stats.execExcludedCount}`,
  );
}
