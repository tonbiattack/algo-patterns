import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Edge { from: string; to: string }
interface Input { nodes: string[]; edges: Edge[]; start: string }

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「start | 辺リスト」の形式です（例: A | A-B,A-C,B-D,B-E,C-F）。');
  }
  const start = parts[0];
  if (!/^[A-H]$/.test(start)) throw new InputError('start は A〜H の 1 文字にしてください。');
  const tokens = parts[1] === '' ? [] : parts[1].split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  if (tokens.length > 12) throw new InputError('辺は 12 本以下にしてください。');
  const edges: Edge[] = [];
  const nodeSet = new Set<string>([start]);
  const seen = new Set<string>();
  for (const token of tokens) {
    const m = token.match(/^([A-H])-([A-H])$/);
    if (!m) throw new InputError(`辺「${token}」の形式が不正です（例: A-B）。`);
    const a = m[1];
    const b = m[2];
    if (a === b) throw new InputError('自己ループは使えません。');
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(k)) throw new InputError(`辺 ${k} が重複しています。`);
    seen.add(k);
    edges.push({ from: a, to: b });
    nodeSet.add(a);
    nodeSet.add(b);
  }
  const nodes = Array.from(nodeSet).sort();
  if (nodes.length > 8) throw new InputError('ノードは 8 個以下にしてください。');
  // connectivity not required but graph is undirected
  return { nodes, edges, start };
}

function run(raw: string): Trace {
  const { nodes, edges, start } = parse(raw);
  const t = new TraceBuilder();
  const index = new Map(nodes.map((n, i) => [n, i]));
  const adj: number[][] = Array.from({ length: nodes.length }, () => []);
  for (const e of edges) {
    const a = index.get(e.from)!;
    const b = index.get(e.to)!;
    adj[a].push(b);
    adj[b].push(a);
  }
  // sort adjacency descending so pushing gives ascending visit order when popping
  for (const a of adj) a.sort((x, y) => y - x);

  const visited = Array(nodes.length).fill(false) as boolean[];
  const order: number[] = [];
  const stk: number[] = [];

  const frame = (cur: number | null, next: number | null) => {
    const nodesView = nodes.map((n, i) => ({
      id: n,
      label: n,
      tone: (i === cur ? 'active' : i === next ? 'compare' : visited[i] ? 'done' : 'muted') as Tone,
    }));
    const edgesView = edges.map((e) => ({
      from: e.from,
      to: e.to,
      tone: (visited[index.get(e.from)!] && visited[index.get(e.to)!] ? 'done' : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodesView, edgesView, { label: '無向グラフ', layout: 'circle', width: 460, height: 300 }),
      arrays: [arr(order.map((i) => nodes[i]), { label: '訪問順' })],
      lists: [stack(stk.map((i) => nodes[i]), { label: 'スタック（top が右）' })],
    };
  };

  t.push(5, '再帰を使わず、明示的なスタックで DFS する。start を push して始める。', frame(null, null), {
    vars: vars(['start', start]),
  });

  stk.push(index.get(start)!);
  t.push(7, `「${start}」をスタックに積む。`, frame(null, index.get(start)!), {
    vars: vars(['push', start, 'active']),
  });

  while (stk.length > 0) {
    const v = stk.pop() as number;
    t.push(10, `スタックから「${nodes[v]}」を pop する。`, frame(v, null), {
      vars: vars(['pop', nodes[v], 'active']),
    });
    if (visited[v]) {
      t.push(11, `「${nodes[v]}」は訪問済みなのでスキップ。`, frame(v, null), {
        vars: vars(['skip', nodes[v], 'muted']),
      });
      continue;
    }
    visited[v] = true;
    order.push(v);
    t.push(13, `「${nodes[v]}」を訪問済みにして訪問順へ追加。`, frame(v, null), {
      vars: vars(['visit', nodes[v], 'done'], ['order', order.map((i) => nodes[i]).join(' ') ]),
    });

    // adj is sorted desc so that smaller label is pushed last -> popped first
    for (const nb of adj[v]) {
      if (!visited[nb]) {
        stk.push(nb);
        t.push(17, `未訪問の隣接「${nodes[nb]}」をスタックに積む。`, frame(v, nb), {
          vars: vars(['push', nodes[nb], 'compare']),
        });
      }
    }
  }

  t.push(20, `スタックが空になった。訪問順: ${order.map((i) => nodes[i]).join(' ')}。`, frame(null, null), {
    vars: vars(['答え', order.map((i) => nodes[i]).join(' '), 'done']),
  });

  return t.done(order.map((i) => nodes[i]).join(' '));
}

const CODE_TS = `function iterativeDFS(
  nodes: string[],
  edges: [string, string][],
  start: string,
): string[] {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const [a, b] of edges) {
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
  // 小さい順に訪問したいので降順で積む（pop で小さい方が先）
  for (const [k, list] of adj) list.sort().reverse();

  const visited = new Set<string>();
  const order: string[] = [];
  const stack: string[] = [start];

  while (stack.length > 0) {
    const v = stack.pop()!;
    if (visited.has(v)) continue;
    visited.add(v);
    order.push(v);
    for (const nb of adj.get(v) ?? []) {
      if (!visited.has(nb)) stack.push(nb);
    }
  }
  return order;
}`;

const CODE_PY = `def iterative_dfs(nodes, edges, start):
    adj = {n: [] for n in nodes}
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    # 小さい順に訪問したいので降順で積む（pop で小さい方が先）
    for k in adj:
        adj[k].sort(reverse=True)

    visited = set()
    order = []
    stack = [start]

    while stack:
        v = stack.pop()
        if v in visited:
            continue
        visited.add(v)
        order.append(v)
        for nb in adj[v]:
            if nb not in visited:
                stack.append(nb)
    return order`;

const CODE_GO = `func iterativeDFS(nodes []string, edges [][2]string, start string) []string {
	adj := map[string][]string{}
	for _, n := range nodes {
		adj[n] = []string{}
	}
	for _, e := range edges {
		a, b := e[0], e[1]
		adj[a] = append(adj[a], b)
		adj[b] = append(adj[b], a)
	}
	// 小さい順に訪問したいので降順で積む（pop で小さい方が先）
	for k := range adj {
		sort.Sort(sort.Reverse(sort.StringSlice(adj[k])))
	}

	visited := map[string]bool{}
	order := []string{}
	stack := []string{start}

	for len(stack) > 0 {
		v := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		if visited[v] {
			continue
		}
		visited[v] = true
		order = append(order, v)
		for _, nb := range adj[v] {
			if !visited[nb] {
				stack = append(stack, nb)
			}
		}
	}
	return order
}`;

export const iterativeDfs: Lesson = {
  id: 'iterative-dfs',
  plate: 80,
  title: '明示スタックによる DFS',
  pattern: '反復 DFS — 明示スタック',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '再帰を使わず、自前のスタックで深さ優先探索を行い、訪問順を求める。',
  tags: ['DFS', 'スタック', 'グラフ'],
  problem:
    '無向グラフを深さ優先でたどりたい。ただし再帰は使わず、明示的なスタックで実装する。\n\nノードと辺、開始ノードが与えられる。DFS の訪問順を空白区切りで返せ。隣接ノードが複数あるときは名前の辞書順で小さい方を先に訪問するものとする。',
  inputSpec:
    '「start | 辺リスト」の形式。辺は A-B のように書く。例: A | A-B,A-C,B-D,B-E,C-F',
  outputSpec: '訪問順を空白区切りで返す（例: A B D E C F）。',
  constraints: ['ノードは A〜H の 1 文字', 'ノード数 ≤ 8、辺数 ≤ 12', '無向グラフ、自己ループなし', '開始ノードは存在する'],
  applicability: [
    '再帰深さ制限を避けたいときに DFS を反復で書きたい。',
    '訪問順や到達可能性をスタックで明示的に管理したい。',
    'バックトラックや経路探索の土台として DFS の動きを理解したい。',
  ],
  counterexamples: [
    '最短路（辺数最小）が必要なら BFS を使う。DFS は最短を保証しない。',
    '隣接の押し込み順を間違えると期待する訪問順にならない。',
    '訪問済みチェックを pop 後にしない実装では、同じノードが重複して処理されることがある（教材コードは pop 後にチェック）。',
  ],
  insight:
    '再帰 DFS がやっていることは「呼び出しスタックに積む」ことと同じ。自前のスタックにノードを積み、取り出したときに未訪問なら訪問して隣接を積む、というループに置き換えられる。隣接を降順で積むと、pop したときに辞書順の小さい方が先に処理される。',
  pitfalls: [
    'push 時ではなく pop 時に訪問確定すると、同じノードがスタックに複数回入ることがある（visited チェックで弾く）。',
    '辞書順で訪問したいなら、スタックが LIFO であることを考慮して逆順に積む。',
    '有向/無向の隣接の持ち方を混同しない。',
  ],
  complexity: { time: 'O(V+E)', space: 'O(V+E)', note: '各頂点・各辺を高々定数回扱う。スタックは最悪 O(V)。' },
  bruteForce: {
    name: '再帰 DFS',
    time: 'O(V+E)',
    space: 'O(V)',
    description: '再帰でも同じ計算量だが、深いグラフでは呼び出しスタック上限に当たる。明示スタックならその制限を避けられる。',
  },
  defaultInput: 'A | A-B,A-C,B-D,B-E,C-F',
  presets: [
    { label: '基本', input: 'A | A-B,A-C,B-D,B-E,C-F' },
    { label: '一直線', input: 'A | A-B,B-C,C-D' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'A | A-B,A-C,B-D,B-E,C-F', expect: 'A B D E C F' },
    { label: '一直線', input: 'A | A-B,B-C,C-D', expect: 'A B C D' },
    { label: '分岐', input: 'A | A-C,A-B', expect: 'A B C' },
    { label: '非連結（到達分のみ）', input: 'A | A-B,C-D', expect: 'A B' },
  ],
  related: ['connected-components', 'grid-islands'],
};
