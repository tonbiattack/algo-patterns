/**
 * 教材ごとに専用のドライバを書いて実行するランナー。
 *
 * 単一関数呼び出し（args → fn → 戻り値）では検証できない教材が残っている:
 * 循環ポインタや random ポインタを持つ構造、往復変換、Map 入力、操作列で
 * 配列を更新するデータ構造など。これらは「入力の組み立て方」と「結果の読み方」
 * が教材ごとに違うため、drivers 側でドライバを書く。
 *
 * - TypeScript: 教材コードとドライバを 1 本にまとめ、esbuild で型を落として実行
 * - Python: 教材コードの前後に必要な下ごしらえを足して実行
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { transformSync } from 'esbuild';

function compileTs(source, body) {
  return transformSync(
    `${source}\n\nconst __result = (() => {\n${body}\n})();\nprocess.stdout.write(JSON.stringify(__result === undefined ? null : __result));`,
    { loader: 'ts', format: 'esm' },
  ).code;
}

export function runTsDriver(source, body, workDir) {
  const file = join(workDir, 'custom.mjs');
  writeFileSync(file, compileTs(source, body));
  const out = execFileSync(process.execPath, [file], { cwd: workDir, encoding: 'utf8' });
  return JSON.parse(out);
}

function prelude(source) {
  const parts = [];
  if (!/class ListNode\b/.test(source)) {
    parts.push('class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next');
  }
  if (!/class TreeNode\b/.test(source)) {
    parts.push(
      'class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right',
    );
  }
  return parts.join('\n\n');
}

export function runPyDriver(source, body, workDir) {
  const file = join(workDir, 'custom.py');
  writeFileSync(
    file,
    `${prelude(source)}\n\n${source}\n\n${body}\n\nimport json as __json\nprint(__json.dumps(__result))\n`,
  );
  const out = execFileSync('python', [file], { cwd: workDir, encoding: 'utf8' });
  return JSON.parse(out.trim());
}
