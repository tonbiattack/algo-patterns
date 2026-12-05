import type { Lesson } from '../../engine/lesson';
import { buildGraph, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  n: number;
  edges: { from: number; to: number; w: number }[];
}

function parse(raw: string): Input {
  const [countPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「頂点数 | 辺の列」の形式です（例: 4 | 0-1:3, 1-2:1）。');
  }
  const n = parseInteger(countPart, { min: 2, max: 5, name: '頂点数' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number; w: number }[] = [];
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const m = token.match(/^(\d+)\s*(?:-|–|—|->)\s*(\d+)\s*:\s*(-?\d+)$/);
      if (!m) throw new InputError(`「${token}」を辺として読めません（例: 0-1:3）。`);
      const from = Number(m[1]);
      const to = Number(m[2]);
      const w = Number(m[3]);
      if (from >= n || to >= n) throw new InputError(`頂点番号は 0〜${n - 1} にしてください（「${token}」）。`);
      if (from === to) throw new InputError(`「${token}」は自己ループです。使えません。`);
      if (w < 0 || w > 20) throw new InputError(`重みは 0〜20 にしてください（無向グラフでは負の重みは負閉路になり得るため扱いません。）（「${token}」）。`);
      if (!edges.some((e) => e.from === from && e.to === to && e.w === w)) {
        edges.push({ from, to, w });
      }
    }
  }
  if (edges.length > 12) throw new InputError('辺は 12 本以下にしてください。');
  return { n, edges };
}

function fmt(v: number): string {
  return v >= 999999 ? '∞' : String(v);
}

function run(raw: string): Trace {
  const { n, edges } = parse(raw);
  const t = new TraceBuilder();
  const INF = 999999;
  const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(INF));
  for (let i = 0; i < n; i++) dist[i][i] = 0;
  for (const e of edges) {
    if (e.w < dist[e.from][e.to]) dist[e.from][e.to] = e.w;
    if (e.w < dist[e.to][e.from]) dist[e.to][e.from] = e.w; // 無向として扱う
  }

  const labels = Array.from({ length: n }, (_, i) => String(i));

  const frame = (k: number | null, i: number | null, j: number | null, tone: 'active' | 'compare' | 'done') => {
    const marks: { row: number; col: number; tone: Tone }[] = [];
    if (i !== null && j !== null) marks.push({ row: i, col: j, tone });
    if (k !== null && i !== null && i !== j) marks.push({ row: i, col: k, tone: 'compare' });
    if (k !== null && j !== null && i !== j) marks.push({ row: k, col: j, tone: 'compare' });
    const nodes = Array.from({ length: n }, (_, idx) => ({
      id: String(idx),
      label: String(idx),
      tone: (idx === k ? 'active' : idx === i || idx === j ? 'compare' : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodes, edges.map((e) => ({ from: String(e.from), to: String(e.to), label: e.w })), {
        label: '無向グラフ',
        layout: 'circle',
        width: 360,
        height: 240,
      }),
      table: table(dist.map((row) => row.map(fmt)), {
        label: 'dist（i→j の最短距離）',
        rowLabels: labels,
        colLabels: labels,
        marks,
        cellWidth: 52,
      }),
      caption: k === null ? '初期状態' : `中継点 k = ${k}`,
    };
  };

  t.push(4, 'dist[i][i]=0、辺があればその重み、なければ ∞ で初期化する。', frame(null, null, null, 'done'), {
    vars: vars(['n', n]),
  });

  for (let k = 0; k < n; k++) {
    t.push(8, `中継点 k = ${k} を許可する（${k} を経由してよい）。`, frame(k, null, null, 'active'), {
      vars: vars(['k', k, 'active']),
    });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] >= INF || dist[k][j] >= INF) continue;
        const nd = dist[i][k] + dist[k][j];
        if (nd < dist[i][j]) {
          const old = dist[i][j];
          dist[i][j] = nd;
          t.push(12, `dist[${i}][${j}] を ${fmt(old)} から ${nd} に更新（${i}→${k}→${j}）。`, frame(k, i, j, 'active'), {
            vars: vars(['i', i], ['j', j], ['k', k, 'compare'], ['新距離', nd, 'done']),
          });
        }
      }
    }
  }

  // output as semicolon-separated rows
  const output = dist.map((row) => row.map(fmt).join(',')).join(' | ');
  t.push(18, 'すべての中継点を試し終えた。全点対の最短距離が確定。', frame(null, null, null, 'done'), {
    vars: vars(['答え', 'dist 行列', 'done']),
  });
  return t.done(output);
}

const CODE_TS = `function floydWarshall(n: number, edges: [number, number, number][]): (number | null)[][] {
  const INF = 1e9;
  const dist = Array.from({ length: n }, () => Array(n).fill(INF));
  for (let i = 0; i < n; i++) dist[i][i] = 0;
  for (const [a, b, w] of edges) {
    if (w < dist[a][b]) dist[a][b] = w;
    if (w < dist[b][a]) dist[b][a] = w; // 無向
  }

  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] >= INF || dist[k][j] >= INF) continue;
        const nd = dist[i][k] + dist[k][j];
        if (nd < dist[i][j]) dist[i][j] = nd;
      }
    }
  }

  return dist.map((row) => row.map((v) => (v >= INF ? null : v)));
}`;

const CODE_PY = `def floyd_warshall(n, edges):
    INF = 10**9
    dist = [[INF] * n for _ in range(n)]
    for i in range(n):
        dist[i][i] = 0
    for a, b, w in edges:
        if w < dist[a][b]:
            dist[a][b] = w
        if w < dist[b][a]:
            dist[b][a] = w  # 無向

    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] >= INF or dist[k][j] >= INF:
                    continue
                nd = dist[i][k] + dist[k][j]
                if nd < dist[i][j]:
                    dist[i][j] = nd

    return [[None if v >= INF else v for v in row] for row in dist]`;

const CODE_GO = `func floydWarshall(n int, edges [][3]int) [][]interface{} {
	INF := 1000000000
	dist := make([][]int, n)
	for i := 0; i < n; i++ {
		dist[i] = make([]int, n)
		for j := 0; j < n; j++ {
			dist[i][j] = INF
		}
		dist[i][i] = 0
	}
	for _, e := range edges {
		a, b, w := e[0], e[1], e[2]
		if w < dist[a][b] {
			dist[a][b] = w
		}
		if w < dist[b][a] {
			dist[b][a] = w
		}
	}

	for k := 0; k < n; k++ {
		for i := 0; i < n; i++ {
			for j := 0; j < n; j++ {
				if dist[i][k] >= INF || dist[k][j] >= INF {
					continue
				}
				nd := dist[i][k] + dist[k][j]
				if nd < dist[i][j] {
					dist[i][j] = nd
				}
			}
		}
	}

	out := make([][]interface{}, n)
	for i := 0; i < n; i++ {
		out[i] = make([]interface{}, n)
		for j := 0; j < n; j++ {
			if dist[i][j] >= INF {
				out[i][j] = nil
			} else {
				out[i][j] = dist[i][j]
			}
		}
	}
	return out
}`;

export const floydWarshall: Lesson = {
  id: 'floyd-warshall',
  plate: 63,
  title: 'Floyd-Warshall 法',
  pattern: 'Floyd-Warshall — 全点対最短経路',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '中継点 k を 0 から順に許可しながら、i→k→j の迂回が短ければ距離表を更新して全点対の最短距離を求める。',
  tags: ['グラフ', '最短経路', '全点対', 'DP'],
  problem:
    '全地点どうしの最短移動コストを一覧にしたい。\n\n頂点 0〜n-1 の無向グラフが重み付き辺で与えられる。すべての頂点ペア (i, j) について最短距離を求め、距離行列を返せ。到達不能は ∞ とする。負閉路はないものとする。',
  inputSpec:
    '「頂点数 | 辺の列」の形式。辺は 0-1:3 のように「頂点-頂点:重み」で書く（重みは -20〜20）。例: 4 | 0-1:3, 1-2:1, 2-3:2, 0-3:10',
  outputSpec: '各行をカンマ区切り、行同士を " | " でつないだ dist 行列（dist[i][j]）。未到達は ∞。',
  constraints: [
    '2 ≤ n ≤ 5',
    '辺は 0〜12 本、無向、自己ループなし',
    '重みは -20〜20 の整数',
    '負閉路は存在しない',
  ],
  applicability: [
    '全頂点対の最短距離が必要。',
    '頂点数が小さく、O(V^3) が許容できる。',
    '辺に負の重みがあってもよい（負閉路がなければ）。',
  ],
  counterexamples: [
    '始点が 1 つだけなら、Dijkstra や Bellman-Ford の方が軽い。',
    '頂点数が大きい（数百〜）と O(V^3) は重い。',
    '負閉路があると最短距離が定義できず、このままでは壊れる（対角が負になるかで検出可能）。',
  ],
  insight:
    '「中継点として使ってよい頂点を 0..k までに制限したときの最短距離」を dp[k][i][j] と考えると、k を使うか使わないかで dp[k][i][j] = min(dp[k-1][i][j], dp[k-1][i][k] + dp[k-1][k][j]) になる。更新は同じ表をその場で書き換えても正しいので、2次元表だけで済む。',
  pitfalls: [
    '中継点 k のループを一番外に置く。内側にすると「k を許可した結果」が伝播しない。',
    'INF + INF のオーバーフロー/誤更新を避けるため、∞ を経由する候補はスキップする。',
    '無向辺は両方向に入れる。片方向だけだと対称でない誤った行列になる。',
  ],
  complexity: { time: 'O(V^3)', space: 'O(V^2)', note: '3 重ループで全点対を更新する。' },
  bruteForce: {
    name: '各頂点を始点に Dijkstra/BFS を繰り返す',
    time: 'O(V * (V+E) log V) など',
    space: 'O(V + E)',
    description: '負辺が無ければ頂点ごと Dijkstra で速い場合もあるが、実装が重く負辺にも弱い。小さなグラフでは Floyd-Warshall が簡潔で確実。',
  },
  defaultInput: '4 | 0-1:3, 1-2:1, 2-3:2, 0-3:10',
  presets: [
    { label: '基本（迂回が得）', input: '4 | 0-1:3, 1-2:1, 2-3:2, 0-3:10' },
    { label: '非連結あり', input: '3 | 0-1:4' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '迂回が得', input: '4 | 0-1:3, 1-2:1, 2-3:2, 0-3:10', expect: '0,3,4,6 | 3,0,1,3 | 4,1,0,2 | 6,3,2,0' },
    { label: '非連結あり', input: '3 | 0-1:4', expect: '0,4,∞ | 4,0,∞ | ∞,∞,0' },
    { label: '負辺（閉路なし）', input: '3 | 0-1:2, 1-2:3, 0-2:4', expect: '0,2,4 | 2,0,3 | 4,3,0' },
  ],
  related: ['bellman-ford', 'dijkstra'],
};
