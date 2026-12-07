import type { Lang } from '../engine/lesson';

/** コードの 1 行を、色分け用のトークンに分割する。 */
export type TokenClass = 'plain' | 'kw' | 'builtin' | 'type' | 'fn' | 'str' | 'num' | 'com';

export interface CodeToken {
  text: string;
  cls: TokenClass;
}

const KEYWORDS: Record<Lang, Set<string>> = {
  ts: new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'break',
    'continue', 'new', 'class', 'extends', 'implements', 'interface', 'type', 'enum', 'import',
    'export', 'from', 'default', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'switch',
    'case', 'typeof', 'instanceof', 'in', 'of', 'as', 'satisfies', 'void', 'null', 'undefined',
    'true', 'false', 'this', 'super', 'static', 'readonly', 'public', 'private', 'protected',
    'delete',
  ]),
  python: new Set([
    'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is',
    'None', 'True', 'False', 'import', 'from', 'as', 'class', 'try', 'except', 'finally',
    'raise', 'with', 'lambda', 'yield', 'global', 'nonlocal', 'assert', 'pass', 'break',
    'continue', 'async', 'await', 'del',
  ]),
  go: new Set([
    'package', 'import', 'func', 'return', 'if', 'else', 'for', 'range', 'switch', 'case',
    'default', 'break', 'continue', 'type', 'struct', 'interface', 'map', 'chan', 'var', 'const',
    'go', 'defer', 'select', 'nil', 'true', 'false', 'string', 'int', 'int64', 'float64',
    'bool', 'byte', 'rune', 'error',
  ]),
};

const BUILTINS: Record<Lang, Set<string>> = {
  ts: new Set([
    'console', 'Math', 'Map', 'Set', 'Array', 'JSON', 'Object', 'Number', 'String', 'Boolean',
    'Date', 'Infinity', 'NaN', 'parseInt', 'parseFloat', 'isNaN',
  ]),
  python: new Set([
    'len', 'range', 'min', 'max', 'sum', 'sorted', 'reversed', 'enumerate', 'zip', 'print',
    'int', 'str', 'list', 'dict', 'set', 'tuple', 'float', 'abs', 'any', 'all', 'map', 'filter',
    'isinstance', 'ord', 'chr',
  ]),
  go: new Set(['make', 'new', 'len', 'cap', 'append', 'copy', 'delete', 'panic', 'recover']),
};

const NUMBER = /^(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/;

/**
 * 1 行を走査してトークン化する。文字列・コメントを先に確定させることで、
 * `"http://..."` の // や `'#'` の中の # をコメントと誤認しない。
 */
export function highlightLine(line: string, lang: Lang): CodeToken[] {
  const tokens: CodeToken[] = [];
  const commentMark = lang === 'python' ? '#' : '//';
  let plain = '';
  let i = 0;

  const flush = () => {
    if (plain) {
      tokens.push({ text: plain, cls: 'plain' });
      plain = '';
    }
  };

  while (i < line.length) {
    const ch = line[i];

    if (line.startsWith(commentMark, i)) {
      flush();
      tokens.push({ text: line.slice(i), cls: 'com' });
      return tokens;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      flush();
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({ text: line.slice(i, Math.min(j, line.length)), cls: 'str' });
      i = Math.min(j, line.length);
      continue;
    }

    if (ch >= '0' && ch <= '9') {
      const prev = i > 0 ? line[i - 1] : '';
      if (!/[A-Za-z0-9_$]/.test(prev)) {
        flush();
        const match = NUMBER.exec(line.slice(i));
        const text = match ? match[0] : ch;
        tokens.push({ text, cls: 'num' });
        i += text.length;
        continue;
      }
    }

    if (/[A-Za-z_$]/.test(ch)) {
      flush();
      const word = /^[A-Za-z_$][\w$]*/.exec(line.slice(i))?.[0] ?? ch;
      const next = line.slice(i + word.length).trimStart()[0];
      let cls: TokenClass = 'plain';
      if (KEYWORDS[lang].has(word)) cls = 'kw';
      else if (BUILTINS[lang].has(word)) cls = 'builtin';
      else if (/^[A-Z]/.test(word)) cls = 'type';
      else if (next === '(') cls = 'fn';
      tokens.push({ text: word, cls });
      i += word.length;
      continue;
    }

    plain += ch;
    i += 1;
  }

  flush();
  return tokens;
}
