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
import { __convertSource, __preludeSource } from './exec-ops-go.mjs';
import { runMutate } from './exec-mutate.mjs';
import { parseExpectedArray, runGoOps, runPythonOps, runTypescriptOps } from './exec-ops.mjs';
import coreAdapters from './exec-adapters/core.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * 教材ごとの「引数の作り方」と「トレース出力の読み方」。
 * 3 言語の関数名は TypeScript の関数名から機械的に導く（Python は snake_case）。
 */
const ADAPTERS = { ...coreAdapters };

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

function snakeCase(name) {
  return name.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
}

function canonical(value) {
  return JSON.stringify(value);
}

/**
 * 図鑑に載せているコードには、動作例として `console.log` / `print` / `func main` が
 * 付いていることがある。実行照合では関数だけを取り出したいので、それらを外す。
 */
function stripDemo(source, lang) {
  if (lang === 'ts') {
    return source
      .split('\n')
      .filter((line) => !/^console\.log\(/.test(line))
      .join('\n');
  }
  if (lang === 'python') {
    return source
      .split('\n')
      .filter((line) => !/^print\(/.test(line))
      .join('\n');
  }
  return source
    .replace(/^package main\s*\n/m, '')
    .replace(/^import \([\s\S]*?\)\s*\n/m, '')
    .replace(/^import "[^"]+"\s*\n/m, '')
    .replace(/\nfunc main\(\) \{[\s\S]*$/m, '\n');
}

function runTypescript(source, fn, args, workDir) {
  const file = join(workDir, 'snippet.mjs');
  const compiled = transformSync(source, { loader: 'ts', format: 'esm' })
    .code.replace(/\bexport\s+(?=(?:async\s+)?(?:function|class|const|let|var)\b)/g, '')
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, '');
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
  const nodeClass = (name, fields) => [
    `class ${name}:`,
    `    def __init__(self, ${fields.map((field) => `${field}=None`).join(', ')}):`,
    ...fields.map((field) => `        self.${field} = ${field}`),
  ];
  const aliases = [];
  if (/\bListNode\b/.test(source)) aliases.push(...nodeClass('ListNode', ['val', 'next']));
  if (/\bTreeNode\b/.test(source)) aliases.push(...nodeClass('TreeNode', ['val', 'left', 'right']));
  const lines = [
    'import types as __types',
    ...aliases,
    ...source.split('\n'),
    '',
    'import json as __json, sys as __sys',
    '',
    'class __Obj:',
    '    def __init__(self, **kwargs):',
    '        self.__dict__.update(kwargs)',
    '',
    'def __node(value):',
    '    if isinstance(value, list):',
    '        return [__node(item) for item in value]',
    '    if not isinstance(value, dict):',
    '        return value',
    '    return __Obj(**{key: __node(item) for key, item in value.items()})',
    '',
    'def __dump(value):',
    `    if hasattr(value, '__dict__') and not isinstance(value, type):`,
    `        return {key: __dump(item) for key, item in vars(value).items() if not key.startswith('_')}`,
    '    if isinstance(value, (list, tuple)):',
    '        return [__dump(item) for item in value]',
    '    return value',
    '',
    '__args = __json.loads(__sys.argv[1])',
    'def __resolve(target):',
    '    for name, obj in list(globals().items()):',
    '        if callable(obj) and not name.startswith("__") and name.replace("_", "") == target.replace("_", ""):',
    '            return obj',
    '    return globals()[target]',
    '',
    `__out = __dump(__resolve(${JSON.stringify(snakeCase(fn))})(*__node(__args)))`,
    'print(__json.dumps(__out))',
  ];
  writeFileSync(file, lines.join('\n'));
  const python = process.env.PYTHON ?? 'python';
  const result = execFileSync(python, [file, JSON.stringify(args)], { cwd: workDir, encoding: 'utf8' });
  return JSON.parse(result);
}

function goImports(source) {
  const packages = {
    'sort.': 'sort',
    'math.': 'math',
    'math/bits.': 'math/bits',
    'bits.': 'math/bits',
    'strconv.': 'strconv',
    'strings.': 'strings',
    'unicode.': 'unicode',
    'heap.': 'container/heap',
    'list.': 'container/list',
    'rand.': 'math/rand',
    'regexp.': 'regexp',
    'bytes.': 'bytes',
  };
  return Object.entries(packages)
    .filter(([usage]) => source.includes(usage))
    .map(([, path]) => `"${path}"`);
}

function runGo(source, fn, args, workDir) {
  const file = join(workDir, 'main.go');
  const withTypes = __preludeSource(source);
  const extraImports = goImports(source).join('\n\t');
  const program = `package main

import (
\t"encoding/json"
\t"fmt"
\t"os"
\t"reflect"
${extraImports ? `\t${extraImports}\n` : ''})

${withTypes}

${__convertSource()}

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
  const keepWorkDir = process.env.KEEP_EXEC_TMP === '1';
  if (keepWorkDir) console.log(`作業ディレクトリ: ${workDir}`);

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
              expected:
                adapter.kind === 'custom'
                  ? adapter.expect(item.input)
                  : (adapter.expect ?? parseExpectedArray)(lesson.run(item.input).output),
              args: adapter.args ? adapter.args(item.input) : [],
            }));
      } catch (error) {
        failures.push(`${lesson.id} アダプタ: ${String(error.message).split('\n')[0]}`);
        continue;
      }

      for (const testCase of cases) {
        const expected = testCase.expected;
        for (const [lang, runner] of [
          ['ts', runTypescript],
          ['python', runPython],
          ['go', runGo],
        ].filter(([lang]) => !adapter.languages || adapter.languages.includes(lang))) {
          const source = stripDemo(lesson.code[lang] ?? '', lang);
          let actual;
          try {
            let raw;
            if (adapter.kind === 'ops') {
              const setup = adapter.setup ? adapter.setup(testCase.input) : [];
              const ops = adapter.ops(testCase.input);
              const names = adapter.names?.[lang] ?? {};
              if (lang === 'ts') raw = runTypescriptOps(source, adapter.cls, setup, ops, adapter.returns, workDir, names);
              else if (lang === 'python') raw = runPythonOps(source, adapter.cls, setup, ops, adapter.returns, workDir, names);
              else raw = runGoOps(source, adapter.ctor, setup, ops, adapter.returns, workDir, names);
            } else if (adapter.kind === 'mutate') {
              raw = JSON.parse(runMutate(source, adapter.fn, testCase.args, workDir, lang));
            } else if (adapter.kind === 'custom') {
              raw = adapter.run(testCase.input, lang, workDir, source);
            } else {
              const args = adapter.cases ? testCase.args : adapter.args(testCase.input, lang);
              raw = runner(source, adapter.fn, args, workDir);
            }
            actual = adapter.normalize ? adapter.normalize(raw) : raw;
          } catch (error) {
            const reason = String(error.stderr ?? error.message).trim().split('\n').filter(Boolean).slice(-1)[0] ?? String(error.message);
            failures.push(`${lesson.id} [${lang}] 実行エラー: ${reason}`);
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
    if (!keepWorkDir) rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

