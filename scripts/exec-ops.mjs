// 状態クラス（複数メソッドを順に呼ぶ教材）用のランナー。
// 通常の verify-exec.mjs は「1 関数を 1 回呼ぶ」前提なので、こちらは
// コンストラクタで初期化し、操作列を再生して戻り値を集める。
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transformSync } from 'esbuild';
import { __convertSource, __preludeSource } from './exec-ops-go.mjs';

const capitalize = (name) => name.charAt(0).toUpperCase() + name.slice(1);

function compileTs(source) {
  return transformSync(source, { loader: 'ts', format: 'esm' })
    .code.replace(/\bexport\s+(?=(?:async\s+)?(?:function|class|const|let|var)\b)/g, '')
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, '');
}

export function runTypescriptOps(source, cls, setup, ops, returns, workDir, names = {}) {
  const file = join(workDir, 'ops.mjs');
  writeFileSync(file, `${compileTs(source)}\nexport { ${cls} };\n`);
  const script = `
    import(${JSON.stringify(pathToFileURL(file).href)}).then((m) => {
      const inst = new m.${cls}(...${JSON.stringify(setup)});
      const out = [];
      const names = ${JSON.stringify(names)};
      for (const [rawName, ...args] of ${JSON.stringify(ops)}) {
        const name = names[rawName] ?? rawName;
        const value = inst[name](...args);
        if (${JSON.stringify(returns.map((name) => names[name] ?? name))}.includes(name)) out.push(value === undefined ? null : value);
      }
      process.stdout.write(JSON.stringify(out));
    });
  `;
  const result = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: workDir,
    encoding: 'utf8',
  });
  return JSON.parse(result);
}

export function runPythonOps(source, cls, setup, ops, returns, workDir, names = {}) {
  const file = join(workDir, 'ops.py');
  const body = [
    ...source.split('\n'),
    '',
    'import json as __json',
    `__inst = ${cls}(*${JSON.stringify(setup)})`,
    '__out = []',
    '',
    'def __find(obj, name):',
    '    if hasattr(obj, name):',
    '        return getattr(obj, name)',
    "    key = name.replace('_', '').lower()",
    '    for attr in dir(obj):',
    "        if attr.startswith('_'):",
    '            continue',
    "        if attr.replace('_', '').lower() == key:",
    '            return getattr(obj, attr)',
    '    raise AttributeError(name)',
    '',
    `__names = ${JSON.stringify(names)}`,
    `__ops = ${JSON.stringify(ops)}`,
    'for __op in __ops:',
    '    __name, __args = __op[0], __op[1:]',
    '    __value = __find(__inst, __names.get(__name, __name))(*__args)',
    `    if __name in ${JSON.stringify(returns.map((name) => name))}:`,
    '        __out.append(__value)',
    '',
    'print(__json.dumps(__out))',
  ].join('\n');
  writeFileSync(file, body);
  const result = execFileSync('python', [file], { cwd: workDir, encoding: 'utf8' });
  return JSON.parse(result);
}

export function runGoOps(source, ctor, setup, ops, returns, workDir, names = {}) {
  const file = join(workDir, 'main.go');
  const goOps = ops.map(([name, ...args]) => [names[name] ?? capitalize(name), args]);
  const goReturns = returns.map((name) => names[name] ?? capitalize(name));
  const payload = JSON.stringify({ setup, ops: goOps, returns: goReturns });
  const zeroType = ctor.startsWith('zero:') ? ctor.slice('zero:'.length) : null;
  const extraImports = (() => {
    const packages = {
      'sort.': 'sort', 'math.': 'math', 'math/bits.': 'math/bits', 'bits.': 'math/bits',
      'strconv.': 'strconv', 'strings.': 'strings', 'unicode.': 'unicode',
      'heap.': 'container/heap', 'list.': 'container/list', 'rand.': 'math/rand',
      'regexp.': 'regexp', 'bytes.': 'bytes',
    };
    return Object.entries(packages)
      .filter(([usage]) => source.includes(usage))
      .map(([, path]) => `\t"${path}"\n`)
      .join('');
  })();
  const program = `package main

import (
\t"encoding/json"
\t"fmt"
\t"os"
\t"reflect"
${extraImports})

${__preludeSource(source)}

${__convertSource()}

func __call(target reflect.Value, name string, args []interface{}) (interface{}, bool) {
\tmethod := target.MethodByName(name)
\tif !method.IsValid() {
\t\treturn nil, false
\t}
\tkind := method.Type()
\tin := make([]reflect.Value, kind.NumIn())
\tfor i := range in {
\t\tin[i] = __convert(args[i], kind.In(i))
\t}
\tout := method.Call(in)
\tif len(out) == 1 {
\t\treturn out[0].Interface(), true
\t}
\treturn nil, true
}

func main() {
\tvar payload struct {
\t\tSetup   []interface{}
\t\tOps     [][]interface{}
\t\tReturns []string
\t}
\tif err := json.Unmarshal([]byte(os.Args[1]), &payload); err != nil {
\t\tpanic(err)
\t}
${zeroType
  ? `\tinst := reflect.Zero(reflect.TypeOf(${zeroType}{}))`
  : `\tctor := reflect.ValueOf(${ctor})
\tctorType := ctor.Type()
\tctorArgs := make([]reflect.Value, ctorType.NumIn())
\tfor i := range ctorArgs {
\t\tctorArgs[i] = __convert(payload.Setup[i], ctorType.In(i))
\t}
\tinst := ctor.Call(ctorArgs)[0]`}
\tptr := reflect.New(inst.Type())
\tptr.Elem().Set(inst)
\tif inst.Kind() == reflect.Ptr {
\t\tptr = inst
\t}
\tresult := []interface{}{}
\tfor _, op := range payload.Ops {
\t\tname := op[0].(string)
\t\targs := op[1].([]interface{})
\t\tvalue, ok := __call(ptr, name, args)
\t\tif !ok {
\t\t\tpanic("method not found: " + name)
\t\t}
\t\tfor _, want := range payload.Returns {
\t\t\tif want == name {
\t\t\t\tresult = append(result, value)
\t\t\t}
\t\t}
\t}
\tbody, _ := json.Marshal(result)
\tfmt.Print(string(body))
}
`;
  writeFileSync(file, program);
  const result = execFileSync('go', ['run', file, payload], {
    cwd: workDir,
    encoding: 'utf8',
    env: { ...process.env, GO111MODULE: 'off' },
  });
  return JSON.parse(result);
}

/** 教材の表示（"3, 3.5 | [6, 3] | true"）を比較用の配列にする。 */
export function parseExpectedArray(text) {
  const out = [];
  let rest = text.trim();
  while (rest.length > 0) {
    rest = rest.replace(/^[\s,|]+/, '');
    if (rest.length === 0) break;
    if (rest.startsWith('[')) {
      let depth = 0;
      let end = -1;
      for (let i = 0; i < rest.length; i += 1) {
        if (rest[i] === '[') depth += 1;
        if (rest[i] === ']') {
          depth -= 1;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      const raw = rest.slice(0, end + 1).replace(/'/g, '"');
      out.push(JSON.parse(raw));
      rest = rest.slice(end + 1);
      continue;
    }
    const match = rest.match(/^("(?:[^"\\]|\\.)*"|[^\s,|]+)/);
    if (!match) break;
    const token = match[1];
    rest = rest.slice(token.length);
    if (token.startsWith('"')) {
      out.push(JSON.parse(token));
    } else if (token === 'true') {
      out.push(true);
    } else if (token === 'false') {
      out.push(false);
    } else if (token !== '') {
      const value = Number(token);
      out.push(Number.isNaN(value) ? token : value);
    }
  }
  return out;
}
