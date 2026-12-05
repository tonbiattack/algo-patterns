#!/usr/bin/env node
/**
 * 教材の 3 言語コードを実際に実行し、トレースエンジンの最終結果と照合する。
 *
 * - TypeScript: esbuild で型を落として Node で実行
 * - Python: python で実行
 * - Go: go run で実行（引数は JSON、戻り値も JSON）
 *
 * 任意のユーザー入力コードは実行しない。リポジトリ内の教材だけを対象にする。
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, transformSync } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * 教材ごとの「引数の作り方」と「トレース出力の読み方」。
 * 3 言語の関数名は TypeScript の関数名から機械的に導く（Python は snake_case）。
 */
const ADAPTERS = {
  'two-sum': {
    fn: 'twoSum',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => JSON.parse(output),
    normalize: (value) => value ?? [],
  },
  'binary-search-bound': {
    fn: 'binarySearch',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => Number(output),
  },
  'product-except-self': {
    fn: 'productExceptSelf',
    args: (raw) => [numbers(raw)],
    expect: (output) => numbers(output),
  },
  'valid-parentheses': {
    fn: 'isValid',
    args: (raw) => [raw.trim()],
    expect: (output) => output.trim() === 'true',
  },
  'climb-stairs': {
    fn: 'climbStairs',
    args: (raw) => [Number(raw.trim())],
    expect: (output) => Number(output),
  },
  'single-number': {
    fn: 'singleNumber',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'connected-components': {
    fn: 'countComponents',
    args: (raw) => {
      const [n, edgePart] = raw.split('|');
      const edges = edgePart
        .split(',')
        .map((edge) => edge.trim())
        .filter(Boolean)
        .map((edge) => edge.split('-').map((value) => Number(value.trim())));
      return [Number(n.trim()), edges];
    },
    expect: (output) => Number(output),
  },
  'coin-change': {
    fn: 'coinChange',
    args: (raw) => {
      const [coins, amount] = raw.split('|');
      return [numbers(coins), Number(amount.trim())];
    },
    expect: (output) => (output.trim() === '∞' ? null : Number(output)),
  },
  'most-frequent-number': {
    fn: 'mostFrequent',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'two-sum-sorted': {
    fn: 'twoSumSorted',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => numbers(output.replace(/[[\]]/g, '')),
  },
  'palindrome-check': {
    fn: 'isPalindrome',
    args: (raw) => [raw.trim()],
    expect: (output) => output.trim() === 'true',
  },
  'max-sum-fixed-window': {
    fn: 'maxSumFixedWindow',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => Number(output),
  },
  'longest-unique-substring': {
    fn: 'lengthOfLongestSubstring',
    args: (raw) => [raw.trim()],
    expect: (output) => Number(output),
  },
  'subarray-sum-k': {
    fn: 'subarraySum',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => Number(output),
  },
  'search-rotated': {
    fn: 'search',
    args: (raw) => {
      const [nums, target] = raw.split('|');
      return [numbers(nums), Number(target.trim())];
    },
    expect: (output) => Number(output),
  },
  'binary-search-answer': {
    fn: 'splitArray',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => Number(output),
  },
  'top-k-frequent': {
    fn: 'topKFrequent',
    args: (raw) => {
      const [nums, k] = raw.split('|');
      return [numbers(nums), Number(k.trim())];
    },
    expect: (output) => numbers(output),
  },
  'house-robber': {
    fn: 'rob',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'counting-bits': {
    fn: 'countBits',
    args: (raw) => [Number(raw.trim())],
    expect: (output) => numbers(output),
  },
  lcs: {
    fn: 'lcs',
    args: (raw) => raw.split('|').map((part) => part.trim()),
    expect: (output) => Number(output),
  },
  lis: {
    fn: 'lis',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  knapsack: {
    fn: 'knapsack',
    args: (raw) => {
      const [weights, values, capacity] = raw.split('|');
      return [numbers(weights), numbers(values), Number(capacity.trim())];
    },
    expect: (output) => Number(output),
  },
  'next-greater': {
    fn: 'nextGreater',
    args: (raw) => [numbers(raw)],
    expect: (output) => numbers(output),
  },
  'largest-rectangle': {
    fn: 'largestRectangleArea',
    args: (raw) => [numbers(raw)],
    expect: (output) => Number(output),
  },
  'shortest-path-bfs': {
    fn: 'shortestPathBfs',
    args: (raw) => {
      const [start, edgePart] = raw.split('|');
      const edges = edgePart
        .split(',')
        .map((edge) => edge.trim())
        .filter(Boolean)
        .map((edge) => edge.split('-').map((value) => Number(value.trim())));
      const nodes = edges.flat();
      return [Number(start.trim()), Math.max(0, ...nodes) + 1, edges];
    },
    expect: (output) => numbers(output),
  },
  'union-find': {
    fn: 'countComponentsUnionFind',
    args: (raw) => {
      const [n, edgePart] = raw.split('|');
      const edges = edgePart
        .split(',')
        .map((edge) => edge.trim())
        .filter(Boolean)
        .map((edge) => edge.split('-').map((value) => Number(value.trim())));
      return [Number(n.trim()), edges];
    },
    expect: (output) => Number(output),
  },
  'trie-prefix': {
    fn: 'countPrefix',
    args: (raw) => {
      const [words, prefix] = raw.split('|');
      return [words.split(',').map((word) => word.trim()), prefix.trim()];
    },
    expect: (output) => Number(output),
  },
};

// 教材ごとのアダプタはカテゴリ単位のファイルにも書ける（並行作業で衝突しないように）。
const adapterDir = join(root, 'scripts', 'exec-adapters');
for (const file of readdirSync(adapterDir).filter((name) => name.endsWith('.mjs') && name !== 'skipped.mjs')) {
  const module = await import(pathToFileURL(join(adapterDir, file)).href);
  Object.assign(ADAPTERS, module.default);
}

// 実行テストを持たない教材は、理由をここに書く（黙って抜け落ちないようにする）。
const { SKIPPED } = await import(pathToFileURL(join(adapterDir, 'skipped.mjs')).href);
// 理由つきで対象外にした教材は、古いアダプタが残っていても実行しない。
for (const id of Object.keys(SKIPPED)) delete ADAPTERS[id];

function numbers(raw) {
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => Number(value));
}

function snakeCase(name) {
  return name.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
}

function canonical(value) {
  return JSON.stringify(value);
}

function runTypescript(source, fn, args, workDir) {
  const file = join(workDir, 'snippet.mjs');
  const compiled = transformSync(source, { loader: 'ts', format: 'esm' }).code;
  writeFileSync(file, `${compiled}\nexport { ${fn} };\n`);
  const result = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import(${JSON.stringify(pathToFileURL(file).href)}).then((m) => { const out = m.${fn}(...${JSON.stringify(args)}); process.stdout.write(JSON.stringify(out === undefined ? null : out)); });`,
    ],
    { cwd: workDir, encoding: 'utf8' },
  );
  return JSON.parse(result);
}

function runPython(source, fn, args, workDir) {
  const file = join(workDir, 'snippet.py');
  writeFileSync(
    file,
    `${source}\n\nimport json as __json, sys as __sys\n__args = __json.loads(__sys.argv[1])\n__out = ${snakeCase(fn)}(*__args)\nprint(__json.dumps(__out))\n`,
  );
  const python = process.env.PYTHON ?? 'python';
  const result = execFileSync(python, [file, JSON.stringify(args)], { cwd: workDir, encoding: 'utf8' });
  return JSON.parse(result);
}

function goConvert() {
  return `
func __convert(v interface{}, t reflect.Type) reflect.Value {
\tif t.Kind() == reflect.Slice {
\t\titems := v.([]interface{})
\t\tout := reflect.MakeSlice(t, len(items), len(items))
\t\tfor i, item := range items {
\t\t\tout.Index(i).Set(__convert(item, t.Elem()))
\t\t}
\t\treturn out
\t}
\tif t.Kind() == reflect.Array {
\t\titems := v.([]interface{})
\t\tout := reflect.New(t).Elem()
\t\tfor i, item := range items {
\t\t\tout.Index(i).Set(__convert(item, t.Elem()))
\t\t}
\t\treturn out
\t}
\tswitch t.Kind() {
\tcase reflect.Int:
\t\treturn reflect.ValueOf(int(v.(float64))).Convert(t)
\tcase reflect.String:
\t\treturn reflect.ValueOf(v.(string)).Convert(t)
\tcase reflect.Bool:
\t\treturn reflect.ValueOf(v.(bool)).Convert(t)
\tcase reflect.Float64:
\t\treturn reflect.ValueOf(v.(float64))
\t}
\tpanic("unsupported kind: " + t.Kind().String())
}
`;
}

function runGo(source, fn, args, workDir) {
  const file = join(workDir, 'main.go');
  const extraImports = [source.includes('sort.') && !/import[^(]*\"sort\"/.test(source) ? '"sort"' : '', source.includes('math.') && !/import[^(]*\"math\"/.test(source) ? '"math"' : '']
    .filter(Boolean)
    .join('\n\t');
  const program = `package main

import (
\t"encoding/json"
\t"fmt"
\t"os"
\t"reflect"
${extraImports ? `\t${extraImports}\n` : ''})

${source}

${goConvert()}

func main() {
\tvar raw []interface{}
\tif err := json.Unmarshal([]byte(os.Args[1]), &raw); err != nil {
\t\tpanic(err)
\t}
\tvalue := reflect.ValueOf(${fn})
\ttype_ := value.Type()
\tin := make([]reflect.Value, type_.NumIn())
\tfor i := 0; i < type_.NumIn(); i++ {
\t\tin[i] = __convert(raw[i], type_.In(i))
\t}
\tout := value.Call(in)[0].Interface()
\tbody, _ := json.Marshal(out)
\tfmt.Print(string(body))
}
`;
  writeFileSync(file, program);
  const result = execFileSync('go', ['run', file, JSON.stringify(args)], {
    cwd: workDir,
    encoding: 'utf8',
    env: { ...process.env, GO111MODULE: 'off' },
  });
  return JSON.parse(result);
}

async function loadLessons(workDir) {
  const outfile = join(workDir, 'lessons.mjs');
  await build({
    stdin: {
      contents: "export { LESSONS } from './src/lessons/index.ts';",
      resolveDir: root,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'silent',
  });
  const module = await import(pathToFileURL(outfile).href);
  return module.LESSONS;
}

async function main() {
  const selfCheck = process.argv.includes('--self-check');
  const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length);
  const workDir = mkdtempSync(join(tmpdir(), 'algo-exec-'));

  try {
    const lessons = await loadLessons(workDir);
    const targets = only ? lessons.filter((lesson) => lesson.id === only) : lessons;
    const failures = [];
    const skipped = [];
    let runs = 0;

    for (const lesson of targets) {
      const adapter = ADAPTERS[lesson.id];
      if (!adapter) {
        skipped.push(lesson.id);
        continue;
      }

      let cases;
      try {
        cases = adapter.cases
          ? adapter.cases.map((item) => ({ label: '', input: item.args, expected: item.expect, args: item.args }))
          : lesson.cases.map((item) => ({
              label: item.label,
              input: item.input,
              expected: adapter.expect(lesson.run(item.input).output),
              args: adapter.args(item.input),
            }));
      } catch (error) {
        failures.push(`${lesson.id} アダプタ: ${String(error.message).split('\n')[0]}`);
        continue;
      }

      for (const testCase of cases) {
        const args = testCase.args;
        const expected = testCase.expected;
        for (const [lang, runner] of [
          ['ts', runTypescript],
          ['python', runPython],
          ['go', runGo],
        ]) {
          const source = lesson.code[lang];
          let actual;
          try {
            const raw = runner(source, adapter.fn, args, workDir);
            actual = adapter.normalize ? adapter.normalize(raw) : raw;
          } catch (error) {
            failures.push(`${lesson.id} [${lang}] 実行エラー: ${String(error.message).split('\n')[0]}`);
            continue;
          }
          runs += 1;
          if (canonical(actual) !== canonical(expected)) {
            failures.push(
              `${lesson.id} [${lang}] input=${JSON.stringify(testCase.input)} expected=${canonical(expected)} actual=${canonical(actual)}`,
            );
          }
        }
      }
    }

    if (selfCheck) {
      const lesson = lessons.find((candidate) => candidate.id === 'two-sum');
      const broken = lesson.code.ts.replace('return []', 'return [0, 0]');
      const testCase = lesson.cases.find((candidate) => lesson.run(candidate.input).output === '[]');
      const args = ADAPTERS['two-sum'].args(testCase.input);
      const expected = ADAPTERS['two-sum'].expect(lesson.run(testCase.input).output);
      const raw = runTypescript(broken, 'twoSum', args, workDir);
      const actual = ADAPTERS['two-sum'].normalize?.(raw) ?? raw;
      const detected = canonical(actual) !== canonical(expected);
      if (!detected) {
        failures.push('自己検査: わざと壊したコードの誤りを検出できなかった');
      } else {
        console.log('自己検査: わざと壊したコードの誤りを検出した');
      }
    }

    console.log(`\n実行した組み合わせ: ${runs}`);
    console.log(`対象外（アダプタ未定義）: ${skipped.length} 教材`);
    if (skipped.length > 0) {
      console.log(`  ${skipped.join(', ')}`);
    }

    if (failures.length > 0) {
      console.error(`\n不一致 ${failures.length} 件:`);
      for (const failure of failures) console.error(`  - ${failure}`);
      process.exitCode = 1;
    } else {
      console.log('すべての実行結果がトレースと一致した。');
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
