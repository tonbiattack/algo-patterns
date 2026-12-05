import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, type GraphSpec, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  start: number;
  n: number;
  edges: { from: number; to: number; w: number }[];
}

function parse(raw: string): Input {
  const [startPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「始点 | 辺の列」の形式です（例: 0 | 0-1:0, 1-2:1）。');
  }
  const start = parseInteger(startPart, { min: 0, max: 7, name: '始点' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number; w: number }[] = [];
  let maxNode = start;
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const m = token.match(/^(\d+)\s*(?:-|–|—)\s*(\d+)\s*:\s*([01])$/);
      if (!m) throw new InputError(`「${token}」を辺として読めません（例: 0-1:0, 1-2:1）。`);
      const a = Number(m[1]);
      const b = Number(m[2]);
      const w = Number(m[3]);
      if (a === b) throw new InputError(`「${token}」は自己ループです。使えません。`);
      if (a > 7 || b > 7) throw new InputError(`頂点番号は 0〜7 にしてください（「${token}」）。`);
      maxNode = Math.max(maxNode, a, b);
      const from = Math.min(a, b);
      const to = Math.max(a, b);
      if (!edges.some((e) => e.from === from && e.to === to && e.w === w)) {
        edges.push({ from, to, w });
      }
    }
  }
  const n = maxNode + 1;
  if (n > 8) throw new InputError('頂点数は 8 以下にしてください。');
  if (edges.length > 12) throw new InputError('辺は 12 本以下にしてください。');
  if (start >= n) throw new InputError(`始点 ${start} は頂点 0〜${n - 1} の範囲外です。`);
  return { start, n, edges };
}

function run(raw: string): Trace {
  const { start, n, edges } = parse(raw);
  const t = new TraceBuilder();
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    adj[e.from].push([e.to, e.w]);
    adj[e.to].push([e.from, e.w]);
  }
  for (let i = 0; i < n; i++) adj[i].sort((x, y) => x[0] - y[0] || x[1] - y[1]);

  const dist = Array(n).fill(-1) as number[];
  const deque: number[] = [start];
  dist[start] = 0;

  const frame = (cur: number | null, exploring: number | null) => {
    const nodes: GraphSpec[] = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (i === cur ? 'active' : dist[i] >= 0 ? 'done' : 'muted') as Tone,
      badge: dist[i] >= 0 ? String(dist[i]) : '?',
    }));
    if (exploring !== null && dist[exploring] < 0) {
      const node = nodes.find((nd) => nd.id === String(exploring));
      if (node) node.tone = 'compare';
    }
    return {
      graph: buildGraph(nodes, edges.map((e) => ({ from: String(e.from), to: String(e.to), label: e.w })), {
        label: '無向グラフ（辺ラベル = 重み）',
        layout: 'circle',
        width: 420,
        height: 280,
      }),
      arrays: [
        arr(dist, {
          label: 'dist（-1 は未到達）',
          pointers: cur === null ? [] : [{ index: cur, label: 'cur', tone: 'active' as const }],
          marks: dist.map((d, i) => ({
            index: i,
            tone: i === cur ? ('active' as const) : d >= 0 ? ('done' as const) : ('muted' as const),
          })),
        }),
      ],
      lists: [queue(deque.map(String), { label: 'デック（先頭が次）', headLabel: '先頭' })],
    };
  };

  t.push(10, `dist を -1 で初期化し、始点 ${start} を距離 0 でデックに入れる。`, frame(null, null), {
    vars: vars(['start', start], ['n', n]),
  });

  while (deque.length > 0) {
    const cur = deque.shift() as number;
    t.push(13, `デック先頭 ${cur} を取り出す（dist[${cur}] = ${dist[cur]}）。`, frame(cur, null), {
      vars: vars(['cur', cur, 'active'], ['dist[cur]', dist[cur]]),
    });
    for (const [next, w] of adj[cur]) {
      const nd = dist[cur] + w;
      t.push(16, `隣接 ${next}（重み ${w}）を確認。候補距離は ${dist[cur]} + ${w} = ${nd}。`, frame(cur, next), {
        vars: vars(['cur', cur], ['next', next, 'compare'], ['候補', nd]),
      });
      if (dist[next] === -1 || nd < dist[next]) {
        dist[next] = nd;
        if (w === 0) {
          deque.unshift(next);
          t.push(19, `距離が改善。dist[${next}] = ${nd}。重み 0 なのでデックの先頭に追加する。`, frame(cur, next), {
            vars: vars(['next', next, 'done'], ['dist[next]', nd, 'done'], ['追加先', '先頭']),
          });
        } else {
          deque.push(next);
          t.push(22, `距離が改善。dist[${next}] = ${nd}。重み 1 なのでデックの末尾に追加する。`, frame(cur, next), {
            vars: vars(['next', next, 'done'], ['dist[next]', nd, 'done'], ['追加先', '末尾']),
          });
        }
      } else {
        t.push(16, `dist[${next}] = ${dist[next]} の方が良い（または同じ）ので更新しない。`, frame(cur, next), {
          vars: vars(['next', next, 'muted'], ['dist[next]', dist[next]]),
        });
      }
    }
  }

  const output = dist.join(', ');
  t.push(28, `デックが空。始点 ${start} からの最短距離が確定した。`, frame(null, null), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

const CODE_TS = `function zeroOneBfs(start: number, n: number, edges: [number, number, number][]): number[] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, w] of edges) {
    adj[a].push([b, w]);
    adj[b].push([a, w]);
  }
  for (let i = 0; i < n; i++) adj[i].sort((x, y) => x[0] - y[0] || x[1] - y[1]);

  const dist = Array(n).fill(-1);
  const deque: number[] = [start];
  dist[start] = 0;

  while (deque.length > 0) {
    const cur = deque.shift()!;
    for (const [next, w] of adj[cur]) {
      const nd = dist[cur] + w;
      if (dist[next] === -1 || nd < dist[next]) {
        dist[next] = nd;
        if (w === 0) {
          deque.unshift(next);
        } else {
          deque.push(next);
        }
      }
    }
  }
  return dist;
}`;

const CODE_PY = `from collections import deque

def zero_one_bfs(start, n, edges):
    adj = [[] for _ in range(n)]
    for a, b, w in edges:
        adj[a].append((b, w))
        adj[b].append((a, w))
    for i in range(n):
        adj[i].sort()

    dist = [-1] * n
    dq = deque([start])
    dist[start] = 0

    while dq:
        cur = dq.popleft()
        for nxt, w in adj[cur]:
            nd = dist[cur] + w
            if dist[nxt] == -1 or nd < dist[nxt]:
                dist[nxt] = nd
                if w == 0:
                    dq.appendleft(nxt)
                else:
                    dq.append(nxt)
    return dist`;

const CODE_GO = `func zeroOneBfs(start int, n int, edges [][3]int) []int {
	adj := make([][][2]int, n)
	for _, e := range edges {
		a, b, w := e[0], e[1], e[2]
		adj[a] = append(adj[a], [2]int{b, w})
		adj[b] = append(adj[b], [2]int{a, w})
	}
	for i := 0; i < n; i++ {
		sort.Slice(adj[i], func(p, q int) bool {
			if adj[i][p][0] != adj[i][q][0] {
				return adj[i][p][0] < adj[i][q][0]
			}
			return adj[i][p][1] < adj[i][q][1]
		})
	}

	dist := make([]int, n)
	for i := range dist {
		dist[i] = -1
	}
	deque := []int{start}
	dist[start] = 0

	for len(deque) > 0 {
		cur := deque[0]
		deque = deque[1:]
		for _, e := range adj[cur] {
			next, w := e[0], e[1]
			nd := dist[cur] + w
			if dist[next] == -1 || nd < dist[next] {
				dist[next] = nd
				if w == 0 {
					deque = append([]int{next}, deque...)
				} else {
					deque = append(deque, next)
				}
			}
		}
	}
	return dist
}`;

export const zeroOneBfs: Lesson = {
  id: 'zero-one-bfs',
  plate: 61,
  title: '0-1 BFS で最短距離',
  pattern: '0-1 BFS — 重み 0/1 の最短経路',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '辺の重みが 0 か 1 だけなら、デックの先頭・末尾に振り分けて Dijkstra のような最短距離を線形時間で求められる。',
  tags: ['グラフ', '最短経路', '0-1 BFS', 'デック'],
  problem:
    '通路ごとに「無料で通れる道（重み 0）」と「コスト 1 の道（重み 1）」が混ざった地図がある。始点から各地点までの最小コストを求めたい。\n\n頂点は 0 から順に並び、無向辺ごとに重み 0 または 1 が与えられる。始点から各頂点への最短距離（到達不能は -1）を並べた列を返せ。',
  inputSpec:
    '「始点 | 辺の列」の形式。辺は 0-1:0 のように「頂点-頂点:重み」で書く（重みは 0 か 1）。例: 0 | 0-1:0, 1-2:1, 0-2:1',
  outputSpec: 'dist[0], dist[1], ... の順にカンマ区切りで返す。未到達は -1。',
  constraints: [
    '0 ≤ 始点, 頂点番号 ≤ 7（頂点数は最大 8）',
    '辺は 0〜12 本、無向、自己ループなし',
    '各辺の重みは 0 または 1',
    '同じ (頂点対, 重み) の重複辺は無視する',
  ],
  applicability: [
    '辺の重みが 0 と 1 の 2 種類だけで、最短距離を求めたい。',
    '重み 0 の辺は距離を増やさないので、通常の BFS のキューでは順序が崩れる。',
    'Dijkstra より軽い線形時間で解きたい。',
  ],
  counterexamples: [
    '重みが 2 以上の値を含む → 0-1 BFS は使えない。Dijkstra 法が必要。',
    '負の重みがある → Bellman-Ford などが必要。',
    '重みがすべて同じ → 通常の BFS で十分。',
  ],
  insight:
    '重み 0 の辺で移動したとき距離は変わらず、重み 1 のときだけ +1 になる。だから「距離が同じ候補」を先頭、「+1 の候補」を末尾に置くデックを使えば、取り出す順が距離の小さい順のまま保たれる。優先度付きキューを使わずに Dijkstra と同じ結果が得られる。',
  pitfalls: [
    '重み 0 で見つけた頂点を末尾に入れると、距離の小さい頂点より後に処理されてしまう。',
    'すでにより短い距離が確定している頂点を無条件に更新すると無駄な再追加が増える。',
    '到達不能頂点を 0 で初期化しない。未到達は -1 で区別する。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V + E)', note: '各頂点・各辺を定数回だけ処理する。デック操作は O(1)。' },
  bruteForce: {
    name: 'Dijkstra 法（優先度付きキュー）',
    time: 'O((V + E) log V)',
    space: 'O(V + E)',
    description: 'Dijkstra でも正しいが、重みが 0/1 に限られるならデックで log を落とせる。',
  },
  defaultInput: '0 | 0-1:0, 1-2:1, 0-2:1',
  presets: [
    { label: '基本（0 と 1 混在）', input: '0 | 0-1:0, 1-2:1, 0-2:1' },
    { label: '到達不能あり', input: '0 | 0-1:1, 2-3:0' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '0 | 0-1:0, 1-2:1, 0-2:1', expect: '0, 0, 1' },
    { label: '0 辺で近道', input: '0 | 0-1:1, 1-2:1, 0-2:0', expect: '0, 1, 0' },
    { label: '到達不能あり', input: '0 | 0-1:1, 2-3:0', expect: '0, 1, -1, -1' },
    { label: '始点だけ', input: '0 | ', expect: '0' },
  ],
  related: ['shortest-path-bfs', 'dijkstra'],
};
