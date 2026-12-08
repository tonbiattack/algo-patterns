import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { s: string; p: string } {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  if (lines.length < 2) {
    throw new InputError('2行で入力してください。1行目が文字列 s、2行目がパターン p（空文字列は空行）。');
  }
  const s = lines[0].trim();
  const p = lines[1].trim();
  const validS = (x: string) => /^[a-z]*$/.test(x);
  const validP = (x: string) => /^[a-z.*]*$/.test(x);
  if (!validS(s)) throw new InputError('s は英小文字のみ（空文字列可）で入力してください。');
  if (!validP(p)) throw new InputError('p は英小文字・"."・"*" のみ（空文字列可）で入力してください。');
  for (let i = 0; i < p.length; i++) {
    if (p[i] === '*') {
      if (i === 0) throw new InputError('パターンの先頭に "*" は置けません。');
      if (p[i - 1] === '*') throw new InputError('"*" が連続するパターンは無効です。');
    }
  }
  if (s.length > 6 || p.length > 8) {
    throw new InputError('可視化のため s は 6 文字以内、p は 8 文字以内にしてください。');
  }
  return { s, p };
}

function matchesChar(sc: string, pc: string): boolean {
  return pc === '.' || pc === sc;
}

function run(raw: string): Trace {
  const { s, p } = parse(raw);
  const tBuilder = new TraceBuilder();
  const m = s.length;
  const n = p.length;
  const dp: boolean[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));

  const frame = (ri: number, cj: number, caption: string) => {
    const rowLabels = ['ε', ...s.split('')].map((ch, i) => (i === 0 ? 'ε' : `${i}:${ch}`));
    const colLabels = ['ε', ...p.split('')].map((ch, j) => (j === 0 ? 'ε' : `${j}:${ch}`));
    const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' | 'warn' }[] = [];
    if (ri >= 0 && cj >= 0) marks.push({ row: ri, col: cj, tone: 'active' });
    return {
      arrays: [
        arr(s.split(''), { label: 's (文字列)' }),
        arr(p.split(''), { label: 'p (パターン)' }),
      ],
      table: table(
        dp.map((row) => row.map((v) => (v ? 'T' : 'F'))),
        { label: 'dp[i][j] = s[:i] が p[:j] に一致するか', rowLabels, colLabels, marks },
      ),
      caption,
    };
  };

  tBuilder.push(
    1,
    'isMatch(s, p) を開始する。パターンが文字列全体に一致するか判定する。',
    frame(-1, -1, '開始'),
    { vars: vars(['|s|', m], ['|p|', n]) },
  );

  tBuilder.push(
    2,
    'dp[i][j] を「s の先頭 i 文字が p の先頭 j 文字に全体一致するか」とする。',
    frame(0, 0, '初期化'),
    { vars: vars(['m', m], ['n', n]) },
  );

  dp[0][0] = true;
  tBuilder.push(
    4,
    '空文字同士は一致。dp[0][0] = true。',
    frame(0, 0, '基底'),
    { vars: vars(['dp[0][0]', 'true', 'done']) },
  );

  for (let j = 1; j <= n; j++) {
    if (p[j - 1] === '*') {
      dp[0][j] = dp[0][j - 2];
    }
  }
  const row0 = dp[0].map((v) => (v ? 'T' : 'F')).join(',');
  tBuilder.push(
    7,
    's が空のとき、"x*" は 0 回で消せるので dp[0][j] = dp[0][j-2]。単独文字や "." は一致しない。',
    frame(0, n, '0行目の初期化'),
    { vars: vars(['dp[0][*]', row0]), detail: '"*" は直前の文字を0回にできる点がポイント。' },
  );

  tBuilder.push(
    12,
    '遷移: 通常/ "." は1文字一致なら dp[i-1][j-1]。"*" は 0回(dp[i][j-2]) または 1回以上(直前一致かつ dp[i-1][j])。',
    frame(0, 0, '遷移ルール'),
    { vars: vars(['ルール', '"*"=0回 or 1回以上']) },
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const pc = p[j - 1];
      const sc = s[i - 1];
      if (pc === '*') {
        const zero = dp[i][j - 2];
        const prev = p[j - 2];
        const oneMore = matchesChar(sc, prev) && dp[i - 1][j];
        dp[i][j] = zero || oneMore;
      } else {
        dp[i][j] = matchesChar(sc, pc) && dp[i - 1][j - 1];
      }
    }
    tBuilder.push(
      16,
      `i=${i} ('${s[i - 1]}') 行を確定。"." は任意の1文字、"x*" は 0 回 (dp[i][j-2]) または 1 回以上 (一致なら dp[i-1][j])。`,
      frame(i, n, `i=${i} 行`),
      {
        vars: vars(['i', i], ['s[i-1]', s[i - 1]]),
        detail: `dp[${i}][*] = [${dp[i].map((v) => (v ? 'T' : 'F')).join(', ')}]`,
      },
    );
  }

  if (m === 0) {
    tBuilder.push(
      16,
      's が空なので行の走査はありません。0行目の結果がそのまま答え。',
      frame(0, n, 's が空'),
      { vars: vars(['|s|', 0]) },
    );
  }

  tBuilder.push(
    18,
    '全セルが確定。dp[m][n] が「s 全体に p が一致するか」の答え。',
    frame(m, n, '集計完了'),
    { vars: vars(['m', m], ['n', n]) },
  );

  const ans = dp[m][n];
  tBuilder.push(
    20,
    `答えは dp[${m}][${n}] = ${ans ? 'true' : 'false'}。`,
    frame(m, n, '完了'),
    { vars: vars(['答え', ans ? 'true' : 'false', ans ? 'done' : 'warn']) },
  );

  return tBuilder.done(ans ? 'true' : 'false');
}

const codeTs = `function isMatch(s: string, p: string): boolean {
  const m = s.length;
  const n = p.length;
  const dp: boolean[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 1; j <= n; j++) {
    if (p[j - 1] === '*') {
      dp[0][j] = dp[0][j - 2];
    }
  }
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const pc = p[j - 1];
      const sc = s[i - 1];
      if (pc === '*') {
        const zero = dp[i][j - 2];
        const prev = p[j - 2];
        const oneMore = (prev === '.' || prev === sc) && dp[i - 1][j];
        dp[i][j] = zero || oneMore;
      } else {
        const match = pc === '.' || pc === sc;
        dp[i][j] = match && dp[i - 1][j - 1];
      }
    }
  }
  return dp[m][n];
}`;

const codePython = `def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(1, n + 1):
        if p[j - 1] == '*':
            dp[0][j] = dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            pc = p[j - 1]
            sc = s[i - 1]
            if pc == '*':
                zero = dp[i][j - 2]
                prev = p[j - 2]
                one_more = (prev == '.' or prev == sc) and dp[i - 1][j]
                dp[i][j] = zero or one_more
            else:
                match = pc == '.' or pc == sc
                dp[i][j] = match and dp[i - 1][j - 1]
    return dp[m][n]`;

const codeGo = `func isMatch(s string, p string) bool {
    m, n := len(s), len(p)
    dp := make([][]bool, m+1)
    for i := 0; i <= m; i++ {
        dp[i] = make([]bool, n+1)
    }
    dp[0][0] = true
    for j := 1; j <= n; j++ {
        if p[j-1] == '*' {
            dp[0][j] = dp[0][j-2]
        }
    }
    for i := 1; i <= m; i++ {
        for j := 1; j <= n; j++ {
            pc := p[j-1]
            sc := s[i-1]
            if pc == '*' {
                zero := dp[i][j-2]
                prev := p[j-2]
                oneMore := (prev == '.' || prev == sc) && dp[i-1][j]
                dp[i][j] = zero || oneMore
            } else {
                match := pc == '.' || pc == sc
                dp[i][j] = match && dp[i-1][j-1]
            }
        }
    }
    return dp[m][n]
}`;

export const regularExpressionMatching: Lesson = {
  id: 'regular-expression-matching',
  plate: 189,
  title: 'Regular Expression Matching',
  pattern: '2次元DP（パターンマッチ）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary:
    '"." と "*" を含む正規表現で文字列全体が一致するか判定する。dp[i][j] を s[:i] と p[:j] の一致として、"*" の 0回/複数回を扱う。',
  tags: ['動的計画法', '文字列', '正規表現'],
  problem:
    '文字列 s とパターン p が与えられる。"." は任意の1文字に一致し、"*" は直前の要素の 0 回以上の繰り返しに一致する。パターンが s 全体に一致するか判定せよ（部分一致ではない）。\n\n入力は 2 行（1行目: s、2行目: p）。空文字列は空行。',
  inputSpec: '1行目: s（英小文字）。2行目: p（英小文字・"."・"*"）。空文字列は空行。',
  outputSpec: "全体一致なら 'true'、そうでなければ 'false'。",
  constraints: ['0 <= s.length <= 6', '0 <= p.length <= 8', '"*" の前には必ず有効な文字または "." がある'],
  applicability: [
    'ワイルドカード付きパターンの全体一致を判定したいとき。',
    '"*" の「0回」「1回以上」を dp の遷移に分解できるとき。',
  ],
  counterexamples: [
    '"*" が単独のワイルドカード（任意列）を意味する glob とは意味が違う（ここでは直前要素の繰り返し）。',
    '部分一致検索なら別のオートマトン/探索になる。',
  ],
  insight:
    'dp[i][j] を s[:i] と p[:j] の一致とする。通常文字/"." は1文字消費で dp[i-1][j-1]。p[j-1]=="*" のとき、直前要素を 0 回使うなら dp[i][j-2]、1回以上使うなら直前要素が s[i-1] に合い かつ dp[i-1][j]（同じパターンで s を1つ伸ばす）。',
  pitfalls: [
    '"*" は「直前要素」とセットで1トークン（"a*"）として扱う。単独で見ない。',
    '0回のケース dp[i][j-2] を忘れると "a*" で空文字に一致できない。',
    '1回以上のケースは dp[i-1][j-2] ではなく dp[i-1][j]（同じ "x*" を再利用できる）。',
    's が空でもパターン "a*b*c*" は一致し得る（0行目の初期化が必要）。',
  ],
  complexity: { time: 'O(mn)', space: 'O(mn)', note: 'm=|s|, n=|p|。' },
  bruteForce: {
    name: '再帰バックトラック',
    time: 'O(指数的)',
    space: 'O(m+n)',
    description: '"*" の分岐で 0回/複数回を全探索すると爆発する。dp で (i,j) をメモ化する。',
  },
  defaultInput: 'aab\nc*a*b',
  presets: [
    { label: '一致', input: 'aab\nc*a*b' },
    { label: '不一致', input: 'aa\na' },
    { label: 'ドットと*', input: 'ab\n.*' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '一致', input: 'aab\nc*a*b', expect: 'true' },
    { label: '不一致', input: 'aa\na', expect: 'false' },
    { label: 'ドットと*', input: 'ab\n.*', expect: 'true' },
    { label: '空とパターン', input: '\na*b*', expect: 'true' },
  ],
  related: ['interleaving-string', 'edit-distance', 'word-break'],
};
