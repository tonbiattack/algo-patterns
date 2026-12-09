import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Edge { from: string; to: string; w: number }
interface Input { nodes: string[]; edges: Edge[]; src: string; dst: string }

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「辺リスト | src,dst」の形式です（例: A->B:2,A->C:1,B->D:3 | A,D）。');
  }
  const goal = parts[1].split(',').map((s) => s.trim()).filter(Boolean);
  if (goal.length !== 2) throw new InputError('始点と終点を「A,E」のように 2 つ指定してください。');
  const src = goal[0];
  const dst = goal[1];
  if (!/^[A-F]$/.test(src) || !/^[A-F]$/.test(dst)) throw new InputError('ノード名は A〜F の 1 文字にしてください。');

  const edgeTokens = parts[0] === '' ? [] : parts[0].split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  if (edgeTokens.length > 12) throw new InputError('辺は 12 本以下にしてください。');
  const edges: Edge[] = [];
  const nodeSet = new Set<string>([src, dst]);
  for (const token of edgeTokens) {
    const m = token.match(/^([A-F])->([A-F])(?::(-?\d+))?$/);
    if (!m) throw new InputError(`辺「${token}」の形式が不正です（例: A->B:3）。`);
    const from = m[1];
    const to = m[2];
    const w = m[3] === undefined ? 1 : Number(m[3]);
    if (from === to) throw new InputError('自己ループは使えません。');
    if (!Number.isInteger(w) || w < -9 || w > 9) throw new InputError('重みは -9〜9 の整数にしてください。');
    edges.push({ from, to, w });
    nodeSet.add(from);
    nodeSet.add(to);
  }
  const nodes = Array.from(nodeSet).sort();
  if (nodes.length > 8) throw new InputError('ノードは 8 個以下にしてください。');
  // ensure no duplicate directed edge
  const seen = new Set<string>();
  for (const e of edges) {
    const k = `${e.from}->${e.to}`;
    if (seen.has(k)) throw new InputError(`辺 ${k} が重複しています。`);
    seen.add(k);
  }
  return { nodes, edges, src, dst };
}

function run(raw: string): Trace {
  const { nodes, edges, src, dst } = parse(raw);
  const t = new TraceBuilder();
  const index = new Map(nodes.map((n, i) => [n, i]));
  const adj: { to: number; w: number }[][] = Array.from({ length: nodes.length }, () => []);
  const indeg = Array(nodes.length).fill(0) as number[];
  for (const e of edges) {
    const u = index.get(e.from)!;
    const v = index.get(e.to)!;
    adj[u].push({ to: v, w: e.w });
    indeg[v]++;
  }
  // detect cycle (Kahn)
  const indegCopy = indeg.slice();
  const q0: number[] = [];
  for (let i = 0; i < nodes.length; i++) if (indegCopy[i] === 0) q0.push(i);
  q0.sort((a, b) => a - b);
  const orderCheck: number[] = [];
  while (q0.length > 0) {
    q0.sort((a, b) => a - b);
    const u = q0.shift() as number;
    orderCheck.push(u);
    for (const e of adj[u]) {
      indegCopy[e.to]--;
      if (indegCopy[e.to] === 0) q0.push(e.to);
    }
  }
  if (orderCheck.length !== nodes.length) {
    throw new InputError('閉路があるため DAG ではありません。DAG の辺を入力してください。');
  }

  const dist = Array(nodes.length).fill(Number.NEGATIVE_INFINITY) as number[];
  const parent = Array(nodes.length).fill(-1) as number[];
  const srcIdx = index.get(src)!;
  const dstIdx = index.get(dst)!;
  dist[srcIdx] = 0;

  const frame = (cur: number | null, next: number | null, order: number[]) => {
    const nodesView = nodes.map((n, i) => ({
      id: n,
      label: n,
      tone: (i === cur ? 'active' : i === next ? 'compare' : order.includes(i) ? 'done' : 'muted') as Tone,
      badge: dist[i] === Number.NEGATIVE_INFINITY ? '-∞' : String(dist[i]),
    }));
    const edgesView = edges.map((e) => ({
      from: e.from,
      to: e.to,
      label: String(e.w),
      tone: (parent[index.get(e.to)!] === index.get(e.from)! ? 'done' : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodesView, edgesView, { label: 'DAG（重み付き）', layout: 'circle', directed: true, width: 460, height: 300 }),
      arrays: [arr(dist.map((d) => (d === Number.NEGATIVE_INFINITY ? '-∞' : d)), { label: '最長距離 dp', subLabels: nodes.slice() })],
      lists: [queue(order.map((i) => nodes[i]), { label: 'トポロジカル順（処理済み）', headLabel: '先頭' })],
    };
  };

  t.push(5, 'DAG なのでトポロジカル順に処理すると、各辺を一度見るだけで最長距離が決まる。', frame(null, null, []), {
    vars: vars(['src', src], ['dst', dst]),
  });

  // Kahn to produce order
  const indeg2 = indeg.slice();
  const q: number[] = [];
  for (let i = 0; i < nodes.length; i++) if (indeg2[i] === 0) q.push(i);
  q.sort((a, b) => a - b);
  const order: number[] = [];
  t.push(9, `入次数 0 のノードからトポロジカル順を作る。src「${src}」の距離を 0、他を -∞ にする。`, frame(srcIdx, null, []), {
    vars: vars(['src', src, 'active'], ['dist[src]', 0, 'done']),
  });

  while (q.length > 0) {
    q.sort((a, b) => a - b);
    const u = q.shift() as number;
    order.push(u);
    t.push(15, `トポロジカル順で「${nodes[u]}」を処理する。`, frame(u, null, order), {
      vars: vars(['u', nodes[u], 'active'], ['dist[u]', dist[u] === Number.NEGATIVE_INFINITY ? '-∞' : dist[u]]),
    });
    for (const e of adj[u].slice().sort((a, b) => a.to - b.to)) {
      const nd = dist[u] === Number.NEGATIVE_INFINITY ? Number.NEGATIVE_INFINITY : dist[u] + e.w;
      if (dist[u] !== Number.NEGATIVE_INFINITY && nd > dist[e.to]) {
        dist[e.to] = nd;
        parent[e.to] = u;
        t.push(20, `辺 ${nodes[u]}->${nodes[e.to]} (重み ${e.w}) で距離を更新: ${nd}。`, frame(u, e.to, order), {
          vars: vars(['to', nodes[e.to], 'done'], ['新dist', nd, 'done']),
        });
      } else {
        t.push(20, `辺 ${nodes[u]}->${nodes[e.to]} (重み ${e.w}) は更新なし。`, frame(u, e.to, order), {
          vars: vars(['to', nodes[e.to]], ['候補', nd === Number.NEGATIVE_INFINITY ? '-∞' : nd]),
        });
      }
      indeg2[e.to]--;
      if (indeg2[e.to] === 0) q.push(e.to);
    }
  }

  const ans = dist[dstIdx] === Number.NEGATIVE_INFINITY ? 'unreachable' : String(dist[dstIdx]);
  t.push(27, dist[dstIdx] === Number.NEGATIVE_INFINITY
    ? `「${dst}」には到達できないので unreachable。`
    : `「${dst}」への最長距離は ${ans}。`, frame(dstIdx, null, order), {
    vars: vars(['dst', dst], ['答え', ans, dist[dstIdx] === Number.NEGATIVE_INFINITY ? 'warn' : 'done']),
  });
  return t.done(ans);
}

const CODE_TS = `function longestPathDAG(
  nodes: string[],
  edges: { from: string; to: string; w: number }[],
  src: string,
  dst: string,
): number | null {
  const index = new Map(nodes.map((n, i) => [n, i]));
  const adj: { to: number; w: number }[][] = Array.from({ length: nodes.length }, () => []);
  const indeg = Array(nodes.length).fill(0);

  for (const e of edges) {
    const u = index.get(e.from)!;
    const v = index.get(e.to)!;
    adj[u].push({ to: v, w: e.w });
    indeg[v]++;
  }

  const q: number[] = [];
  for (let i = 0; i < nodes.length; i++) if (indeg[i] === 0) q.push(i);
  const order: number[] = [];
  while (q.length > 0) {
    q.sort((a, b) => a - b);
    const u = q.shift()!;
    order.push(u);
    for (const e of adj[u]) {
      indeg[e.to]--;
      if (indeg[e.to] === 0) q.push(e.to);
    }
  }

  const dist = Array(nodes.length).fill(-Infinity);
  dist[index.get(src)!] = 0;
  for (const u of order) {
    if (dist[u] === -Infinity) continue;
    for (const e of adj[u]) {
      const nd = dist[u] + e.w;
      if (nd > dist[e.to]) dist[e.to] = nd;
    }
  }

  const ans = dist[index.get(dst)!];
  return ans === -Infinity ? null : ans;
}`;

const CODE_PY = `from collections import deque

def longest_path_dag(nodes, edges, src, dst):
    index = {n: i for i, n in enumerate(nodes)}
    adj = [[] for _ in nodes]
    indeg = [0] * len(nodes)

    for u_name, v_name, w in edges:
        u = index[u_name]
        v = index[v_name]
        adj[u].append((v, w))
        indeg[v] += 1

    q = deque([i for i in range(len(nodes)) if indeg[i] == 0])
    order = []
    while q:
        # small fixed alphabet; sort for determinism
        q = deque(sorted(q))
        u = q.popleft()
        order.append(u)
        for v, _ in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)

    dist = [float("-inf")] * len(nodes)
    dist[index[src]] = 0
    for u in order:
        if dist[u] == float("-inf"):
            continue
        for v, w in adj[u]:
            nd = dist[u] + w
            if nd > dist[v]:
                dist[v] = nd

    ans = dist[index[dst]]
    return None if ans == float("-inf") else ans`;

const CODE_GO = `func longestPathDAG(nodes []string, edges [][3]interface{}, src string, dst string) (int, bool) {
	index := map[string]int{}
	for i, n := range nodes {
		index[n] = i
	}
	type edge struct {
		to int
		w  int
	}
	adj := make([][]edge, len(nodes))
	indeg := make([]int, len(nodes))
	for _, e := range edges {
		u := index[e[0].(string)]
		v := index[e[1].(string)]
		w := 0
		switch value := e[2].(type) {
		case int:
			w = value
		case float64:
			w = int(value)
		}
		adj[u] = append(adj[u], edge{to: v, w: w})
		indeg[v]++
	}

	q := []int{}
	for i := 0; i < len(nodes); i++ {
		if indeg[i] == 0 {
			q = append(q, i)
		}
	}
	order := []int{}
	for len(q) > 0 {
		sort.Ints(q)
		u := q[0]
		q = q[1:]
		order = append(order, u)
		for _, e := range adj[u] {
			indeg[e.to]--
			if indeg[e.to] == 0 {
				q = append(q, e.to)
			}
		}
	}

	const neg = -1000000000
	dist := make([]int, len(nodes))
	for i := range dist {
		dist[i] = neg
	}
	dist[index[src]] = 0
	for _, u := range order {
		if dist[u] == neg {
			continue
		}
		for _, e := range adj[u] {
			nd := dist[u] + e.w
			if nd > dist[e.to] {
				dist[e.to] = nd
			}
		}
	}
	ans := dist[index[dst]]
	if ans == neg {
		return 0, false
	}
	return ans, true
}`;

export const dagLongestPath: Lesson = {
  id: 'dag-longest-path',
  plate: 78,
  title: 'DAG の最長経路',
  pattern: 'DAG 最長路 — トポロジカル DP',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '閉路のない有向グラフ（DAG）ではトポロジカル順に緩和すると最長経路を DP で求められる。',
  tags: ['DAG', '最長路', 'トポロジカルソート', 'DP'],
  problem:
    '有向グラフの各辺に重みが付いている。始点 src から終点 dst まで、通る辺の重みの合計が最大になる経路の長さを求めたい。ただしグラフは DAG（閉路なし）とする。\n\nノードと重み付き辺、始点・終点が与えられる。src から dst への最長距離を返せ。到達できなければ "unreachable" を返せ。',
  inputSpec:
    '「辺リスト | src,dst」の形式。辺は A->B:3 のように書く（重み省略時は 1）。例: A->B:2,A->C:1,B->D:3,C->D:1,D->E:2 | A,E',
  outputSpec: '最長距離（整数）。到達不能なら unreachable。',
  constraints: ['ノードは A〜F の 1 文字', 'ノード数 ≤ 8、辺数 ≤ 12', '重みは -9〜9 の整数', 'グラフは DAG（閉路なし）', '自己ループなし'],
  applicability: [
    'グラフが DAG で、始点からの最長（または最小）経路を求めたい。',
    'トポロジカル順が取れるので、前から一度ずつ緩和すればよい。',
    '依存関係つき作業の最長所要時間（クリティカルパス）に対応する。',
  ],
  counterexamples: [
    '閉路があるとトポロジカル順が定義できず、この方法は使えない。',
    '一般グラフの最長路は難しい（閉路があると定義自体が危うい）。DAG 条件が要点。',
    '辺の重みがすべて非負で最短路なら Dijkstra も使えるが、DAG ならトポロジカル DP の方が素直。',
  ],
  insight:
    'DAG では「行き先を処理するとき、必ず元が処理済み」という順序（トポロジカル順）が作れる。だから dist[src]=0, 他は -∞ として順に緩和すると、各ノードへの最長距離が一度で確定する。閉路がないからこそ「最長」が定義できる。',
  pitfalls: [
    '閉路がある入力を DAG として扱わない（この教材は検出してエラーにする）。',
    '到達不能ノードを 0 と初期化しない（-∞ のままにする）。',
    '最短路と混同しない。ここでは max で緩和する。',
  ],
  complexity: { time: 'O(V+E)', space: 'O(V+E)', note: 'トポロジカルソートと緩和がそれぞれ辺・頂点を一度ずつ見る。' },
  bruteForce: {
    name: '全経路を列挙',
    time: '指数時間',
    space: 'O(V)',
    description: '分岐ごとに全経路を調べると爆発する。DAG ならトポロジカル順 DP で線形に解ける。',
  },
  defaultInput: 'A->B:2,A->C:5,B->D:3,C->D:1,D->E:2 | A,E',
  presets: [
    { label: '基本', input: 'A->B:2,A->C:5,B->D:3,C->D:1,D->E:2 | A,E' },
    { label: '到達不能', input: 'A->B:2,C->D:1 | A,D' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'A->B:2,A->C:5,B->D:3,C->D:1,D->E:2 | A,E', expect: '8' },
    { label: '到達不能', input: 'A->B:2,C->D:1 | A,D', expect: 'unreachable' },
    { label: '直線', input: 'A->B:3,B->C:4 | A,C', expect: '7' },
    { label: '負辺を含むDAG', input: 'A->B:2,A->C:5,B->C:-4 | A,C', expect: '5' },
  ],
  related: ['topological-sort', 'shortest-path-bfs'],
};




