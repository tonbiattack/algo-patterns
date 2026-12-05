import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function matrixChain(dims: number[]): number {
  const n = dims.length - 1;
  const dp = Array.from({ length: n }, () => Array(n).fill(0));
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      let best = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < best) best = cost;
      }
      dp[i][j] = best;
    }
  }
  return n <= 1 ? 0 : dp[0][n - 1];
}

matrixChain([10, 20, 30, 40]);`;

const CODE_PYTHON = `def matrix_chain(dims):
    n = len(dims) - 1
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(0, n - length + 1):
            j = i + length - 1
            best = float('inf')
            for k in range(i, j):
                cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1]
                if cost < best:
                    best = cost
            dp[i][j] = best
    return 0 if n <= 1 else dp[0][n - 1]


matrix_chain([10, 20, 30, 40])`;

const CODE_GO = `func matrixChain(dims []int) int {
  n := len(dims) - 1
  dp := make([][]int, n)
  for i := 0; i < n; i++ {
    dp[i] = make([]int, n)
  }
  for length := 2; length <= n; length++ {
    for i := 0; i+length-1 < n; i++ {
      j := i + length - 1
      best := int(^uint(0) >> 1)
      for k := i; k < j; k++ {
        cost := dp[i][k] + dp[k+1][j] + dims[i]*dims[k+1]*dims[j+1]
        if cost < best {
          best = cost
        }
      }
      dp[i][j] = best
    }
  }
  if n <= 1 {
    return 0
  }
  return dp[0][n-1]
}

// 使用例: matrixChain([]int{10, 20, 30, 40}) は 18000 を返す`;

function parse(raw: string): number[] {
  const dims = parseNumberList(raw, { min: 2, max: 7, name: '次元列' });
  if (dims.some((v) => v <= 0 || v > 100)) {
    throw new InputError('各次元は 1〜100 の整数にしてください。');
  }
  return dims;
}

function fmt(v: number): string {
  return v === Number.POSITIVE_INFINITY ? '∞' : String(v);
}

export const intervalDp: Lesson = {
  id: 'interval-dp',
  plate: 81,
  title: '区間 DP（行列連鎖）',
  pattern: 'DP（区間）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary: '行列の掛け算順を区間ごとに分割し、最小のスカラー乗算回数を求める。',
  tags: ['動的計画法', '区間 DP', '行列連鎖'],
  problem:
    '大きさの並び dims が与えられる。行列 i の大きさは dims[i] × dims[i+1] で、隣り合う行列から順に掛けて 1 つにまとめる。掛け算の順序は結果を変えないが計算回数は変わる。スカラー乗算の総回数を最小にする値を求めよ。',
  inputSpec: '行列サイズの列 dims（2〜7 個、各値 1〜100）。n 個の行列なら要素は n+1 個。',
  outputSpec: '最小のスカラー乗算回数（整数）',
  constraints: ['行列は 1〜6 個（dims は 2〜7 要素）', '各次元は 1〜100', '行列の並び順は入れ替えない'],
  applicability: [
    '列を区間 [i, j] に切り、分割点 k で左右に分けられる',
    '左右の答えが決まると全体コストが計算できる',
    '区間の長さを短い順に埋められる',
  ],
  counterexamples: [
    '行列の並び替えが許される問題は別の定式化になる',
    '要素数が多いと O(n^3) でも重く、可視化には小さい入力に限る',
  ],
  insight:
    '区間 [i, j] をどこで最後に分けるかを全て試す。左 dp[i][k]、右 dp[k+1][j]、最後の掛け算 dims[i]*dims[k+1]*dims[j+1] の和が最小になる k を選べばよい。',
  pitfalls: [
    '長さ 1 の区間（行列 1 個）は掛け算が不要で 0',
    'ループは区間長を 2 から伸ばす順に回す（短い区間が先に埋まっている必要がある）',
  ],
  complexity: { time: 'O(n^3)', space: 'O(n^2)', note: 'n は行列の個数。3 重ループで全区間・全分割点を調べる。' },
  bruteForce: {
    name: '括弧の付け方を全列挙',
    time: 'O(4^n / n^(3/2))',
    space: 'O(n)',
    description: '括弧付け（カタラン数通り）をすべて試す。n が少し増えるだけで爆発する。',
  },
  defaultInput: '10, 20, 30, 40',
  presets: [
    { label: '基本', input: '10, 20, 30, 40' },
    { label: '1 個', input: '5, 10' },
    { label: '4 行列', input: '10, 30, 5, 60, 20' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const dims = parse(raw);
    const n = dims.length - 1;
    const dp: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
    const t = new TraceBuilder();

    const frame = (i: number, j: number, k: number, _best: number, phase: string) => {
      const rowLabels = Array.from({ length: n }, (_, x) => `i=${x}`);
      const colLabels = Array.from({ length: n }, (_, x) => `j=${x}`);
      const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (r === c) marks.push({ row: r, col: c, tone: 'done' });
          else if (c > r && dp[r][c] !== 0) marks.push({ row: r, col: c, tone: 'done' });
        }
      }
      if (i >= 0 && j >= 0) marks.push({ row: i, col: j, tone: 'active' });
      if (i >= 0 && j >= 0 && k >= i && k < j) {
        marks.push({ row: i, col: k, tone: 'compare' });
        marks.push({ row: k + 1, col: j, tone: 'compare' });
      }
      return {
        arrays: [arr(dims, { label: 'dims（行列サイズ）' })],
        table: table(
          dp.map((row) => row.map((v) => (v === 0 ? 0 : v))),
          { label: 'dp[i][j] = 区間 i..j の最小コスト', rowLabels, colLabels, marks },
        ),
        caption: phase,
      };
    };

    t.push(2, `行列は ${n} 個。dp[i][i] = 0（1 個だけなら掛け算不要）で初期化する。`, frame(-1, -1, -1, 0, '初期状態'), {
      vars: vars(['n', n]),
    });

    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        let best = Number.POSITIVE_INFINITY;
        t.push(6, `区間 [${i}, ${j}]（長さ ${len}）の最小コストを探す。`, frame(i, j, -1, best, `区間 [${i}, ${j}] を調べる`), {
          vars: vars(['i', i], ['j', j], ['len', len]),
        });
        for (let k = i; k < j; k++) {
          const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
          if (cost < best) best = cost;
          t.push(9, `k=${k} で分割: ${dp[i][k]} + ${dp[k + 1][j]} + ${dims[i]}×${dims[k + 1]}×${dims[j + 1]} = ${cost}。`, frame(i, j, k, best, `分割点 k=${k} を試す`), {
            vars: vars(['k', k], ['cost', cost], ['best', fmt(best), 'active']),
            detail: `左 [${i},${k}] と右 [${k + 1},${j}] を掛け合わせる最後のコストを足す。`,
          });
          t.push(10, `best を ${fmt(best)} に更新する（今の最小値）。`, frame(i, j, k, best, `k=${k} の結果を反映`), {
            vars: vars(['best', fmt(best), 'compare']),
          });
        }
        dp[i][j] = best === Number.POSITIVE_INFINITY ? 0 : best;
        t.push(12, `dp[${i}][${j}] = ${dp[i][j]} が確定する。`, frame(i, j, -1, dp[i][j], `区間 [${i}, ${j}] が確定`), {
          vars: vars(['dp[i][j]', dp[i][j], 'done']),
        });
      }
    }

    const ans = n <= 1 ? 0 : dp[0][n - 1];
    t.push(15, `答えは ${ans}（全区間を 1 つにまとめる最小コスト）。`, frame(0, Math.max(0, n - 1), -1, ans, '完了'), {
      vars: vars(['答え', ans, 'done']),
    });
    return t.done(String(ans));
  },
  cases: [
    { label: '1 行列', input: '5, 10', expect: '0' },
    { label: '2 行列', input: '10, 20, 30', expect: '6000' },
    { label: '基本', input: '10, 20, 30, 40', expect: '18000' },
    { label: '4 行列', input: '10, 30, 5, 60, 20', expect: '8500' },
  ],
  related: ['knapsack', 'edit-distance'],
};
