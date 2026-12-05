import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberMatrix } from '../../engine/parse';

const CODE_TS = `function tsp(dist: number[][]): number {
  const n = dist.length;
  const size = 1 << n;
  const dp: number[][] = Array.from({ length: size }, () => Array(n).fill(Infinity));
  dp[1][0] = 0;
  for (let mask = 1; mask < size; mask++) {
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) === 0 || dp[mask][i] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if ((mask & (1 << j)) !== 0) continue;
        const next = mask | (1 << j);
        const cost = dp[mask][i] + dist[i][j];
        if (cost < dp[next][j]) dp[next][j] = cost;
      }
    }
  }
  let ans = Infinity;
  const full = size - 1;
  for (let i = 1; i < n; i++) ans = Math.min(ans, dp[full][i] + dist[i][0]);
  return n === 1 ? 0 : ans;
}

tsp([[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]);`;

const CODE_PYTHON = `def tsp(dist):
    n = len(dist)
    size = 1 << n
    dp = [[float('inf')] * n for _ in range(size)]
    dp[1][0] = 0
    for mask in range(1, size):
        for i in range(n):
            if (mask & (1 << i)) == 0 or dp[mask][i] == float('inf'):
                continue
            for j in range(n):
                if (mask & (1 << j)) != 0:
                    continue
                nxt = mask | (1 << j)
                cost = dp[mask][i] + dist[i][j]
                if cost < dp[nxt][j]:
                    dp[nxt][j] = cost
    ans = float('inf')
    full = size - 1
    for i in range(1, n):
        ans = min(ans, dp[full][i] + dist[i][0])
    return 0 if n == 1 else ans


tsp([[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]])`;

const CODE_GO = `func tsp(dist [][]int) int {
  n := len(dist)
  size := 1 << n
  inf := int(^uint(0) >> 2)
  dp := make([][]int, size)
  for m := 0; m < size; m++ {
    dp[m] = make([]int, n)
    for i := 0; i < n; i++ {
      dp[m][i] = inf
    }
  }
  dp[1][0] = 0
  for mask := 1; mask < size; mask++ {
    for i := 0; i < n; i++ {
      if mask&(1<<i) == 0 || dp[mask][i] == inf {
        continue
      }
      for j := 0; j < n; j++ {
        if mask&(1<<j) != 0 {
          continue
        }
        next := mask | (1 << j)
        cost := dp[mask][i] + dist[i][j]
        if cost < dp[next][j] {
          dp[next][j] = cost
        }
      }
    }
  }
  ans := inf
  full := size - 1
  for i := 1; i < n; i++ {
    v := dp[full][i] + dist[i][0]
    if v < ans {
      ans = v
    }
  }
  if n == 1 {
    return 0
  }
  return ans
}

// 使用例: tsp([][]int{{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}}) は 80 を返す`;

function parse(raw: string): number[][] {
  const dist = parseNumberMatrix(raw, { name: '距離行列', minRows: 2, minCols: 2 });
  const n = dist.length;
  if (n !== dist[0].length) throw new InputError('距離行列は正方行列にしてください。');
  if (n > 5) throw new InputError('図で追えるように、都市数は 5 以下にしてください。');
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (dist[i][j] < 0 || dist[i][j] > 99) throw new InputError('距離は 0〜99 の整数にしてください。');
      if (i === j && dist[i][j] !== 0) throw new InputError('対角成分（同じ都市への距離）は 0 にしてください。');
    }
  }
  return dist;
}

function fmt(v: number): string {
  return v >= 1_000_000_000 ? '∞' : String(v);
}

export const bitmaskDpTsp: Lesson = {
  id: 'bitmask-dp-tsp',
  plate: 83,
  title: '巡回セールスマン（ビットDP）',
  pattern: 'DP（ビットマスク）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary: '訪問済み集合をビットで持ち、全都市を一度ずつ回って戻る最短距離を求める。',
  tags: ['ビット DP', 'TSP', '状態圧縮'],
  problem:
    '都市 0 から出発し、全都市をちょうど 1 回ずつ訪れて都市 0 に戻る経路のうち、移動距離の合計が最小のものを求めよ。都市間の距離は行列 dist で与えられる。',
  inputSpec: '距離行列（2〜5 都市の正方行列、各要素 0〜99、対角は 0）行は改行/; 区切り',
  outputSpec: '最短の周回距離（整数）',
  constraints: ['都市数は 2〜5', '各距離は 0〜99', '出発と帰着は都市 0'],
  applicability: [
    '訪問済み集合をビットマスクで表せる規模（n が小さい）',
    '「今いる都市」と「訪問集合」で次の状態が決まる',
  ],
  counterexamples: [
    '都市数が大きいと状態数 2^n*n が爆発し、この方法は使えない',
    '同じ都市を複数回訪れてよい場合は状態定義が変わる',
  ],
  insight:
    'dp[mask][i] を「mask の都市を訪問済みで今 i にいる最短距離」とする。未訪問 j へ伸ばす遷移だけを考えれば、部分集合を 1 回ずつ埋めて最短周回が求まる。',
  pitfalls: [
    'mask に i が含まれていない状態は遷移元にできない',
    '最後に都市 0 へ戻る距離を足し忘れると片道の最短路になる',
  ],
  complexity: { time: 'O(2^n * n^2)', space: 'O(2^n * n)', note: 'n は都市数。n<=20 程度が目安。' },
  bruteForce: {
    name: '全順列を試す',
    time: 'O(n!)',
    space: 'O(n)',
    description: '訪問順の順列をすべて試して距離を合計する。n が増えると急激に遅くなる。',
  },
  defaultInput: '0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0',
  presets: [
    { label: '4 都市', input: '0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0' },
    { label: '3 都市', input: '0 1 2\n1 0 3\n2 3 0' },
    { label: '2 都市', input: '0 5\n5 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const dist = parse(raw);
    const n = dist.length;
    const size = 1 << n;
    const INF = 1_000_000_000;
    const dp: number[][] = Array.from({ length: size }, () => Array(n).fill(INF));
    dp[1][0] = 0;
    const t = new TraceBuilder();

    const maskLabel = (mask: number) => mask.toString(2).padStart(n, '0');

    const frame = (mask: number, cur: number, nextCity: number, caption: string) => {
      const rowLabels = Array.from({ length: Math.min(size, 16) }, (_, m) => `m=${maskLabel(m)}`);
      const rows = dp.slice(0, Math.min(size, 16)).map((row) => row.map((v) => (v >= INF ? '-' : v)));
      const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
      if (mask < 16 && cur >= 0) marks.push({ row: mask, col: cur, tone: 'active' });
      if (nextCity >= 0) {
        const nm = mask | (1 << nextCity);
        if (nm < 16) marks.push({ row: nm, col: nextCity, tone: 'compare' });
      }
      return {
        arrays: [arr(Array.from({ length: n }, (_, i) => i), { label: '都市' })],
        table: table(rows, {
          label: 'dp[mask][i]（maskは下位ビット=都市0）',
          rowLabels,
          colLabels: Array.from({ length: n }, (_, i) => `i=${i}`),
          marks,
        }),
        caption,
      };
    };

    t.push(4, '都市 0 だけ訪問済み（mask=000...1）、dp[1][0]=0 で開始する。', frame(1, 0, -1, '初期状態'), {
      vars: vars(['n', n], ['start', 0]),
    });

    for (let mask = 1; mask < size; mask++) {
      for (let i = 0; i < n; i++) {
        if ((mask & (1 << i)) === 0 || dp[mask][i] >= INF) continue;
        for (let j = 0; j < n; j++) {
          if ((mask & (1 << j)) !== 0) continue;
          const next = mask | (1 << j);
          const cost = dp[mask][i] + dist[i][j];
          t.push(10, `mask=${maskLabel(mask)} で都市 ${i} から未訪問 ${j} へ。cost=${fmt(dp[mask][i])}+${dist[i][j]}=${cost}。`, frame(mask, i, j, `遷移 ${i} → ${j}`), {
            vars: vars(['mask', maskLabel(mask)], ['i', i], ['j', j], ['cost', cost]),
          });
          if (cost < dp[next][j]) {
            dp[next][j] = cost;
            t.push(12, `dp[${maskLabel(next)}][${j}] を ${cost} に更新する。`, frame(mask, i, j, `更新: dp[${maskLabel(next)}][${j}]=${cost}`), {
              vars: vars(['nextMask', maskLabel(next)], ['j', j], ['dp', cost, 'done']),
            });
          }
        }
      }
    }

    let ans = INF;
    const full = size - 1;
    for (let i = 1; i < n; i++) {
      const cand = dp[full][i] + dist[i][0];
      t.push(18, `全訪問後に都市 ${i} から 0 へ戻る: ${fmt(dp[full][i])}+${dist[i][0]}=${fmt(cand)}。`, frame(full, i, -1, `帰路を加える（i=${i}）`), {
        vars: vars(['i', i], ['cand', fmt(cand), 'compare']),
      });
      if (cand < ans) ans = cand;
    }
    if (n === 1) ans = 0;
    t.push(20, `最短周回距離は ${ans}。`, frame(full, 0, -1, '完了'), {
      vars: vars(['答え', ans, 'done']),
    });
    return t.done(String(ans));
  },
  cases: [
    { label: '2 都市', input: '0 5\n5 0', expect: '10' },
    { label: '3 都市', input: '0 1 2\n1 0 3\n2 3 0', expect: '6' },
    { label: '4 都市', input: '0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0', expect: '80' },
  ],
  related: ['bitmask-subsets', 'dijkstra'],
};
