/**
 * 教材ごとに、TypeScript の行番号を Python / Go の行番号へ対応づける表を生成する。
 *
 * 3 言語のコードは同じ手順を書き写したものなので、行の並びを単調に突き合わせれば
 * 対応が取れる（完全一致はしないため、行の意味を表す記号列の類似度で決める）。
 * 生成物は src/data/line-map.ts。`npm run line-map:check` で差分と範囲外を検査する。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LESSONS } from '../src/lessons/index.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = join(root, 'src', 'data', 'line-map.ts');
const checkOnly = process.argv.includes('--check');

const WITHOUT_MEANING = /^(?:[{}()[\];,]+|import\b.*|from\b.*|package\b.*|func main\(\) \{)$/;

function tokens(line: string): string[] {
  const cleaned = line
    .replace(/\/\/.*$/, '')
    .replace(/#.*$/, '')
    .replace(/(['"`])(?:\\[\s\S]|(?!\1)[^\\])*\1/g, 'str')
    .replace(/\b\d+(?:\.\d+)?\b/g, 'num')
    .replace(/\b[A-Za-z_][A-Za-z0-9_]*\b/g, 'id')
    .replace(/[{}()[\];,.]/g, ' ');
  return cleaned.split(/\s+/).filter((token) => token.length > 0);
}

function similarity(a: string, b: string): number {
  const left = tokens(a);
  const right = tokens(b);
  if (left.length === 0 && right.length === 0) return 0;
  const counts = new Map<string, number>();
  for (const token of left) counts.set(token, (counts.get(token) ?? 0) + 1);
  let shared = 0;
  for (const token of right) {
    const count = counts.get(token) ?? 0;
    if (count > 0) {
      shared += 1;
      counts.set(token, count - 1);
    }
  }
  return (2 * shared) / (left.length + right.length);
}

/** TS の各行を、対応する Python / Go の行（1 始まり）へ写す。0 は対応なし。 */
function align(source: string[], target: string[]): { map: number[]; matched: number[] } {
  const gap = -0.18;
  const rows = source.length;
  const cols = target.length;
  const score: number[][] = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  const move: string[][] = Array.from({ length: rows + 1 }, () => new Array<string>(cols + 1).fill(''));

  for (let i = 1; i <= rows; i += 1) {
    score[i][0] = i * gap;
    move[i][0] = 'up';
  }
  for (let j = 1; j <= cols; j += 1) {
    score[0][j] = j * gap;
    move[0][j] = 'left';
  }

  for (let i = 1; i <= rows; i += 1) {
    for (let j = 1; j <= cols; j += 1) {
      const pair = score[i - 1][j - 1] + similarity(source[i - 1], target[j - 1]);
      const up = score[i - 1][j] + gap;
      const left = score[i][j - 1] + gap;
      const best = Math.max(pair, up, left);
      score[i][j] = best;
      move[i][j] = best === pair ? 'pair' : best === up ? 'up' : 'left';
    }
  }

  const map = new Array<number>(rows).fill(0);
  const matched: number[] = [];
  let i = rows;
  let j = cols;
  while (i > 0 && j > 0) {
    const step = move[i][j];
    if (step === 'pair') {
      map[i - 1] = j;
      matched.push(i - 1);
      i -= 1;
      j -= 1;
    } else if (step === 'up') {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  matched.sort((left, right) => left - right);

  // 対応が付かなかった行は、直前（無ければ直後）の対応行へ寄せる。
  let previous = 0;
  for (let index = 0; index < rows; index += 1) {
    if (map[index] > 0) previous = map[index];
    else map[index] = previous;
  }
  let next = 0;
  for (let index = rows - 1; index >= 0; index -= 1) {
    if (map[index] === 0) map[index] = next;
    next = map[index];
  }

  return { map, matched };
}

function lines(code: string): string[] {
  return code.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
}

const entries: string[] = [];
const warnings: string[] = [];
const mapObject: Record<string, { python: number[]; go: number[] }> = {};

for (const lesson of LESSONS) {
  const ts = lines(lesson.code.ts);
  const python = lines(lesson.code.python);
  const go = lines(lesson.code.go);
  const pythonAlign = align(ts, python);
  const goAlign = align(ts, go);

  const quality = (source: string[], target: string[], matched: number[], mapping: number[]) => {
    const pairs = matched
      .map((index) => similarity(source[index], target[mapping[index] - 1] ?? ''))
      .filter((value) => value >= 0.2);
    const meaningful = ts.filter((line) => line.trim() && !WITHOUT_MEANING.test(line.trim())).length;
    return { good: pairs.length, total: Math.max(1, meaningful) };
  };

  const pythonQuality = quality(ts, python, pythonAlign.matched, pythonAlign.map);
  const goQuality = quality(ts, go, goAlign.matched, goAlign.map);
  if (pythonQuality.good / pythonQuality.total < 0.5 || goQuality.good / goQuality.total < 0.5) {
    warnings.push(
      `${lesson.id}: python ${pythonQuality.good}/${pythonQuality.total}, go ${goQuality.good}/${goQuality.total}`,
    );
  }

  mapObject[lesson.id] = { python: pythonAlign.map, go: goAlign.map };
  entries.push(
    `  '${lesson.id}': { python: [${pythonAlign.map.join(',')}], go: [${goAlign.map.join(',')}] },`,
  );
}

const header = `/**
 * 自動生成。手で編集しない（\`npm run line-map\` で作り直す）。
 * 各配列は TypeScript の行番号（1 始まり）を添字にし、Python / Go の対応行（1 始まり）を持つ。
 * 0 は「その言語に対応する行が無い」ことを表す。
 */
export type LineMap = { python: number[]; go: number[] };

export const LINE_MAP: Record<string, LineMap> = {
`;
const footer = `};

/** 再生中の行を、表示中の言語の行番号へ写す。対応が無ければ undefined。 */
export function syncedLine(lessonId: string, tsLine: number | undefined, lang: 'ts' | 'python' | 'go'): number | undefined {
  if (tsLine === undefined) return undefined;
  if (lang === 'ts') return tsLine;
  const mapped = LINE_MAP[lessonId]?.[lang][tsLine - 1];
  return mapped ? mapped : undefined;
}
`;
const output = `${header}${entries.join('\n')}\n${footer}`;

// 範囲外・未定義の行対応を CI で検出する。全教材の全ステップが対象。
const failures: string[] = [];
let stepCount = 0;
for (const lesson of LESSONS) {
  const tsLines = lines(lesson.code.ts).length;
  const pythonLines = lines(lesson.code.python).length;
  const goLines = lines(lesson.code.go).length;
  let trace;
  try {
    trace = lesson.run(lesson.defaultInput);
  } catch (error) {
    failures.push(`${lesson.id}: 既定入力の実行に失敗 (${(error as Error).message})`);
    continue;
  }
  for (const step of trace.steps) {
    if (!step.line) continue;
    stepCount += 1;
    if (step.line > tsLines) {
      failures.push(`${lesson.id}: TS 行 ${step.line} が範囲外（${tsLines} 行）`);
      continue;
    }
    const python = mapObject[lesson.id].python[step.line - 1];
    const go = mapObject[lesson.id].go[step.line - 1];
    if (python < 1 || python > pythonLines) {
      failures.push(`${lesson.id}: TS 行 ${step.line} → Python ${python} が範囲外（${pythonLines} 行）`);
    }
    if (go < 1 || go > goLines) {
      failures.push(`${lesson.id}: TS 行 ${step.line} → Go ${go} が範囲外（${goLines} 行）`);
    }
  }
}
if (failures.length > 0) {
  console.error(`行対応の不整合 ${failures.length} 件:`);
  for (const failure of failures.slice(0, 20)) console.error(`  - ${failure}`);
  process.exit(1);
}

if (checkOnly) {
  const current = readFileSync(outputPath, 'utf8').replace(/\r\n/g, '\n');
  if (current !== output) {
    console.error('line-map.ts が最新ではありません。`npm run line-map` で作り直してください。');
    process.exit(1);
  }
  console.log(`行対応: ${LESSONS.length} 教材 / 食い違いなし`);
} else {
  writeFileSync(outputPath, output);
  console.log(`行対応: ${LESSONS.length} 教材 / 低信頼 ${warnings.length} 件`);
  for (const warning of warnings.slice(0, 12)) console.log(`  - ${warning}`);
}


