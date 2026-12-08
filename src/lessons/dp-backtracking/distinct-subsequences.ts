import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { s: string; tStr: string } {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  if (lines.length < 2) {
    throw new InputError('2行で入力してください。1行目が s、2行目が t（空文字列は空行）。');
  }
  const s = lines[0].trim();
  const tStr = lines[1].trim();
  const valid = (x: string) => /^[A-Za-z]*$/.test(x);
  if (!valid(s) || !valid(tStr)) {
    throw new InputError('s, t は英字のみ（空文字列可）で入力してください。');
  }
  if (s.length > 8 || tStr.length > 6) {
    throw new InputError('可視化のため s は 8 文字以内、t は 6 文字以内にしてください。');
  }
  return { s, tStr };
}

function run(raw: string): Trace {
  const { s, tStr } = parse(raw);
  const tBuilder = new TraceBuilder();
  const m = s.length;
  const n = tStr.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  const frame = (ri: number, cj: number, caption: string) => {
    const rowLabels = ['ε', ...s.split('')].map((ch, i) => (i === 0 ? 'ε' : `${i}:${ch}`));
    const colLabels = ['ε', ...tStr.split('')].map((ch, j) => (j === 0 ? 'ε' : `${j}:${ch}`));
    const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
    if (ri >= 0 && cj >= 0) marks.push({ row: ri, col: cj, tone: 'active' });
    return {
      arrays: [
        arr(s.split(''), { label: 's' }),
        arr(tStr.split(''), { label: 't' }),
      ],
      table: table(
        dp.map((row) => row.map((v) => String(v))),
        { label: 'dp[i][j] = s[:i] から t[:j] を作る通り数', rowLabels, colLabels, marks },
      ),
      caption,
    };
  };

  tBuilder.push(
    1,
    'numDistinct(s, t) を開始する。s の部分列で t を作る通り数を数える。',
    frame(-1, -1, '開始'),
    { vars: vars(['|s|', m], ['|t|', n]) },
  );

  tBuilder.push(
    2,
    'dp[i][j] を「s の先頭 i 文字から t の先頭 j 文字を作る部分列の通り数」とする。',
    frame(0, 0, '初期化'),
    { vars: vars(['m', m], ['n', n]) },
  );

  for (let i = 0; i <= m; i++) {
    dp[i][0] = 1;
  }

  tBuilder.push(
    4,
    't が空文字のときは何も選ばない 1 通り。dp[i][0] = 1。',
    frame(0, 0, '0列目の初期化'),
    { vars: vars(['dp[i][0]', 1, 'done']) },
  );

  tBuilder.push(
    8,
    '遷移: dp[i][j] = dp[i-1][j]（s[i-1]を使わない）。文字が一致すれば dp[i-1][j-1] も足す。',
    frame(0, 0, '遷移ルール'),
    { vars: vars(['式', 'skip + take']) },
  );

  for (let j = 1; j <= n; j++) {
    for (let i = 1; i <= m; i++) {
      const skip = dp[i - 1][j];
      const take = s[i - 1] === tStr[j - 1] ? dp[i - 1][j - 1] : 0;
      dp[i][j] = skip + take;
    }
    const lastRow = m;
    const colSummary = dp[lastRow][j];
    tBuilder.push(
      10,
      `列 j=${j} ('${tStr[j - 1]}') を確定。各行で「使わない dp[i-1][j]」に、文字一致なら「使う dp[i-1][j-1]」を足す。`,
      frame(lastRow, j, `j=${j} 列`),
      {
        vars: vars(['j', j], ['t[j-1]', tStr[j - 1]], ['dp[m][j]', colSummary]),
        detail: `dp[*][${j}] = [${dp.map((row) => row[j]).join(', ')}]`,
      },
    );
  }

  if (n === 0) {
    tBuilder.push(
      10,
      't が空なので列の走査はない。任意の s[:i] から空文字は 1 通りで作れる。',
      frame(m, 0, 't が空'),
      { vars: vars(['n', 0], ['答え', 1, 'done']) },
    );
  }

  tBuilder.push(
    14,
    '全セルが埋まった。右下 dp[m][n] が求める通り数。',
    frame(m, n, '集計完了'),
    { vars: vars(['m', m], ['n', n], ['dp[m][n]', dp[m][n]]) },
  );

  const ans = dp[m][n];
  tBuilder.push(
    15,
    `答えは dp[${m}][${n}] = ${ans} 通り。`,
    frame(m, n, '完了'),
    { vars: vars(['答え', ans, 'done']) },
  );

  return tBuilder.done(String(ans));
}

const codeTs = `function numDistinct(s: string, t: string): number {
  const m = s.length;
  const n = t.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) {
    dp[i][0] = 1;
  }
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = dp[i - 1][j];
      if (s[i - 1] === t[j - 1]) {
        dp[i][j] = dp[i][j] + dp[i - 1][j - 1];
      }
    }
  }
  return dp[m][n];
}`;

const codePython = `def num_distinct(s, t):
    m, n = len(s), len(t)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = 1
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            dp[i][j] = dp[i - 1][j]
            if s[i - 1] == t[j - 1]:
                dp[i][j] = dp[i][j] + dp[i - 1][j - 1]
    return dp[m][n]`;

const codeGo = `func numDistinct(s string, t string) int {
    m, n := len(s), len(t)
    dp := make([][]int, m+1)
    for i := 0; i <= m; i++ {
        dp[i] = make([]int, n+1)
        dp[i][0] = 1
    }
    for i := 1; i <= m; i++ {
        for j := 1; j <= n; j++ {
            dp[i][j] = dp[i-1][j]
            if s[i-1] == t[j-1] {
                dp[i][j] = dp[i][j] + dp[i-1][j-1]
            }
        }
    }
    return dp[m][n]
}`;

export const distinctSubsequences: Lesson = {
  id: 'distinct-subsequences',
  plate: 188,
  title: 'Distinct Subsequences',
  pattern: '2次元DP（部分列の数え上げ）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary:
    '文字列 s の部分列として t を作れる通り数を数える。各文字について「使う/使わない」を dp で合算する。',
  tags: ['動的計画法', '文字列', '部分列', '数え上げ'],
  problem:
    '2つの文字列 s と t が与えられる。s の部分列（文字をいくつか削除して順序は保つ）として t と等しくなるものが何通りあるか求めよ。\n\n入力は 2 行（1行目: s、2行目: t）。空文字列は空行。',
  inputSpec: '1行目: s、2行目: t（空文字列は空行）。',
  outputSpec: '通り数を整数で返す。',
  constraints: ['0 <= s.length <= 8', '0 <= t.length <= 6', '英字のみ'],
  applicability: [
    '部分列の「一致する通り数」を数えたいとき。',
    '一致/不一致で「使う・使わない」の分岐を dp で畳み込みたいとき。',
  ],
  counterexamples: [
    '連続部分列（substring）なら別の DP/文字列アルゴリズムになる。',
    '存在判定だけなら全文探索せず貪欲/2ポインタで済む場合がある。',
  ],
  insight:
    'dp[i][j] を s[:i] から t[:j] を作る通り数とする。s[i-1] を使わないなら dp[i-1][j]。s[i-1]==t[j-1] ならそれを使う dp[i-1][j-1] も足せる。空の t は常に 1 通り。',
  pitfalls: [
    'dp[i][0] = 1（空文字列）の初期化を忘れない。',
    '文字が一致しないときは「使う」遷移を足してはいけない。',
    's[i-1] と t[j-1] の添字（1-based の dp と 0-based の文字列）を混同しない。',
  ],
  complexity: { time: 'O(mn)', space: 'O(mn)', note: 'm=|s|, n=|t|。1次元配列で O(n) にできる。' },
  bruteForce: {
    name: 's の全部分列を列挙',
    time: 'O(2^m)',
    space: 'O(m)',
    description: '各文字を採用/不採用で全列挙して t と一致するものを数えると指数的。DPで共有する。',
  },
  defaultInput: 'rabbbit\nrabbit',
  presets: [
    { label: '基本', input: 'rabbbit\nrabbit' },
    { label: '多数', input: 'babgbag\nbag' },
    { label: '空のt', input: 'abc\n' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: 'rabbbit\nrabbit', expect: '3' },
    { label: '多数', input: 'babgbag\nbag', expect: '5' },
    { label: '空のt', input: 'abc\n', expect: '1' },
    { label: '一致なし', input: 'abc\nd', expect: '0' },
  ],
  related: ['edit-distance', 'lcs', 'interleaving-string'],
};
