import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseEdges } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface BipInput {
  nodes: string[];
  edges: { from: string; to: string }[];
}

function parse(raw: string): BipInput {
  const { nodes, edges } = parseEdges(raw, { directed: false, name: 'グラフ' });
  if (nodes.length > 10) throw new InputError('頂点は 10 個以下にしてください（図で見やすくするため）。');
  if (edges.length > 20) throw new InputError('辺は 20 本以下にしてください。');
  return { nodes, edges };
}

function run(raw: string): Trace {
  const { nodes, edges } = parse(raw);
  const t = new TraceBuilder();
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const e of edges) {
    adj.get(e.from)!.push(e.to);
    adj.get(e.to)!.push(e.from);
  }
  for (const n of nodes) adj.get(n)!.sort();

  const color = new Map<string, number>(); // 0 uncolored, 1, -1
  for (const n of nodes) color.set(n, 0);
  let ok = true;

  const colorName = (c: number): string => (c === 1 ? '赤(1)' : c === -1 ? '青(-1)' : '未');
  const colorTone = (c: number): Tone => (c === 1 ? 'active' : c === -1 ? 'compare' : 'muted');

  const frame = (current: string | null, exploring: string | null, q: string[], conflict: boolean) => {
    const nodeViews = nodes.map((id) => {
      const c = color.get(id) ?? 0;
      let tone: Tone = colorTone(c);
      if (id === exploring) tone = conflict ? 'warn' : 'compare';
      if (id === current) tone = 'active';
      return { id, label: id, tone, badge: c === 0 ? '?' : String(c) };
    });
    const edgeViews = edges.map((e) => ({
      from: e.from,
      to: e.to,
      tone: ((e.from === current && e.to === exploring) || (e.to === current && e.from === exploring)
        ? conflict ? 'warn' : 'compare'
        : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodeViews, edgeViews, { label: '無向グラフ（badge = 色 1/-1）', layout: 'circle', width: 420, height: 300 }),
      arrays: [
        arr(nodes.map((n) => color.get(n) ?? 0), {
          label: 'color（0 は未着色）',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => {
            const c = color.get(n) ?? 0;
            return { index: i, tone: n === current ? ('active' as const) : c === 0 ? ('muted' as const) : c === 1 ? ('active' as const) : ('compare' as const) };
          }),
        }),
      ],
      lists: [queue(q.slice(), { label: 'キュー', headLabel: '先頭' })],
    };
  };

  t.push(2, '隣接リストを作り、全頂点の色を 0（未着色）にする。', frame(null, null, [], false), {
    vars: vars(['頂点数', nodes.length], ['辺数', edges.length]),
  });

  outer: for (const start of nodes) {
    if ((color.get(start) ?? 0) !== 0) continue;
    color.set(start, 1);
    const q: string[] = [start];
    t.push(15, `未着色の頂点 ${start} を色 1（赤）で塗り、キューに入れて BFS を始める。`, frame(start, null, q, false), {
      vars: vars(['開始', start, 'active'], ['色', '1', 'active']),
    });

    while (q.length > 0) {
      const cur = q.shift() as string;
      const curColor = color.get(cur) ?? 0;
      t.push(18, `キューから ${cur}（色 ${curColor}）を取り出し、隣接頂点を確認する。`, frame(cur, null, q, false), {
        vars: vars(['cur', cur, 'active'], ['色', colorName(curColor)]),
      });
      for (const nb of adj.get(cur) ?? []) {
        const nbColor = color.get(nb) ?? 0;
        if (nbColor === 0) {
          const nextColor = -curColor;
          color.set(nb, nextColor);
          q.push(nb);
          t.push(21, `${nb} は未着色。${cur} と違う色 ${nextColor} を塗ってキューへ追加する。`, frame(cur, nb, q, false), {
            vars: vars(['cur', cur], ['nb', nb, 'compare'], ['塗る色', String(nextColor), 'done']),
          });
        } else if (nbColor === curColor) {
          ok = false;
          t.push(24, `${nb} はすでに ${cur} と同じ色 ${nbColor}。隣どうしが同色になったので二部グラフではない。`, frame(cur, nb, q, true), {
            vars: vars(['cur', cur], ['nb', nb, 'warn'], ['衝突', '同色', 'warn']),
          });
          break outer;
        } else {
          t.push(23, `${nb} は反対色 ${nbColor} ですでに整合している。問題なし。`, frame(cur, nb, q, false), {
            vars: vars(['cur', cur], ['nb', nb, 'muted']),
          });
        }
      }
    }
  }

  const out = ok ? 'true' : 'false';
  t.push(29, ok ? 'すべての辺で隣どうしの色が異なった。二部グラフである。' : '色の衝突が見つかった。二部グラフではない。', frame(null, null, [], false), {
    vars: vars(['答え', out, ok ? 'done' : 'warn']),
  });
  return t.done(out);
}

const CODE_TS = `function isBipartite(nodes: string[], edges: [string, string][]): boolean {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const [a, b] of edges) {
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
  for (const n of nodes) adj.get(n)!.sort();

  const color = new Map<string, number>();
  for (const n of nodes) color.set(n, 0);

  for (const start of nodes) {
    if (color.get(start) !== 0) continue;
    color.set(start, 1);
    const q: string[] = [start];
    while (q.length > 0) {
      const cur = q.shift() as string;
      for (const nb of adj.get(cur) ?? []) {
        if (color.get(nb) === 0) {
          color.set(nb, -color.get(cur)!);
          q.push(nb);
        } else if (color.get(nb) === color.get(cur)) {
          return false;
        }
      }
    }
  }
  return true;
}`;

const CODE_PY = `from collections import deque

def is_bipartite(nodes, edges):
    adj = {n: [] for n in nodes}
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    for n in nodes:
        adj[n].sort()

    color = {n: 0 for n in nodes}
    for start in nodes:
        if color[start] != 0:
            continue
        color[start] = 1
        q = deque([start])
        while q:
            cur = q.popleft()
            for nb in adj[cur]:
                if color[nb] == 0:
                    color[nb] = -color[cur]
                    q.append(nb)
                elif color[nb] == color[cur]:
                    return False
    return True`;

const CODE_GO = `func isBipartite(nodes []string, edges [][2]string) bool {
	adj := map[string][]string{}
	for _, n := range nodes {
		adj[n] = []string{}
	}
	for _, e := range edges {
		a, b := e[0], e[1]
		adj[a] = append(adj[a], b)
		adj[b] = append(adj[b], a)
	}
	for _, n := range nodes {
		sort.Strings(adj[n])
	}

	color := map[string]int{}
	for _, n := range nodes {
		color[n] = 0
	}

	for _, start := range nodes {
		if color[start] != 0 {
			continue
		}
		color[start] = 1
		q := []string{start}
		for len(q) > 0 {
			cur := q[0]
			q = q[1:]
			for _, nb := range adj[cur] {
				if color[nb] == 0 {
					color[nb] = -color[cur]
					q = append(q, nb)
				} else if color[nb] == color[cur] {
					return false
				}
			}
		}
	}
	return true
}`;

export const bipartiteCheckLesson: Lesson = {
  id: 'bipartite-check',
  plate: 69,
  title: '二部グラフ判定',
  pattern: '二部グラフ判定 — BFS 2 彩色',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'BFS で隣接頂点に交互の色を塗り、同色の隣接が出たら二部グラフではないと判定する。',
  tags: ['グラフ', '二部グラフ', 'BFS', '彩色', '無向グラフ'],
  problem:
    '無向グラフの頂点を 2 グループに分け、どの辺も異なるグループどうしを結ぶようにできるか判定したい。頂点名と無向辺の列が与えられる。二部グラフなら true、そうでなければ false を返せ。',
  inputSpec: '無向辺をカンマ区切りで入力する。形式は A-B。頂点名は英数字 1〜数文字。例: A-B, B-C, C-D, D-A',
  outputSpec: '二部グラフなら true、そうでなければ false。',
  constraints: ['1 ≤ 頂点数 ≤ 10', '0 ≤ 辺数 ≤ 20', '辺は無向・自己ループなし', '同じ辺の重複は無視する'],
  applicability: [
    '頂点を 2 つの陣営に分け、隣接をまたがせたい。',
    '奇数長閉路がないかを確認したい（二部グラフ ⇔ 奇数閉路なし）。',
    'グラフが非連結でも成分ごとに判定できる。',
  ],
  counterexamples: [
    '3 色以上の彩色が必要な問題は二部判定では足りない。',
    '有向グラフの二部性は無向化の仕方や問題設定に注意が必要。',
    '辺ではなく頂点の制約（同じグループにいてよい等）だけなら別モデルになる。',
  ],
  insight:
    '1 つの頂点の色を決めると、隣は反対色、さらにその隣は元の色…と強制される。BFS でこの制約を伝播し、衝突が一度も起きなければ 2 彩色が成立する。',
  pitfalls: [
    '非連結グラフでは未着色の各成分から BFS を始める必要がある。',
    '隣が未着色のときだけ色を塗ってキューへ入れる。訪問済みなのに再度キューへ入れると無限ループや無駄になる。',
    '自己ループがあると即座に二部グラフではない（この教材の入力制約では除外）。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V)', note: '各頂点・各辺を定数回だけ処理する。' },
  bruteForce: {
    name: '2 色の割り当てを全探索する',
    time: 'O(2^V * (V + E))',
    space: 'O(V)',
    description: '各頂点を 2 色のどちらかに割り当てる全通りを試し、辺の両端が異色か確認する。頂点数に対して指数的に増える。',
  },
  defaultInput: 'A-B, B-C, C-D, D-A',
  presets: [
    { label: '基本（偶数閉路で二部）', input: 'A-B, B-C, C-D, D-A' },
    { label: '奇数閉路（非二部）', input: 'A-B, B-C, C-A' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '偶数閉路で二部', input: 'A-B, B-C, C-D, D-A', expect: 'true' },
    { label: '奇数閉路で非二部', input: 'A-B, B-C, C-A', expect: 'false' },
    { label: '非連結（片方に奇数閉路）', input: 'A-B, C-D, D-E, E-C', expect: 'false' },
    { label: '辺なし（自明に二部）', input: 'A-B, C-D', expect: 'true' },
  ],
  related: ['connected-components', 'shortest-path-bfs'],
};
