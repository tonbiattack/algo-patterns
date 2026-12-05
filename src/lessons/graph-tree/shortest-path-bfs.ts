import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, type GraphSpec, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface BfsInput {
  start: number;
  n: number;
  edges: { from: number; to: number }[];
}

function parse(raw: string): BfsInput {
  const [startPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「始点 | 辺の列」の形式です（例: 0 | 0-1, 0-2, 1-3, 2-3）。');
  }
  const start = parseInteger(startPart, { min: 0, max: 11, name: '始点' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number }[] = [];
  let maxNode = start;
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const match = token.match(/^(\d+)\s*(?:-|–|—)\s*(\d+)$/);
      if (!match) throw new InputError(`「${token}」を辺として読めません（例: 0-1, 1-3）。`);
      const from = Number(match[1]);
      const to = Number(match[2]);
      if (from === to) throw new InputError(`「${token}」は自己ループです。使えません。`);
      const a = Math.min(from, to);
      const b = Math.max(from, to);
      if (a > 11 || b > 11) throw new InputError(`「${token}」の頂点番号は 0 〜 11 にしてください。`);
      maxNode = Math.max(maxNode, a, b);
      if (!edges.some((e) => e.from === a && e.to === b)) {
        edges.push({ from: a, to: b });
      }
    }
  }
  const n = maxNode + 1;
  if (start >= n) throw new InputError(`始点 ${start} は頂点番号の範囲 0 から ${n - 1} にありません。`);
  return { start, n, edges };
}

function run(raw: string): Trace {
  const { start, n, edges } = parse(raw);
  const t = new TraceBuilder();
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  }
  for (let i = 0; i < n; i++) adj[i].sort((a, b) => a - b);

  const dist = Array(n).fill(-1) as number[];
  dist[start] = 0;
  const q: number[] = [start];

  const frame = (current: number | null, exploring: number | null) => {
    const nodes: GraphSpec[] = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (i === current ? 'active' : dist[i] >= 0 ? 'done' : 'muted') as Tone,
      badge: dist[i] >= 0 ? String(dist[i]) : '?',
    }));
    if (exploring !== null && dist[exploring] < 0) {
      const node = nodes.find((nd) => nd.id === String(exploring));
      if (node) node.tone = 'compare';
    }
    return {
      graph: buildGraph(nodes, edges.map((e) => ({ from: String(e.from), to: String(e.to) })), {
        label: '無向グラフ（badge = 距離）',
        layout: 'circle',
        width: 420,
        height: 280,
      }),
      arrays: [
        arr(dist, {
          label: 'dist（-1 は未到達）',
          pointers: current === null ? [] : [{ index: current, label: 'cur', tone: 'active' as const }],
          marks: dist.map((d, i) => ({
            index: i,
            tone: i === current ? ('active' as const) : d >= 0 ? ('done' as const) : ('muted' as const),
          })),
        }),
      ],
      lists: [queue(q.map(String), { label: 'キュー', headLabel: '先頭' })],
    };
  };

  t.push(
    4,
    `dist を -1 で初期化し、始点 ${start} の距離を 0 にする。始点をキューに入れる。`,
    frame(null, null),
    { vars: vars(['start', start], ['n', n]) },
  );

  while (q.length > 0) {
    const cur = q.shift() as number;
    t.push(
      14,
      `キューの先頭 ${cur} を取り出す。dist[${cur}] = ${dist[cur]}。`,
      frame(cur, null),
      { vars: vars(['cur', cur, 'active'], ['dist[cur]', dist[cur]]) },
    );
    for (const next of adj[cur]) {
      if (dist[next] === -1) {
        dist[next] = dist[cur] + 1;
        q.push(next);
        t.push(
          17,
          `隣接 ${next} は未到達。dist[${next}] = dist[${cur}] + 1 = ${dist[next]} に確定し、キューへ追加する。`,
          frame(cur, next),
          { vars: vars(['cur', cur], ['next', next, 'done'], ['dist[next]', dist[next], 'done']) },
        );
      } else {
        t.push(
          16,
          `隣接 ${next} は到達済み（dist[${next}] = ${dist[next]}）。BFS では最初に着いた距離が最短なので更新しない。`,
          frame(cur, next),
          { vars: vars(['cur', cur], ['next', next, 'muted'], ['dist[next]', dist[next]]) },
        );
      }
    }
  }

  const output = dist.join(', ');
  t.push(
    18,
    `キューが空になった。始点 ${start} から各頂点への最短距離が確定した。`,
    frame(null, null),
    { vars: vars(['答え', output, 'done']) },
  );
  return t.done(output);
}

export const shortestPathBfs: Lesson = {
  id: 'shortest-path-bfs',
  plate: 19,
  title: '重み無しグラフの最短距離',
  pattern: 'BFS — 最短経路（重み無し）',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '辺の重みがすべて同じなら、BFS が到達した順がそのまま最短手数になる。',
  tags: ['グラフ', 'BFS', '最短経路', '距離配列'],
  problem:
    '駅と路線の地図があり、どの路線も移動コストは同じ 1 とする。始点の駅から各駅まで、最小で何本の路線を通れば着けるかを求めたい。\n\n始点 s と無向辺の列が与えられる。頂点は 0 から登場する最大番号まで存在するとみなす。s から各頂点への最短距離（辺の本数）を並べた列を返せ。到達できない頂点は -1 とする。',
  inputSpec:
    '「始点 | 辺の列」の形式で入力する。辺は 0-1 のように無向で書く。例: 0 | 0-1, 0-2, 1-3, 2-3',
  outputSpec: 'dist[0], dist[1], ... の順にカンマ区切りで返す。未到達は -1。',
  constraints: ['0 ≤ 始点 ≤ 11', '頂点は 0 始まりの整数', '辺は無向、重み無し、自己ループなし', '同じ辺は重複して与えない'],
  applicability: [
    '辺の重みがすべて同じ（または 1）で、最短手数を求めたい。',
    '始点が 1 つで、全頂点への距離が必要。',
    'グラフは無向でも有向でもよい（この教材は無向）。',
  ],
  counterexamples: [
    '辺ごとに重みが異なる → BFS では最短にならない。Dijkstra 法などを使う。',
    '負の重みがある → Dijkstra も使えず、Bellman-Ford などが必要。',
    '経路そのもの（頂点列）を復元したい → 距離配列に加えて prev 配列を持つ。',
  ],
  insight:
    'BFS はキューを使うので、始点から距離 k の頂点をすべて処理してから距離 k+1 の頂点を処理する。重みがすべて 1 なら、距離 k+1 で初めて到達したときが最短であり、後から別ルートで来ても短くならない。だから「未到達のときだけ距離を確定してキューへ入れる」で十分になる。',
  pitfalls: [
    '訪問済みかどうかを dist の -1 で判定するなら、始点の dist を 0 にしてからキューへ入れるのを忘れない。',
    '距離を上書きしてしまうと最短性が壊れる。未到達のときだけ確定する。',
    '到達不能な頂点を 0 や大きな数で埋めると意味が曖昧になる。未到達は -1 で区別する。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V + E)', note: '各頂点は 1 回だけキューに入り、各辺は高々 2 回だけ確認される。' },
  bruteForce: {
    name: '全経路を探索して最小を取る',
    time: 'O(V!) になりうる',
    space: 'O(V)',
    description: '単純経路をすべて列挙すると組み合わせ爆発する。重み無しでは BFS が最短性を保証しながら線形時間で済む。',
  },
  defaultInput: '0 | 0-1, 0-2, 1-3, 2-3',
  presets: [
    { label: '基本', input: '0 | 0-1, 0-2, 1-3, 2-3' },
    { label: '到達不能あり', input: '0 | 0-1, 2-3' },
    { label: '一直線', input: '0 | 0-1, 1-2, 2-3' },
  ],
  code: {
    ts: `function shortestPathBfs(start: number, n: number, edges: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  for (let i = 0; i < n; i++) adj[i].sort((x, y) => x - y);

  const dist = Array(n).fill(-1);
  dist[start] = 0;
  const q: number[] = [start];

  while (q.length > 0) {
    const cur = q.shift()!;
    for (const next of adj[cur]) {
      if (dist[next] === -1) {
        dist[next] = dist[cur] + 1;
        q.push(next);
      }
    }
  }
  return dist;
}`,
    python: `from collections import deque

def shortest_path_bfs(start, n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    for i in range(n):
        adj[i].sort()

    dist = [-1] * n
    dist[start] = 0
    q = deque([start])

    while q:
        cur = q.popleft()
        for nxt in adj[cur]:
            if dist[nxt] == -1:
                dist[nxt] = dist[cur] + 1
                q.append(nxt)
    return dist`,
    go: `func shortestPathBfs(start, n int, edges [][2]int) []int {
	adj := make([][]int, n)
	for _, e := range edges {
		a, b := e[0], e[1]
		adj[a] = append(adj[a], b)
		adj[b] = append(adj[b], a)
	}
	for i := 0; i < n; i++ {
		sort.Ints(adj[i])
	}

	dist := make([]int, n)
	for i := range dist {
		dist[i] = -1
	}
	dist[start] = 0
	q := []int{start}

	for len(q) > 0 {
		cur := q[0]
		q = q[1:]
		for _, next := range adj[cur] {
			if dist[next] == -1 {
				dist[next] = dist[cur] + 1
				q = append(q, next)
			}
		}
	}
	return dist
}`,
  },
  run,
  cases: [
    { label: '基本', input: '0 | 0-1, 0-2, 1-3, 2-3', expect: '0, 1, 1, 2' },
    { label: '到達不能あり', input: '0 | 0-1, 2-3', expect: '0, 1, -1, -1' },
    { label: '一直線', input: '0 | 0-1, 1-2, 2-3', expect: '0, 1, 2, 3' },
    { label: '始点だけ', input: '0 | ', expect: '0' },
  ],
  related: ['connected-components', 'binary-search-bound'],
};
