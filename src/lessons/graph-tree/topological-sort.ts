import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface TopoInput {
  nodes: string[];
  edges: { from: string; to: string }[];
}

function parse(raw: string): TopoInput {
  const text = raw.trim();
  if (text === '') throw new InputError('有向辺を入力してください（例: A->B, B->C）。');
  const tokens = text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
  if (tokens.length === 0) throw new InputError('有向辺を入力してください（例: A->B, B->C）。');
  const nodes: string[] = [];
  const edges: { from: string; to: string }[] = [];
  const see = (id: string) => {
    if (!nodes.includes(id)) nodes.push(id);
  };
  for (const token of tokens) {
    const match = token.match(/^([A-F])\s*->\s*([A-F])$/);
    if (!match) {
      throw new InputError(`「${token}」を有向辺として読めません。A->B の形で、頂点は A〜F の 1 文字にしてください。`);
    }
    const from = match[1];
    const to = match[2];
    if (from === to) throw new InputError(`「${token}」は自己ループです。使えません。`);
    see(from);
    see(to);
    if (!edges.some((e) => e.from === from && e.to === to)) {
      edges.push({ from, to });
    }
  }
  return { nodes, edges };
}

function run(raw: string): Trace {
  const { nodes, edges } = parse(raw);
  const t = new TraceBuilder();
  const nodeList = [...nodes]; // preserve first-seen order
  const indexOf = new Map(nodeList.map((id, i) => [id, i]));
  const adj: number[][] = Array.from({ length: nodeList.length }, () => []);
  const indeg = Array(nodeList.length).fill(0) as number[];

  for (const e of edges) {
    const u = indexOf.get(e.from)!;
    const v = indexOf.get(e.to)!;
    adj[u].push(v);
    indeg[v]++;
  }
  // iterate neighbors in nodeList order (stable)
  for (let i = 0; i < adj.length; i++) {
    adj[i].sort((a, b) => a - b);
  }

  const q: number[] = [];
  for (let i = 0; i < nodeList.length; i++) {
    if (indeg[i] === 0) q.push(i);
  }

  const order: string[] = [];
  const removed = Array(nodeList.length).fill(false) as boolean[];

  const frame = (current: number | null) => {
    const graphNodes = nodeList.map((id, i) => ({
      id,
      label: id,
      tone: i === current ? ('active' as const) : removed[i] ? ('done' as const) : ('muted' as const),
      badge: String(indeg[i]),
    }));
    const graphEdges = edges.map((e) => ({
      from: e.from,
      to: e.to,
      directed: true,
      tone: removed[indexOf.get(e.from)!] ? ('done' as const) : ('muted' as const),
    }));
    return {
      graph: buildGraph(graphNodes, graphEdges, {
        label: '有向グラフ（badge = 入次数）',
        layout: 'circle',
        directed: true,
        width: 420,
        height: 280,
      }),
      lists: [queue(q.map((i) => nodeList[i]), { label: 'キュー（入次数 0）', headLabel: '先頭' })],
      arrays: [
        arr(nodeList, {
          label: '頂点',
          subLabels: indeg.map((d) => `in=${d}`),
          marks: nodeList.map((_, i) => ({
            index: i,
            tone: i === current ? ('active' as const) : removed[i] ? ('done' as const) : ('muted' as const),
          })),
        }),
      ],
      table: table([indeg.slice()], {
        label: '入次数',
        colLabels: nodeList,
        cellWidth: 44,
      }),
    };
  };

  t.push(
    3,
    '各頂点の入次数を数え、入次数 0 の頂点をキューに入れる。',
    frame(null),
    { vars: vars(['頂点数', nodeList.length], ['辺数', edges.length]) },
  );

  while (q.length > 0) {
    const cur = q.shift() as number;
    removed[cur] = true;
    order.push(nodeList[cur]);
    t.push(
      9,
      `キューから ${nodeList[cur]} を取り出して順序に確定する。`,
      frame(cur),
      { vars: vars(['確定', nodeList[cur], 'active'], ['順序', order.join(' ') || '(空)']) },
    );

    for (const next of adj[cur]) {
      indeg[next]--;
      const nextName = nodeList[next];
      t.push(
        25,
        `${nodeList[cur]} -> ${nextName} の辺を外す。${nextName} の入次数が ${indeg[next]} になる。`,
        frame(cur),
        { vars: vars(['辺', `${nodeList[cur]}->${nextName}`], ['入次数', `${nextName}=${indeg[next]}`, indeg[next] === 0 ? 'done' : 'compare']) },
      );
      if (indeg[next] === 0) {
        q.push(next);
        t.push(
          26,
          `${nextName} の入次数が 0 になったのでキューに追加する。`,
          frame(cur),
          { vars: vars(['追加', nextName, 'done'], ['キュー', q.map((i) => nodeList[i]).join(', ') || '(空)']) },
        );
      }
    }
  }

  if (order.length !== nodeList.length) {
    const remaining = nodeList.filter((_, i) => !removed[i]).join(', ');
    t.push(
      20,
      `キューは空だが未確定の頂点（${remaining}）が残った。閉路があるためトポロジカル順序は作れない。`,
      frame(null),
      { vars: vars(['未確定', remaining, 'warn'], ['答え', '閉路あり', 'warn']) },
    );
    return t.done('閉路あり');
  }

  const output = order.join(' ');
  t.push(
    20,
    `全頂点が確定した。トポロジカル順序は「${output}」。`,
    frame(null),
    { vars: vars(['答え', output, 'done']) },
  );
  return t.done(output);
}

export const topologicalSort: Lesson = {
  id: 'topological-sort',
  plate: 20,
  title: '依存関係を順序に並べる',
  pattern: 'トポロジカルソート — Kahn 法',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '入次数 0 の頂点から順に確定し、辺を外していく。残りがあれば閉路がある。',
  tags: ['グラフ', 'DAG', 'トポロジカルソート', 'Kahn', '入次数'],
  problem:
    '作業 A を終えないと作業 B に着手できない、という依存関係がいくつかある。すべての作業を矛盾なく 1 列に並べたい。\n\n有向辺の列が与えられる。辺 A->B は「A のあとに B」を意味する。依存関係を満たす頂点の並びを 1 つ返せ。閉路があり並べられない場合は「閉路あり」を返せ。',
  inputSpec:
    '有向辺をカンマ区切りで入力する。頂点は A〜F の 1 文字。例: A->B, B->C',
  outputSpec: 'トポロジカル順序を空白区切りで返す（例: A B C）。閉路がある場合は 閉路あり。',
  constraints: ['1 ≤ 頂点数 ≤ 6', '頂点は A〜F の 1 文字', '辺は有向、自己ループなし', '同じ辺は重複して与えない'],
  applicability: [
    '依存関係（先に済ませるべきもの）があり、実行順を決めたい。',
    'グラフが DAG（有向非巡回グラフ）かどうかも判定したい。',
    '入次数を管理しながら「今すぐ着手できる頂点」を取り出せる。',
  ],
  counterexamples: [
    '閉路があっても順序の一部を出したいわけではない → この問題では閉路検出として「閉路あり」を返す。',
    '最短経路や最小コスト順が必要 → トポロジカル順序とは別の基準になる。',
    '依存が動的に増減するオンライン問題 → 毎回 Kahn 法をやり直すより専用の動的アルゴリズムが要る。',
  ],
  insight:
    '入次数が 0 の頂点は、今すぐ着手してよい頂点である。それを確定して出辺を外すと、次に着手できる頂点が新たに入次数 0 になる。これを繰り返して全頂点を確定できれば DAG。途中でキューが空なのに未確定頂点が残るなら、残りは互いに依存し合う閉路の一部である。',
  pitfalls: [
    '入次数を減らしたあとに 0 になった頂点だけをキューへ入れる。毎回全頂点を走査し直すと無駄。',
    '閉路の検出を忘れると、不完全な順序を正解のように返してしまう。',
    '頂点の走査順が不定だと出力が揺れる。入力で現れた順（または番号順）で扱う。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V + E)', note: '各頂点は 1 回キューに入り、各辺は 1 回だけ入次数を減らす。' },
  bruteForce: {
    name: '全順列を試して依存違反がないものを探す',
    time: 'O(V! * E)',
    space: 'O(V)',
    description: '並べ方をすべて試すと頂点数に対して階乗的に増える。Kahn 法は依存関係だけを使って線形時間で決まる。',
  },
  defaultInput: 'A->B, B->C',
  presets: [
    { label: '基本（一直線）', input: 'A->B, B->C' },
    { label: '分岐あり', input: 'A->C, B->C, C->D' },
    { label: '閉路あり', input: 'A->B, B->C, C->A' },
  ],
  code: {
    ts: `function topologicalSort(nodes: string[], edges: [string, string][]): string[] | null {
  const index = new Map(nodes.map((id, i) => [id, i]));
  const adj: number[][] = Array.from({ length: nodes.length }, () => []);
  const indeg = Array(nodes.length).fill(0);

  for (const [from, to] of edges) {
    const u = index.get(from)!;
    const v = index.get(to)!;
    adj[u].push(v);
    indeg[v]++;
  }

  for (const list of adj) list.sort((a, b) => a - b);

  const q: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    if (indeg[i] === 0) q.push(i);
  }

  const order: string[] = [];
  while (q.length > 0) {
    const cur = q.shift()!;
    order.push(nodes[cur]);
    for (const next of adj[cur]) {
      indeg[next]--;
      if (indeg[next] === 0) q.push(next);
    }
  }

  return order.length === nodes.length ? order : null;
}`,
    python: `from collections import deque

def topological_sort(nodes, edges):
    index = {name: i for i, name in enumerate(nodes)}
    adj = [[] for _ in nodes]
    indeg = [0] * len(nodes)

    for u_name, v_name in edges:
        u, v = index[u_name], index[v_name]
        adj[u].append(v)
        indeg[v] += 1

    adj = [sorted(neighbors) for neighbors in adj]
    q = deque([i for i in range(len(nodes)) if indeg[i] == 0])
    order = []
    while q:
        cur = q.popleft()
        order.append(nodes[cur])
        for nxt in adj[cur]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)

    return order if len(order) == len(nodes) else None`,
    go: `import "sort"

func topologicalSort(nodes []string, edges [][2]string) ([]string, bool) {
	index := make(map[string]int)
	for i, id := range nodes {
		index[id] = i
	}
	adj := make([][]int, len(nodes))
	indeg := make([]int, len(nodes))
	for _, e := range edges {
		u, v := index[e[0]], index[e[1]]
		adj[u] = append(adj[u], v)
		indeg[v]++
	}

	for _, neighbors := range adj {
		sort.Ints(neighbors)
	}

	q := []int{}
	for i := range nodes {
		if indeg[i] == 0 {
			q = append(q, i)
		}
	}
	order := []string{}
	for len(q) > 0 {
		cur := q[0]
		q = q[1:]
		order = append(order, nodes[cur])
		for _, next := range adj[cur] {
			indeg[next]--
			if indeg[next] == 0 {
				q = append(q, next)
			}
		}
	}
	if len(order) != len(nodes) {
		return nil, false
	}
	return order, true
}`,
  },
  run,
  cases: [
    { label: '基本（一直線）', input: 'A->B, B->C', expect: 'A B C' },
    { label: '分岐あり', input: 'A->C, B->C, C->D', expect: 'A B C D' },
    { label: '閉路あり', input: 'A->B, B->C, C->A', expect: '閉路あり' },
    { label: '自己完結しない複数ルート', input: 'A->B, A->C, B->D, C->D', expect: 'A B C D' },
  ],
  related: ['connected-components', 'shortest-path-bfs'],
};
