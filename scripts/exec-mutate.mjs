// in-place に第 1 引数を書き換える教材（void 関数）用のランナー。
// 呼び出し後に第 1 引数を JSON で返し、アダプタ側で正規化して比較する。
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transformSync } from 'esbuild';
import { __convertSource, __preludeSource } from './exec-ops-go.mjs';

const snake = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

function compileTs(source) {
  return transformSync(source, { loader: 'ts', format: 'esm' })
    .code.replace(/\bexport\s+(?=(?:async\s+)?(?:function|class|const|let|var)\b)/g, '')
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, '');
}

function pythonPrelude(source) {
  const out = [];
  if (/\bListNode\b/.test(source)) {
    out.push(
      'class ListNode:',
      '    def __init__(self, val=None, next=None):',
      '        self.val = val',
      '        self.next = next',
    );
  }
  if (/\bTreeNode\b/.test(source)) {
    out.push(
      'class TreeNode:',
      '    def __init__(self, val=None, left=None, right=None):',
      '        self.val = val',
      '        self.left = left',
      '        self.right = right',
    );
  }
  return out;
}

export function runMutate(source, fn, args, workDir, lang) {
  const payload = JSON.stringify(args);
  if (lang === 'ts') {
    const file = join(workDir, 'mutate.mjs');
    writeFileSync(file, `${compileTs(source)}\nexport { ${fn} };\n`);
    const script = `
      import(${JSON.stringify(pathToFileURL(file).href)}).then((m) => {
        const args = JSON.parse(${JSON.stringify(payload)});
        m.${fn}(...args);
        process.stdout.write(JSON.stringify(args[0]));
      });
    `;
    return execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: workDir,
      encoding: 'utf8',
    });
  }
  if (lang === 'python') {
    const file = join(workDir, 'mutate.py');
    writeFileSync(file, [
      'import json as __json',
      ...pythonPrelude(source),
      ...source.split('\n'),
      '',
      `__args = __json.loads(${JSON.stringify(payload)})`,
      'def __resolve(name):',
      '    if name in globals():',
      '        return globals()[name]',
      "    key = name.replace('_', '').lower()",
      '    for k, v in globals().items():',
      "        if k.startswith('_'):",
      '            continue',
      "        if k.replace('_', '').lower() == key and callable(v):",
      '            return v',
      '    raise AttributeError(name)',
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
      '    return __Obj(**{k: __node(v) for k, v in value.items()})',
      '',
      '__args = __node(__args)',
      `__resolve(${JSON.stringify(snake(fn))})(*__args)`,
      '',
      'def __dump(value):',
      "    if hasattr(value, '__dict__') and not isinstance(value, type):",
      "        return {k: __dump(v) for k, v in vars(value).items() if not k.startswith('_')}",
      '    return value',
      '',
      'print(__json.dumps(__dump(__args[0])))',
    ].join('\n'));
    return execFileSync('python', [file], { cwd: workDir, encoding: 'utf8' });
  }
  const file = join(workDir, 'main.go');
  const extra = Object.entries({
    'sort.': 'sort',
    'math.': 'math',
    'strconv.': 'strconv',
    'strings.': 'strings',
    'heap.': 'container/heap',
    'list.': 'container/list',
    'bits.': 'math/bits',
  })
    .filter(([usage]) => source.includes(usage))
    .map(([, path]) => `\t"${path}"\n`)
    .join('');
  writeFileSync(file, `package main

import (
\t"encoding/json"
\t"fmt"
\t"os"
\t"reflect"
${extra})

${__preludeSource(source)}

${__convertSource()}

func main() {
\tvar payload []interface{}
\tif err := json.Unmarshal([]byte(os.Args[1]), &payload); err != nil {
\t\tpanic(err)
\t}
\tfn := reflect.ValueOf(${fn})
\tin := make([]reflect.Value, fn.Type().NumIn())
\tfor i := range in {
\t\tin[i] = __convert(payload[i], fn.Type().In(i))
\t}
\tfn.Call(in)
\tbody, _ := json.Marshal(in[0].Interface())
\tfmt.Print(string(body))
}
`);
  return execFileSync('go', ['run', file, payload], { cwd: workDir, encoding: 'utf8' });
}
