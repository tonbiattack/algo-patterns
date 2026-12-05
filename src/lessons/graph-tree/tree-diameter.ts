import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface TreeInput {
  n: number;
  edges: { from: number; to: number }[];
}

function parse(raw: string): TreeInput {
  const [countPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「頂点数 | 辺の列」の形式です（例: 5 | 0-1, 1-2, 2-3, 2-4）。');
  }
  const n = parseInteger(countPart, { min: 1, max: 10, name: '頂点数' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number }[] = [];
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const match = token.match(/^(\d+)\s*(?:-|–|—)\s*(\d+)$/);
      if (!match) throw new InputError(`「${token}」を辺として読めません（例: 0-1, 1-2）。`);
      const from = Number(match[1]);
      const to = Number(match[2]);
      if (from >= n || to >= n) {
        throw new InputError(`辺 ${from}-${to} の頂点番号は 0 から ${n - 1} の範囲にしてください。`);
      }
      if (from === to) throw new InputError(`「${token}」は自己ループです。使えません。`);
      const a = Math.min(from, to);
      const b = Math.max(from, to);
      if (!edges.some((e) => e.from === a && e.to === b)) {
        edges.push({ from: a, to: b });
      }
    }
  }
  if (n > 1 && edges.length !== n - 1) {
    throw new InputError(`木には頂点数-1 本の辺が必要です（頂点 ${n} 個なら辺は ${n - 1} 本）。`);
  }
  // connectivity check
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  }
  const seen = Array(n).fill(false);
  const stack = [0];
  seen[0] = true;
  while (stack.length > 0) {
    const v = stack.pop() as number;
    for (const u of adj[v]) {
      if (!seen[u]) {
        seen[u] = true;
        stack.push(u);
      }
    }
  }
  if (seen.some((v) => !v)) {
    throw new InputError('グラフが連結ではありません。木はすべての頂点がつながっている必要があります。');
  }
  return { n, edges };
}

function run(raw: string): Trace {
  const { n, edges } = parse(raw);
  const t = new TraceBuilder();
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  }
  for (let i = 0; i < n; i++) adj[i].sort((a, b) => a - b);

  const dist1 = Array(n).fill(-1) as number[];
  const dist2 = Array(n).fill(-1) as number[];

  const frame = (phase: string, dist: number[], current: number | null, q: number[], highlight: number[]) => {
    const nodes = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (i === current ? 'active' : highlight.includes(i) ? 'compare' : dist[i] >= 0 ? 'done' : 'muted') as Tone,
      badge: dist[i] >= 0 ? String(dist[i]) : '?',
    }));
    return {
      graph: buildGraph(nodes, edges.map((e) => ({ from: String(e.from), to: String(e.to) })), {
        label: phase,
        layout: 'circle',
        width: 420,
        height: 280,
      }),
      arrays: [
        arr(dist, {
          label: 'dist（-1 は未訪問）',
          pointers: current === null ? [] : [{ index: current, label: 'cur', tone: 'active' as const }],
          marks: dist.map((d, i) => ({
            index: i,
            tone: i === current ? ('active' as const) : highlight.includes(i) ? ('compare' as const) : d >= 0 ? ('done' as const) : ('muted' as const),
          })),
        }),
      ],
      lists: [queue(q.map(String), { label: 'キュー', headLabel: '先頭' })],
    };
  };

  t.push(2, '隣接リストを作る。木は無向で連結なので辺は n-1 本。', frame('木', dist1, null, [], []), {
    vars: vars(['n', n], ['辺数', edges.length]),
  });

  // BFS 1 from node 0
  const start1 = 0;
  const q1: number[] = [start1];
  dist1[start1] = 0;
  t.push(4, `頂点 ${start1} から 1 回目の BFS を始める。dist[${start1}] = 0。`, frame('1 回目 BFS（最遠点 A を探す）', dist1, start1, q1, []), {
    vars: vars(['start', start1]),
  });

  while (q1.length > 0) {
    const cur = q1.shift() as number;
    t.push(8, `キューから ${cur} を取り出す。dist[${cur}] = ${dist1[cur]}。`, frame('1 回目 BFS（最遠点 A を探す）', dist1, cur, q1, []), {
      vars: vars(['cur', cur, 'active'], ['dist[cur]', dist1[cur]]),
    });
    for (const next of adj[cur]) {
      if (dist1[next] === -1) {
        dist1[next] = dist1[cur] + 1;
        q1.push(next);
        t.push(11, `${next} は未訪問。dist[${next}] = ${dist1[cur]} + 1 = ${dist1[next]} にしてキューへ追加。`, frame('1 回目 BFS（最遠点 A を探す）', dist1, cur, q1, [next]), {
          vars: vars(['cur', cur], ['next', next, 'done'], ['dist[next]', dist1[next], 'done']),
        });
      }
    }
  }

  let a = 0;
  for (let i = 0; i < n; i++) {
    if (dist1[i] > dist1[a]) a = i;
  }
  t.push(16, `1 回目 BFS が終わった。最遠点 A は ${a}（距離 ${dist1[a]}）。`, frame('1 回目 BFS（最遠点 A を探す）', dist1, a, [], [a]), {
    vars: vars(['A', a, 'done'], ['dist[A]', dist1[a], 'done']),
  });

  // BFS 2 from A
  const q2: number[] = [a];
  dist2[a] = 0;
  t.push(18, `頂点 A = ${a} から 2 回目の BFS を始める。dist[${a}] = 0。`, frame('2 回目 BFS（A からの最遠距離）', dist2, a, q2, [a]), {
    vars: vars(['A', a, 'active']),
  });

  while (q2.length > 0) {
    const cur = q2.shift() as number;
    t.push(22, `キューから ${cur} を取り出す。dist[${cur}] = ${dist2[cur]}。`, frame('2 回目 BFS（A からの最遠距離）', dist2, cur, q2, []), {
      vars: vars(['cur', cur, 'active'], ['dist[cur]', dist2[cur]]),
    });
    for (const next of adj[cur]) {
      if (dist2[next] === -1) {
        dist2[next] = dist2[cur] + 1;
        q2.push(next);
        t.push(25, `${next} は未訪問。dist[${next}] = ${dist2[cur]} + 1 = ${dist2[next]} にしてキューへ追加。`, frame('2 回目 BFS（A からの最遠距離）', dist2, cur, q2, [next]), {
          vars: vars(['cur', cur], ['next', next, 'done'], ['dist[next]', dist2[next], 'done']),
        });
      }
    }
  }

  let b = a;
  for (let i = 0; i < n; i++) {
    if (dist2[i] > dist2[b]) b = i;
  }
  const diameter = dist2[b];
  t.push(30, `2 回目 BFS が終わった。最遠点 B は ${b}。直径（辺の本数）は ${diameter}。`, frame('2 回目 BFS（A からの最遠距離）', dist2, b, [], [a, b]), {
    vars: vars(['A', a], ['B', b, 'done'], ['直径', diameter, 'done']),
  });

  t.push(31, `答えは ${diameter}。木の直径は A-B 間の最短経路の辺数。`, frame('完了', dist2, null, [], [a, b]), {
    vars: vars(['答え', diameter, 'done']),
  });

  return t.done(String(diameter));
}

const CODE_TS = `function treeDiameter(n: number, edges: [number, number][]): number {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  function bfs(start: number): { dist: number[]; farthest: number } {
    const dist = Array(n).fill(-1);
    const q: number[] = [start];
    dist[start] = 0;
    for (let head = 0; head < q.length; head++) {
      const cur = q[head];
      for (const next of adj[cur]) {
        if (dist[next] === -1) {
          dist[next] = dist[cur] + 1;
          q.push(next);
        }
      }
    }
    let farthest = start;
    for (let i = 0; i < n; i++) {
      if (dist[i] > dist[farthest]) farthest = i;
    }
    return { dist, farthest };
  }

  const first = bfs(0);
  const second = bfs(first.farthest);
  return second.dist[second.farthest];
}`;

const CODE_PY = `from collections import deque

def tree_diameter(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)

    def bfs(start):
        dist = [-1] * n
        q = deque([start])
        dist[start] = 0
        while q:
            cur = q.popleft()
            for nxt in adj[cur]:
                if dist[nxt] == -1:
                    dist[nxt] = dist[cur] + 1
                    q.append(nxt)
        farthest = start
        for i in range(n):
            if dist[i] > dist[farthest]:
                farthest = i
        return dist, farthest

    _, a = bfs(0)
    dist2, b = bfs(a)
    return dist2[b]`;

const CODE_GO = `func treeDiameter(n int, edges [][2]int) int {
	adj := make([][]int, n)
	for _, e := range edges {
		u, v := e[0], e[1]
		adj[u] = append(adj[u], v)
		adj[v] = append(adj[v], u)
	}

	bfs := func(start int) ([]int, int) {
		dist := make([]int, n)
		for i := range dist {
			dist[i] = -1
		}
		q := []int{start}
		dist[start] = 0
		for head := 0; head < len(q); head++ {
			cur := q[head]
			for _, next := range adj[cur] {
				if dist[next] == -1 {
					dist[next] = dist[cur] + 1
					q = append(q, next)
				}
			}
		}
		farthest := start
		for i := 0; i < n; i++ {
			if dist[i] > dist[farthest] {
				farthest = i
			}
		}
		return dist, farthest
	}

	_, a := bfs(0)
	dist2, b := bfs(a)
	return dist2[b]
}`;

export const treeDiameter: Lesson = {
  id: 'tree-diameter',
  plate: 71,
  title: '木の直径を求める',
  pattern: '木の直径 — 2 回 BFS',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '任意の頂点から最遠点 A を取り、A から再び BFS して得る最遠距離が木の直径になる。',
  tags: ['木', 'BFS', '直径', 'グラフ'],
  problem:
    '道路網が木（閉路のない連結グラフ）になっている。もっとも離れた 2 地点の間を移動するとき、通る道路の本数はいくつになるか。\n\n頂点数 n と無向辺の列が与えられる。頂点は 0 から n-1 の整数で表す。木の直径（最長経路の辺数）を返せ。',
  inputSpec:
    '「頂点数 | 辺の列」の形式で入力する。辺は 0-1 のように無向で書く。例: 5 | 0-1, 1-2, 2-3, 2-4',
  outputSpec: '木の直径（辺の本数）を整数で返す。',
  constraints: ['1 ≤ n ≤ 10', '頂点は 0 から n-1', '辺は n-1 本で木をなす（連結・閉路なし）', '自己ループ・重複辺なし'],
  applicability: [
    '木（連結で閉路がない無向グラフ）の最長経路を求めたい。',
    '辺の重みがすべて同じ（1）で、距離は辺数で測れる。',
    '全頂点間の距離を表にするほど大きくないが、素朴な全ペア探索は避けたい。',
  ],
  counterexamples: [
    '一般グラフ（閉路あり）では 2 回 BFS は成り立たない。最長経路問題は一般には難しい。',
    '辺に重みがある場合は BFS ではなく Dijkstra や木 DP が必要になる。',
    '非連結グラフでは「直径」の定義が成分ごとになる。この教材は連結な木だけを扱う。',
  ],
  insight:
    '木では任意の頂点から BFS すると、最も遠い頂点 A は必ず直径の端点になる。次に A から BFS して最も遠い頂点 B までの距離が直径になる。木には閉路がなく経路が一意なので、この 2 回の探索で十分。',
  pitfalls: [
    '1 回目の BFS の始点はどこでもよいが、0 が存在するとは限らない入力では注意（この教材は 0 から n-1）。',
    '辺数（本数）と頂点数を混同しない。直径 3 は辺を 3 本通る。',
    '隣接リストの順序は結果に影響しないが、トレースの見やすさのためソートしておく。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: 'BFS を 2 回行うだけ。木なので辺数は n-1。' },
  bruteForce: {
    name: '全頂点ペアの距離を調べる',
    time: 'O(n^2)',
    space: 'O(n)',
    description: '各頂点から BFS して最遠距離を取り、最大を答えにする。木では 2 回 BFS で十分なので無駄がある。',
  },
  defaultInput: '5 | 0-1, 1-2, 2-3, 2-4',
  presets: [
    { label: '基本', input: '5 | 0-1, 1-2, 2-3, 2-4' },
    { label: '一直線', input: '5 | 0-1, 1-2, 2-3, 3-4' },
    { label: '1 頂点', input: '1 | ' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '5 | 0-1, 1-2, 2-3, 2-4', expect: '3' },
    { label: '一直線', input: '5 | 0-1, 1-2, 2-3, 3-4', expect: '4' },
    { label: '星型', input: '5 | 0-1, 0-2, 0-3, 0-4', expect: '2' },
    { label: '1 頂点', input: '1 | ', expect: '0' },
  ],
  related: ['shortest-path-bfs', 'tree-dfs'],
};
