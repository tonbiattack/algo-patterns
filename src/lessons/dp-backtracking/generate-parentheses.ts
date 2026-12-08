import type { Lesson } from '../../engine/lesson';
import { TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 1 || n > 4) throw new InputError('n は 1〜4 の整数にしてください（可視化のため小さく）。');
  return n;
}

export function generate(n: number): string[] {
  const res: string[] = [];
  const dfs = (open: number, close: number, path: string) => {
    if (path.length === n * 2) {
      res.push(path);
      return;
    }
    if (open < n) dfs(open + 1, close, path + '(');
    if (close < open) dfs(open, close + 1, path + ')');
  };
  dfs(0, 0, '');
  return res;
}

function run(raw: string): Trace {
  const n = parse(raw);
  const t = new TraceBuilder();
  const res: string[] = [];
  let steps = 0;

  t.push(
    1,
    `n=${n}。開き括弧 '(' を n 個、閉じ括弧 ')' を n 個使って正しい列を作る。`,
    {},
    { vars: vars(['n', n], ['open', 0], ['close', 0]) },
  );

  const dfs = (open: number, close: number, path: string) => {
    if (path.length === n * 2) {
      res.push(path);
      t.push(
        5,
        `長さが ${n * 2} に到達。完成した列 "${path}" を採用。`,
        {},
        { vars: vars(['path', `"${path}"`, 'done'], ['count', res.length]), detail: `採用済み: ${res.join(', ')}` },
      );
      return;
    }
    if (open < n) {
      steps++;
      t.push(
        8,
        `open(${open}) < n(${n}) なので '(' を追加できる。`,
        {},
        { vars: vars(['path', `"${path}"`], ['open', open], ['close', close], ['action', "push '('", 'active']) },
      );
      dfs(open + 1, close, path + '(');
      if (steps > 60) return;
    } else {
      t.push(
        8,
        `open(${open}) == n(${n}) なので '(' はもう置けない。`,
        {},
        { vars: vars(['path', `"${path}"`], ['open', open, 'muted'], ['close', close]) },
      );
    }
    if (close < open) {
      steps++;
      t.push(
        11,
        `close(${close}) < open(${open}) なので ')' を追加できる（対応する '(' が余っている）。`,
        {},
        { vars: vars(['path', `"${path}"`], ['open', open], ['close', close], ['action', "push ')'", 'compare']) },
      );
      dfs(open, close + 1, path + ')');
    } else {
      t.push(
        11,
        `close(${close}) >= open(${open}) なので ')' は置けない（閉じすぎになる）。`,
        {},
        { vars: vars(['path', `"${path}"`], ['open', open], ['close', close, 'warn']) },
      );
    }
  };

  dfs(0, 0, '');

  const out = res.join(' ');
  t.push(17,
    `探索完了。${res.length} 個の正しい括弧列が得られた。`,
    {},
    { vars: vars(['答え', out, 'done'], ['count', res.length, 'done']) },
  );
  return t.done(out);
}

const codeTs = `function generateParenthesis(n: number): string[] {
  const res: string[] = [];

  function dfs(open: number, close: number, path: string): void {
    if (path.length === n * 2) {
      res.push(path);
      return;
    }
    if (open < n) {
      dfs(open + 1, close, path + '(');
    }
    if (close < open) {
      dfs(open, close + 1, path + ')');
    }
  }

  dfs(0, 0, '');
  return res;
}`;

const codePython = `def generate_parenthesis(n):
    res = []

    def dfs(open_count, close_count, path):
        if len(path) == n * 2:
            res.append(path)
            return
        if open_count < n:
            dfs(open_count + 1, close_count, path + "(")
        if close_count < open_count:
            dfs(open_count, close_count + 1, path + ")")

    dfs(0, 0, "")
    return res`;

const codeGo = `func generateParenthesis(n int) []string {
  res := []string{}

  var dfs func(open, close int, path string)
  dfs = func(open, close int, path string) {
    if len(path) == n*2 {
      res = append(res, path)
      return
    }
    if open < n {
      dfs(open+1, close, path+"(")
    }
    if close < open {
      dfs(open, close+1, path+")")
    }
  }

  dfs(0, 0, "")
  return res
}`;

export const generateParentheses: Lesson = {
  id: 'generate-parentheses',
  plate: 151,
  title: 'Generate Parentheses',
  pattern: '開閉数のバックトラック',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '開き括弧の残数と、閉じ可能条件(close < open)だけを守りながらバックトラックして正しい括弧列を列挙する。',
  tags: ['backtracking', 'string', 'pruning'],
  problem:
    'n 組の括弧から作れる、正しい（well-formed）括弧列をすべて返せ。どの時点でも閉じ括弧が開き括弧を追い越さない列だけが正しい。',
  inputSpec: '整数 n（1〜4）。',
  outputSpec: '正しい括弧列を空白区切りで返す。',
  constraints: ['1 <= n <= 4 (可視化用)'],
  applicability: [
    '制約付きで文字列を構成し、無効な途中状態を早期に捨てたいとき。',
    '残り個数（open/close）の2つのカウンタで合法性を判定できるとき。',
  ],
  counterexamples: [
    '括弧の種類が複数ある場合は対応関係の管理がより複雑になる。',
    '正しさ判定だけならスタック検証でよく、全列挙は不要。',
  ],
  insight:
    '無効なのは「閉じすぎ」だけ。open < n なら "(" を置ける。close < open なら対応待ちの "(" があるので ")" を置ける。この2条件だけで不正列を生成せずに全列挙できる。',
  pitfalls: [
    'close < open の条件を忘れると ")(" のような不正列が混ざる。',
    'open の上限 n を超えて "(" を置いてしまう。',
    '完成条件は長さ 2*n（または open==n && close==n）。',
  ],
  complexity: { time: 'O(C_n)', space: 'O(n)', note: 'C_n はカタラン数。出力個数に比例して増える。' },
  bruteForce: {
    name: '全列生成して検証',
    time: 'O(n * 2^(2n))',
    space: 'O(n)',
    description: '長さ2nの括弧列をすべて作り、スタックで正しさを判定する。無効列も大量に生成する。',
  },
  defaultInput: '3',
  presets: [
    { label: 'n=3', input: '3' },
    { label: 'n=2', input: '2' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: 'n=3', input: '3', expect: '((())) (()()) (())() ()(()) ()()()' },
    { label: 'n=2', input: '2', expect: '(()) ()()' },
    { label: 'n=1', input: '1', expect: '()' },
  ],
  related: ['valid-parentheses', 'subsets'],
};
