import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function maxCoins(nums: number[]): number {
  // 端に番兵の 1 を足すと、区間 DP が書きやすい
  const a = [1, ...nums, 1];
  const n = a.length;
  // dp[l][r] = 区間 (l, r) の風船をすべて割ったときの最大コイン
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let len = 2; len < n; len++) {
    for (let l = 0; l + len < n; l++) {
      const r = l + len;
      for (let k = l + 1; k < r; k++) {
        // k を最後に割ると、その時点の隣は l と r だけになる
        const gain = dp[l][k] + dp[k][r] + a[l] * a[k] * a[r];
        if (gain > dp[l][r]) dp[l][r] = gain;
      }
    }
  }
  return dp[0][n - 1];
}`;

function run(raw: string): Trace {
  const nums = parseNumberList(raw, { min: 1, max: 20, name: '風船の値' });
  const a = [1, ...nums, 1];
  const n = a.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  const t = new TraceBuilder();

  const frame = (l: number | null = null, r: number | null = null, k: number | null = null) => ({
    arrays: [
      arr(a, {
        label: 'a（端に番兵 1）',
        marks: a.map((_, i) => ({ index: i, tone: i === k ? ('active' as const) : i === l || i === r ? ('compare' as const) : ('muted' as const) })),
      }),
    ],
    table: table(
      dp.map((row) => row.map((v) => v.toString())),
      {
        label: 'dp[l][r]（区間を全部割ったときの最大コイン）',
        rowLabels: a.map((v, i) => `${i}:${v}`),
        colLabels: a.map((v, i) => `${i}:${v}`),
        marks: dp.flatMap((row, i) => row.map((v, j) => ({ row: i, col: j, tone: v > 0 ? ('active' as const) : ('muted' as const) }))),
      },
    ),
  });

  t.push(3, `端に番兵 1 を足して a = [${a.join(', ')}]。番兵は割らないが、最後の隣として使う。`, frame(), {
    vars: vars(['n', n]),
  });
  t.push(6, 'dp[l][r] は区間 (l, r) の風船を全部割ったときの最大コイン。空の区間は 0。', frame(), {
    vars: vars(['dp の大きさ', `${n}×${n}`]),
  });

  for (let len = 2; len < n; len++) {
    for (let l = 0; l + len < n; l++) {
      const r = l + len;
      t.push(9, `区間を広げる: l=${l}, r=${r}（長さ ${len}）の最大コインを求める。`, frame(l, r), {
        vars: vars(['l', l], ['r', r]),
      });
      for (let k = l + 1; k < r; k++) {
        const gain = dp[l][k] + dp[k][r] + a[l] * a[k] * a[r];
        if (gain > dp[l][r]) dp[l][r] = gain;
        t.push(12, `k=${k} を最後に割ると、左右は独立。${dp[l][k]} + ${dp[k][r]} + ${a[l]}×${a[k]}×${a[r]} = ${gain}。`, frame(l, r, k), {
          vars: vars(['k', k], ['gain', gain], ['dp[l][r]', dp[l][r]]),
        });
      }
    }
  }

  t.push(17, `すべての区間を計算した。全体 (0, ${n - 1}) の最大コインは ${dp[0][n - 1]}。`, frame(0, n - 1), {
    vars: vars(['答え', dp[0][n - 1]]),
  });
  return t.done(String(dp[0][n - 1]));
}

export const burstBalloons: Lesson = {
  id: 'burst-balloons',
  plate: 197,
  title: 'Burst Balloons',
  pattern: '区間 DP（最後に割るものを全候補試す）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary: '風船を割る順番を、区間の最後に割る 1 個を全候補試す区間 DP に置き換えて最大コインを求める。',
  tags: ['動的計画法', '区間 DP', '分割', '最大化'],
  problem:
    '風船が一列に並び、それぞれに値が付いている。1 個割るとき、その風船の値 × 左隣の値 × 右隣の値のコインを得る（隣が無い側は 1 とみなす）。すべて割ったときの最大コインを求めよ。\n\n入力はカンマ区切りの風船の値。出力は最大コイン。',
  inputSpec: '1 行で風船の値をカンマ区切りで入力する。例: 3,1,5,8',
  outputSpec: '最大コインを返す。例: 167',
  constraints: ['風船は 1〜9 個', '各値は 1〜20'],
  applicability: [
    '割る順番によって結果が変わり、全順列は現実的でない。',
    '「最後に割る 1 個」を決めると、左右の区間が独立に解ける。',
    '区間の外側の値だけが、区間を閉じるときの隣になる。',
  ],
  counterexamples: [
    '左右の区間が互いに影響する問題（隣が区間外の値で決まらない）では、この分割が使えない。',
    '割る順番ではなく選ぶ / 選ばないの 2 択なら、部分和 DP を使う。',
  ],
  insight:
    '「最初に割る風船」を考えると左右が縮むが、「最後に割る風船 k」を考えると、そのとき隣は l と r だけになる。そこで dp[l][r] = 区間 (l, r) の最大コインとし、k を最後に割る場合の dp[l][k] + dp[k][r] + a[l]×a[k]×a[r] を全 k で試す。区間の長さを小さい順に埋めると、参照する部分区間はすでに計算済み。',
  pitfalls: [
    '最後に割る風船の隣を、元の配列の隣だと思ってしまう（区間の外側 l, r が隣）。',
    '区間の長さを大きい順に走査し、部分区間が未計算のまま参照する。',
    '端の番兵 1 を入れ忘れ、端の風船のコイン計算を場合分けする。',
  ],
  complexity: { time: 'O(n³)', space: 'O(n²)', note: 'n は番兵を除いた風船の数。区間 O(n²) × 最後に割る候補 O(n)。' },
  bruteForce: {
    name: '割る順列をすべて試す',
    time: 'O(n! × n)',
    space: 'O(n)',
    description: 'すべての割る順番を列挙し、コインを合計して最大を取る。n が 9 程度でも 36 万通りを超え、区間 DP の O(n³) と差が開く。',
  },
  defaultInput: '3,1,5,8',
  presets: [
    { label: '基本', input: '3,1,5,8' },
    { label: '2 個', input: '1,5' },
    { label: '1 個', input: '2' },
    { label: '3 個', input: '1,2,3' },
  ],
  code: { ts: CODE_TS, python: `def max_coins(nums):
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for l in range(n - length):
            r = l + length
            for k in range(l + 1, r):
                gain = dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]
                if gain > dp[l][r]:
                    dp[l][r] = gain
    return dp[0][n - 1]`, go: `func maxCoins(nums []int) int {
    a := append([]int{1}, nums...)
    a = append(a, 1)
    n := len(a)
    dp := make([][]int, n)
    for i := range dp {
        dp[i] = make([]int, n)
    }
    for length := 2; length < n; length++ {
        for l := 0; l+length < n; l++ {
            r := l + length
            for k := l + 1; k < r; k++ {
                gain := dp[l][k] + dp[k][r] + a[l]*a[k]*a[r]
                if gain > dp[l][r] {
                    dp[l][r] = gain
                }
            }
        }
    }
    return dp[0][n-1]
}` },
  run,
  cases: [
    { label: '基本', input: '3,1,5,8', expect: '167' },
    { label: '2 個', input: '1,5', expect: '10' },
    { label: '1 個', input: '2', expect: '2' },
    { label: '3 個', input: '1,2,3', expect: '12' },
  ],
  related: ['interval-dp', 'coin-change', 'partition-equal-subset'],
};
