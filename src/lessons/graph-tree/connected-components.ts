import type { Lesson } from '../../engine/lesson';
import { buildGraph, queue, TraceBuilder, type GraphSpec, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface GraphInput {
  n: number;
  edges: { from: number; to: number }[];
}

function parse(raw: string): GraphInput {
  const [countPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「頂点数 | 辺の列」の形式です（例: 5 | 0-1, 1-2, 3-4）。');
  }
  const n = parseInteger(countPart, { min: 1, max: 12, name: '頂点数' });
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

  const visited = Array(n).fill(false) as boolean[];
  let components = 0;

  const nodeSpecs = (): GraphSpec[] =>
    Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (visited[i] ? 'done' : 'muted') as Tone,
    }));
  const edgeSpecs = () =>
    edges.map((e) => ({
      from: String(e.from),
      to: String(e.to),
    }));

  const frame = (q: number[], current: number | null, note: string) => {
    const nodes = nodeSpecs();
    if (current !== null) {
      const node = nodes.find((nd) => nd.id === String(current));
      if (node) node.tone = 'active';
    }
    for (const v of q) {
      if (v !== current) {
        const node = nodes.find((nd) => nd.id === String(v));
        if (node && !visited[v]) node.tone = 'compare';
      }
    }
    return {
      graph: buildGraph(nodes, edgeSpecs(), { label: '無向グラフ', layout: 'circle', width: 420, height: 280 }),
      lists: [queue(q.map(String), { label: 'キュー', headLabel: '先頭' })],
      caption: note,
    };
  };

  t.push(
    3,
    '隣接リストを作り、visited を全て false にする。成分数は 0。',
    frame([], null, '初期状態'),
    { vars: vars(['頂点数', n], ['辺数', edges.length], ['成分数', components]) },
  );

  for (let v = 0; v < n; v++) {
    if (visited[v]) {
      t.push(
        6,
        `頂点 ${v} は訪問済みなので飛ばす。`,
        frame([], null, `頂点 ${v} は処理済み`),
        { vars: vars(['v', v], ['成分数', components]) },
      );
      continue;
    }
    components++;
    const q: number[] = [v];
    visited[v] = true;
    t.push(
      14,
      `未訪問の頂点 ${v} を見つけた。新しい連結成分 ${components} として BFS を開始する。`,
      frame(q, v, `成分 ${components} の開始`),
      { vars: vars(['開始頂点', v, 'active'], ['成分数', components, 'done']) },
    );

    while (q.length > 0) {
      const cur = q.shift() as number;
      t.push(
        12,
        `キューの先頭 ${cur} を取り出す。隣接頂点を確認する。`,
        frame(q, cur, `${cur} を展開`),
        { vars: vars(['cur', cur, 'active'], ['成分数', components]) },
      );
      for (const next of adj[cur]) {
        if (!visited[next]) {
          visited[next] = true;
          q.push(next);
          t.push(
            15,
            `隣接頂点 ${next} は未訪問。訪問済みにしてキューへ追加する。`,
            frame(q, cur, `${next} を発見`),
            { vars: vars(['cur', cur], ['next', next, 'compare'], ['成分数', components]) },
          );
        } else {
          t.push(
            15,
            `隣接頂点 ${next} は訪問済みなので何もしない。`,
            frame(q, cur, `${next} は訪問済み`),
            { vars: vars(['cur', cur], ['next', next, 'muted'], ['成分数', components]) },
          );
        }
      }
    }

    t.push(
      20,
      `キューが空になった。成分 ${components} の探索が終わった。`,
      frame([], null, `成分 ${components} 完了`),
      { vars: vars(['成分数', components, 'done']) },
    );
  }

  t.push(
    22,
    `すべての頂点を確認した。連結成分の数は ${components}。`,
    frame([], null, '完了'),
    { vars: vars(['答え', components, 'done']) },
  );
  return t.done(String(components));
}

export const connectedComponents: Lesson = {
  id: 'connected-components',
  plate: 18,
  title: '連結成分の数を数える',
  pattern: 'BFS / DFS — 連結成分',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '未訪問の頂点から BFS（または DFS）を繰り返し、到達できる塊を 1 つの連結成分として数える。',
  tags: ['グラフ', 'BFS', 'DFS', '連結成分', '無向グラフ'],
  problem:
    '島と橋の地図がある。橋でつながって行き来できる島の集まりを 1 つのグループと数えたい。\n\n頂点数 n と無向辺の列が与えられる。頂点は 0 から n-1 の整数で表す。互いに行き来できる頂点の集まり（連結成分）はいくつあるかを返せ。',
  inputSpec:
    '「頂点数 | 辺の列」の形式で入力する。辺は 0-1 のように無向で書く。辺が無い場合は右側を空にできる。例: 5 | 0-1, 1-2, 3-4',
  outputSpec: '連結成分の数を整数で返す。',
  constraints: ['1 ≤ n ≤ 12', '頂点は 0 から n-1 の整数', '辺は無向、自己ループなし', '同じ辺は重複して与えない'],
  applicability: [
    '無向グラフで「つながっている塊」を数えたい。',
    '到達可能性を全頂点について調べる必要がある。',
    '辺の重みがなく、辿れるかどうかだけが問題になる。',
  ],
  counterexamples: [
    '最短経路の長さが必要 → 辺の重みが無ければ BFS の距離、重みがあれば Dijkstra などが必要。',
    '有向グラフの強連結成分を求めたい → 単純な BFS では足りず、Kosaraju や Tarjan が必要。',
    '辺の追加・削除が動的に起きる → 毎回 BFS し直すより Union-Find（切断なしの場合）などを検討する。',
  ],
  insight:
    '1 回の BFS は開始点から到達できる頂点をすべて訪問する。つまり「まだ訪問していない頂点を始点に BFS を始める」ことを繰り返すと、BFS を始めた回数がそのまま連結成分の数になる。各頂点と各辺は高々定数回しか触られないので、全体を見ても無駄がない。',
  pitfalls: [
    '訪問済みチェックをキューに入れるときではなく取り出すときだけにすると、同じ頂点が何度もキューに積まれて遅くなる。',
    '孤立頂点（辺が 1 本もない頂点）も 1 つの連結成分として数える必要がある。',
    '隣接リストの並び順が不定だとトレースが揺れる。頂点番号順にそろえておく。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V + E)', note: 'V は頂点数、E は辺数。各頂点・各辺を定数回だけ処理する。' },
  bruteForce: {
    name: '各頂点ペアごとに到達可能性を調べる',
    time: 'O(V * (V + E))',
    space: 'O(V + E)',
    description: 'すべての頂点ペアについて毎回 BFS/DFS で到達確認すると、同じ到達探索を何度も繰り返して無駄が大きい。',
  },
  defaultInput: '5 | 0-1, 1-2, 3-4',
  presets: [
    { label: '基本（2 成分）', input: '5 | 0-1, 1-2, 3-4' },
    { label: '孤立頂点あり', input: '4 | 0-2' },
    { label: '全部つながる', input: '4 | 0-1, 1-2, 2-3, 3-0' },
  ],
  code: {
    ts: `function countComponents(n: number, edges: [number, number][]): number {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  for (let i = 0; i < n; i++) adj[i].sort((x, y) => x - y);

  const visited = Array(n).fill(false);
  let components = 0;

  for (let v = 0; v < n; v++) {
    if (visited[v]) continue;
    components++;
    const q: number[] = [v];
    visited[v] = true;
    while (q.length > 0) {
      const cur = q.shift()!;
      for (const next of adj[cur]) {
        if (!visited[next]) {
          visited[next] = true;
          q.push(next);
        }
      }
    }
  }
  return components;
}`,
    python: `from collections import deque

def count_components(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    for i in range(n):
        adj[i].sort()

    visited = [False] * n
    components = 0

    for v in range(n):
        if visited[v]:
            continue
        components += 1
        q = deque([v])
        visited[v] = True
        while q:
            cur = q.popleft()
            for nxt in adj[cur]:
                if not visited[nxt]:
                    visited[nxt] = True
                    q.append(nxt)
    return components`,
    go: `func countComponents(n int, edges [][2]int) int {
	adj := make([][]int, n)
	for _, e := range edges {
		a, b := e[0], e[1]
		adj[a] = append(adj[a], b)
		adj[b] = append(adj[b], a)
	}
	for i := 0; i < n; i++ {
		sort.Ints(adj[i])
	}

	visited := make([]bool, n)
	components := 0

	for v := 0; v < n; v++ {
		if visited[v] {
			continue
		}
		components++
		q := []int{v}
		visited[v] = true
		for len(q) > 0 {
			cur := q[0]
			q = q[1:]
			for _, next := range adj[cur] {
				if !visited[next] {
					visited[next] = true
					q = append(q, next)
				}
			}
		}
	}
	return components
}`,
  },
  run,
  cases: [
    { label: '基本（2 成分）', input: '5 | 0-1, 1-2, 3-4', expect: '2' },
    { label: '孤立頂点あり', input: '4 | 0-2', expect: '3' },
    { label: '全部つながる', input: '4 | 0-1, 1-2, 2-3, 3-0', expect: '1' },
    { label: '辺なし', input: '3 | ', expect: '3' },
  ],
  related: ['shortest-path-bfs', 'union-find'],
};
