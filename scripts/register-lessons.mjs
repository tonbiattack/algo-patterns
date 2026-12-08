// 教材ファイルを src/lessons/index.ts へ自動登録する一時スクリプト。
// src/lessons/<folder>/<file>.ts の `export const X: Lesson` を拾い、import と LESSONS 配列に追記する。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src/lessons/', import.meta.url);
const indexPath = new URL('index.ts', root);
let text = readFileSync(indexPath, 'utf8');

const imported = new Set(
  [...text.matchAll(/^import\s*\{\s*([A-Za-z0-9_]+)\s*\}\s*from\s*'\.\/[^']+';/gm)].map((m) => m[1]),
);

const files = [];
for (const dir of readdirSync(root, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const file of readdirSync(new URL(`${dir.name}/`, root))) {
    if (!file.endsWith('.ts') || file.endsWith('.test.ts')) continue;
    const full = join(root.pathname.slice(1), dir.name, file);
    const source = readFileSync(new URL(`${dir.name}/${file}`, root), 'utf8');
    const match = source.match(/export\s+const\s+([A-Za-z0-9_]+)\s*:\s*Lesson\b/);
    if (match) files.push({ importName: match[1], dir: dir.name, file: file.replace(/\.ts$/, '') });
  }
}

const additions = files.filter((f) => !imported.has(f.importName));
if (additions.length === 0) {
  console.log('no new lessons to register');
  process.exit(0);
}

const lines = text.split('\n');
const lastImport = lines.reduce((acc, line, i) => (line.startsWith('import ') ? i : acc), -1);
if (lastImport < 0) throw new Error('import block not found');
const importLines = additions.map((a) => `import { ${a.importName} } from './${a.dir}/${a.file}';`);

const arrayEnd = lines.lastIndexOf(']);');
if (arrayEnd < 0) throw new Error('LESSONS array end not found');
let prev = arrayEnd - 1;
if (!lines[prev].trimEnd().endsWith(',')) lines[prev] = `${lines[prev].trimEnd()},`;
const exportLines = additions.map((a) => `  ${a.importName},`);

const insertAt = arrayEnd;
lines.splice(insertAt, 0, ...exportLines);
lines.splice(lastImport + 1, 0, ...importLines);

text = lines.join('\n');
writeFileSync(indexPath, text);
console.log(`registered ${additions.length} lessons: ${additions.map((a) => a.importName).join(', ')}`);
