import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';

const CODE_TS = `function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        const del = dp[i - 1][j] + 1;
        const ins = dp[i][j - 1] + 1;
        const rep = dp[i - 1][j - 1] + 1;
        dp[i][j] = Math.min(del, ins, rep);
      }
    }
  }
  return dp[m][n];
}

editDistance('kitten', 'sitting');`;

const CODE_PYTHON = `def edit_distance(a, b):
    m = len(a)
    n = len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                delete = dp[i - 1][j] + 1
                insert = dp[i][j - 1] + 1
                replace = dp[i - 1][j - 1] + 1
                dp[i][j] = min(delete, insert, replace)
    return dp[m][n]


edit_distance('kitten', 'sitting')`;

const CODE_GO = `func editDistance(a string, b string) int {
  m := len(a)
  n := len(b)
  dp := make([][]int, m+1)
  for i := 0; i <= m; i++ {
    dp[i] = make([]int, n+1)
    dp[i][0] = i
  }
  for j := 0; j <= n; j++ {
    dp[0][j] = j
  }
  for i := 1; i <= m; i++ {
    for j := 1; j <= n; j++ {
      if a[i-1] == b[j-1] {
        dp[i][j] = dp[i-1][j-1]
      } else {
        del := dp[i-1][j] + 1
        ins := dp[i][j-1] + 1
        rep := dp[i-1][j-1] + 1
        best := del
        if ins < best {
          best = ins
        }
        if rep < best {
          best = rep
        }
        dp[i][j] = best
      }
    }
  }
  return dp[m][n]
}

// 使用例: editDistance("kitten", "sitting") は 3 を返す`;

function parse(raw: string): { a: string; b: string } {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「文字列A | 文字列B」の形式です（例: kitten | sitting）。');
  }
  const a = parseText(parts[0], { min: 0, max: 8, name: '文字列A', allowSpace: false });
  const b = parseText(parts[1], { min: 0, max: 8, name: '文字列B', allowSpace: false });
  return { a, b };
}

export const editDistance: Lesson = {
  id: 'edit-distance',
  plate: 85,
  title: '編集距離',
  pattern: 'DP（2 次元）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '挿入・削除・置換の最小回数で文字列 A を B に変える距離を求める。',
  tags: ['動的計画法', '文字列', '編集距離'],
  problem:
    '2 つの文字列 A, B が与えられる。1 回の操作で「1 文字挿入」「1 文字削除」「1 文字置換」のいずれかができる。A を B に変えるための最小操作回数（レーベンシュタイン距離）を求めよ。',
  inputSpec: '文字列A | 文字列B（各 0〜8 文字、空白なし）',
  outputSpec: '最小操作回数（整数）',
  constraints: ['各文字列は 0〜8 文字', '操作は挿入・削除・置換の 3 種'],
  applicability: [
    '2 つの列を揃えるコストを、接頭辞どうしの部分問題に分解できる',
    '操作コストが局所的に決まる',
  ],
  counterexamples: [
    '操作に隣接交換（転置）も含める Damerau-Levenshtein は遷移が増える',
    '文字列が非常に長い場合は O(mn) メモリが重い',
  ],
  insight:
    'dp[i][j] を「A の先頭 i 文字を B の先頭 j 文字にする最小回数」とすると、末尾が同じなら斜めを引き継ぎ、違えば削除・挿入・置換の最小 + 1 になる。',
  pitfalls: [
    '空文字との距離はもう一方の長さ（初期化を忘れない）',
    '一致時はコストを足さず dp[i-1][j-1] をそのまま使う',
  ],
  complexity: { time: 'O(mn)', space: 'O(mn)', note: 'm,n は文字列長。ローリング配列で O(min(m,n)) 空間にもできる。' },
  bruteForce: {
    name: '再帰で全操作を試す',
    time: 'O(3^(m+n))',
    space: 'O(m+n)',
    description: '各位置で挿入・削除・置換を分岐して全探索すると指数的に増える。',
  },
  defaultInput: 'kitten | sitting',
  presets: [
    { label: '基本', input: 'kitten | sitting' },
    { label: '空文字', input: 'abc | ' },
    { label: '同じ', input: 'same | same' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { a, b } = parse(raw);
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    const t = new TraceBuilder();

    const frame = (i: number, j: number, caption: string) => {
      const rowLabels = ['ε', ...a.split('')].map((ch, idx) => (idx === 0 ? 'ε' : `${idx}:${ch}`));
      const colLabels = ['ε', ...b.split('')].map((ch, idx) => (idx === 0 ? 'ε' : `${idx}:${ch}`));
      const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
      if (i >= 0 && j >= 0) marks.push({ row: i, col: j, tone: 'active' });
      return {
        arrays: [arr(a.split(''), { label: 'A' }), arr(b.split(''), { label: 'B' })],
        table: table(dp.map((row) => row.slice()), { label: 'dp[i][j]', rowLabels, colLabels, marks }),
        caption,
      };
    };

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    t.push(5, '空文字との距離で 0 行・0 列を初期化する。', frame(0, 0, '初期化'), {
      vars: vars(['m', m], ['n', n]),
    });

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
          t.push(10, `A[${i - 1}]='${a[i - 1]}' と B[${j - 1}]='${b[j - 1]}' は一致。斜めを引き継ぐ。`, frame(i, j, '一致'), {
            vars: vars(['i', i], ['j', j], ['dp[i][j]', dp[i][j], 'done']),
          });
        } else {
          const del = dp[i - 1][j] + 1;
          const ins = dp[i][j - 1] + 1;
          const rep = dp[i - 1][j - 1] + 1;
          dp[i][j] = Math.min(del, ins, rep);
          t.push(15, `'${a[i - 1]}' != '${b[j - 1]}'。削除 ${del}/挿入 ${ins}/置換 ${rep} の最小を取る。`, frame(i, j, '不一致'), {
            vars: vars(['del', del], ['ins', ins], ['rep', rep], ['dp[i][j]', dp[i][j], 'active']),
          });
        }
      }
    }

    t.push(19, `編集距離は ${dp[m][n]}。`, frame(m, n, '完了'), {
      vars: vars(['答え', dp[m][n], 'done']),
    });
    return t.done(String(dp[m][n]));
  },
  cases: [
    { label: '空文字', input: 'abc | ', expect: '3' },
    { label: '同じ', input: 'same | same', expect: '0' },
    { label: '基本', input: 'kitten | sitting', expect: '3' },
    { label: '1 文字', input: 'a | b', expect: '1' },
  ],
  related: ['lcs', 'knapsack'],
};
