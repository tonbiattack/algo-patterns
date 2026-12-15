/**
 * プロパティ検証の長時間実行（CI の通常検証より多くの入力で探す）。
 *
 * 使い方:
 *   npm run property:soak                         # 全教材・各 1,000 入力・固定シード
 *   npm run property:soak -- --runs 5000 --seed 42
 *   npm run property:soak -- --id two-sum,lcs     # 一部だけ
 *   npm run property:soak -- --skip 0             # 教材数を抑制（動作確認向け）
 *
 * 失敗時は教材 id・seed・path・反例を表示し、終了コード 1 で終わる。
 * 反例の 1 件だけを再現するには:
 *   PROPERTY_ONLY=<id> PROPERTY_REPRO="<seed>:<path>" npm test
 */
import { DEFAULT_SEED, formatFailure, runSpec } from '../src/property/harness';
import { PROPERTY_SPECS } from '../src/property/specs';
import { PROPERTY_EXEMPTIONS } from '../src/property/specs/exemptions';

function parseArgs(argv: string[]): { runs: number; seed: number; ids: string[]; skip: number } {
  let runs = 1000;
  let seed = DEFAULT_SEED;
  let ids: string[] = [];
  let skip = 0;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--runs' && next) {
      runs = Number(next);
      i += 1;
    } else if (arg === '--seed' && next) {
      seed = Number(next);
      i += 1;
    } else if (arg === '--id' && next) {
      ids = next.split(',').map((value) => value.trim()).filter(Boolean);
      i += 1;
    } else if (arg === '--skip' && next) {
      skip = Number(next);
      i += 1;
    }
  }
  return { runs, seed, ids, skip };
}

const { runs, seed, ids, skip } = parseArgs(process.argv.slice(2));
const target = ids.length > 0 ? PROPERTY_SPECS.filter((spec) => ids.includes(spec.id)) : PROPERTY_SPECS.slice(skip);
if (ids.length > 0) {
  const unknown = ids.filter((id) => !PROPERTY_SPECS.some((spec) => spec.id === id));
  if (unknown.length > 0) {
    console.error(`知らない教材 id: ${unknown.join(', ')}`);
    process.exit(1);
  }
}
console.log(
  `プロパティ検証: ${target.length} 教材 × ${runs} 入力 (seed=${seed}) / 免除 ${Object.keys(PROPERTY_EXEMPTIONS).length} 教材`,
);
let failures = 0;
let totalRuns = 0;
const startedAt = Date.now();
target.forEach((spec, index) => {
  const specStarted = Date.now();
  const result = runSpec(spec, { seed, numRuns: runs });
  totalRuns += result.runs;
  if (result.failed && result.failure) {
    failures += 1;
    console.error(`\n${formatFailure(result.failure)}\n`);
  }
  if ((index + 1) % 10 === 0 || index === target.length - 1) {
    process.stdout.write(
      `  ${index + 1}/${target.length} 教材 (${totalRuns} 入力, ${((Date.now() - startedAt) / 1000).toFixed(1)} 秒, 失敗 ${failures})\r`,
    );
  }
  void specStarted;
});
console.log(`\n完了: ${totalRuns} 入力, 失敗 ${failures} 教材, ${((Date.now() - startedAt) / 1000).toFixed(1)} 秒`);
if (failures > 0) process.exit(1);
