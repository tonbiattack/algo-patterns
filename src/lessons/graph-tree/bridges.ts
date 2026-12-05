import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseEdges } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface BridgeInput {
  nodes: string[];
  edges: { from: string; to: string }[];
}

function parse(raw: string): BridgeInput {
  const { nodes, edges } = parseEdges(raw, { directed: false, name: 'グラフ' });
  if (nodes.length > 8) throw new InputError('頂点は 8 個以下にしてください（図で見やすくするため）。');
  if (edges.length > 16) throw new InputError('辺は 16 本以下にしてください。');
  return { nodes, edges };
}

function edgeKey(a: string, b: string): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function normalize(pairs: string[][]): string[][] {
  const out = pairs.map((p) => (p[0] < p[1] ? [p[0], p[1]] : [p[1], p[0]]));
  out.sort((a, b) => (a[0] === b[0] ? a[1].localeCompare(b[1]) : a[0].localeCompare(b[0])));
  return out;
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

  const disc = new Map<string, number>();
  const low = new Map<string, number>();
  let timer = 0;
  const bridges: string[][] = [];
  const bridgeSet = new Set<string>();

  const frame = (current: string | null, exploring: string | null) => {
    const nodeViews = nodes.map((id) => {
      let tone: Tone = disc.has(id) ? 'done' : 'muted';
      if (id === exploring) tone = 'compare';
      if (id === current) tone = 'active';
      const d = disc.has(id) ? String(disc.get(id)) : '-';
      const l = low.has(id) ? String(low.get(id)) : '-';
      return { id, label: id, tone, badge: `${d}/${l}` };
    });
    const edgeViews = edges.map((e) => {
      const k = edgeKey(e.from, e.to);
      let tone: Tone = bridgeSet.has(k) ? 'warn' : disc.has(e.from) && disc.has(e.to) ? 'muted' : 'muted';
      if ((e.from === current && e.to === exploring) || (e.to === current && e.from === exploring)) tone = 'compare';
      return { from: e.from, to: e.to, tone };
    });
    return {
      graph: buildGraph(nodeViews, edgeViews, { label: '無向グラフ（badge = disc/low）', layout: 'circle', width: 420, height: 300 }),
      arrays: [
        arr(nodes.map((n) => (disc.has(n) ? disc.get(n)! : -1)), {
          label: 'disc（-1 は未訪問）',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: n === current ? ('active' as const) : disc.has(n) ? ('done' as const) : ('muted' as const) })),
        }),
        arr(nodes.map((n) => (low.has(n) ? low.get(n)! : -1)), {
          label: 'low',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: n === current ? ('active' as const) : low.has(n) ? ('done' as const) : ('muted' as const) })),
        }),
      ],
    };
  };

  t.push(2, '隣接リストを作る。disc/low を未設定にし、時刻 timer = 0 から始める。', frame(null, null), {
    vars: vars(['頂点数', nodes.length], ['辺数', edges.length]),
  });

  const dfs = (u: string, parent: string | null): void => {
    disc.set(u, timer);
    low.set(u, timer);
    timer++;
    t.push(16, `頂点 ${u} を訪問する。disc/low = ${disc.get(u)} を記録する。`, frame(u, null), {
      vars: vars(['u', u, 'active'], ['disc', disc.get(u)!, 'active']),
    });

    for (const v of adj.get(u) ?? []) {
      if (v === parent) {
        t.push(20, `${u} - ${v} は親への辺なので飛ばす。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'muted']),
        });
        continue;
      }
      if (!disc.has(v)) {
        t.push(22, `${u} - ${v}: ${v} は未訪問。木辺として DFS する。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'compare']),
        });
        dfs(v, u);
        const newLow = Math.min(low.get(u)!, low.get(v)!);
        low.set(u, newLow);
        t.push(23, `${v} から戻った。low[${u}] = min(low[${u}], low[${v}]) = ${newLow}。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'done'], ['low[u]', newLow, 'active']),
        });
        if (low.get(v)! > disc.get(u)!) {
          const pair = [u, v].slice().sort();
          bridges.push(pair);
          bridgeSet.add(edgeKey(u, v));
          t.push(24, `low[${v}] (${low.get(v)}) > disc[${u}] (${disc.get(u)}) なので ${u}-${v} は橋。取り除くと連結が壊れる。`, frame(u, v), {
            vars: vars(['橋', `${pair[0]}-${pair[1]}`, 'warn'], ['橋の数', bridges.length]),
          });
        } else {
          t.push(24, `low[${v}] (${low.get(v)}) <= disc[${u}] (${disc.get(u)}) なので ${u}-${v} は橋ではない（別経路がある）。`, frame(u, v), {
            vars: vars(['u', u], ['v', v]),
          });
        }
      } else {
        const newLow = Math.min(low.get(u)!, disc.get(v)!);
        low.set(u, newLow);
        t.push(29, `${u} - ${v}: ${v} は訪問済みの後退辺。low[${u}] = min(low[${u}], disc[${v}]) = ${newLow}。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'warn'], ['low[u]', newLow, 'active']),
        });
      }
    }
  };

  for (const v of nodes) {
    if (!disc.has(v)) {
      t.push(35, `未訪問の頂点 ${v} から DFS を始める（非連結成分の入口）。`, frame(v, null), {
        vars: vars(['開始', v, 'active']),
      });
      dfs(v, null);
    }
  }

  const result = normalize(bridges);
  const out = JSON.stringify(result);
  t.push(38, `全頂点を訪問した。橋は ${result.length} 本: ${out}`, frame(null, null), {
    vars: vars(['答え', out, 'done']),
  });
  return t.done(out);
}

const CODE_TS = `function bridges(nodes: string[], edges: [string, string][]): string[][] {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const [a, b] of edges) {
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
  for (const n of nodes) adj.get(n)!.sort();

  let timer = 0;
  const disc = new Map<string, number>();
  const low = new Map<string, number>();
  const result: string[][] = [];

  function dfs(u: string, parent: string | null): void {
    disc.set(u, timer);
    low.set(u, timer);
    timer++;
    for (const v of adj.get(u) ?? []) {
      if (v === parent) continue;
      if (!disc.has(v)) {
        dfs(v, u);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));
        if (low.get(v)! > disc.get(u)!) {
          const pair = [u, v].sort();
          result.push(pair);
        }
      } else {
        low.set(u, Math.min(low.get(u)!, disc.get(v)!));
      }
    }
  }

  for (const v of nodes) {
    if (!disc.has(v)) dfs(v, null);
  }
  result.sort((a, b) => (a[0] === b[0] ? a[1].localeCompare(b[1]) : a[0].localeCompare(b[0])));
  return result;
}`;

const CODE_PY = `def bridges(nodes, edges):
    adj = {n: [] for n in nodes}
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    for n in nodes:
        adj[n].sort()

    timer = 0
    disc = {}
    low = {}
    result = []

    def dfs(u, parent):
        nonlocal timer
        disc[u] = timer
        low[u] = timer
        timer += 1
        for v in adj[u]:
            if v == parent:
                continue
            if v not in disc:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:
                    result.append(sorted([u, v]))
            else:
                low[u] = min(low[u], disc[v])

    for v in nodes:
        if v not in disc:
            dfs(v, None)
    result.sort(key=lambda p: (p[0], p[1]))
    return result`;

const CODE_GO = `import "sort"

func bridges(nodes []string, edges [][2]string) [][]string {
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

	timer := 0
	disc := map[string]int{}
	low := map[string]int{}
	result := [][]string{}

	var dfs func(string, string)
	dfs = func(u, parent string) {
		disc[u] = timer
		low[u] = timer
		timer++
		for _, v := range adj[u] {
			if v == parent {
				continue
			}
			if _, seen := disc[v]; !seen {
				dfs(v, u)
				if low[v] < low[u] {
					low[u] = low[v]
				}
				if low[v] > disc[u] {
					pair := []string{u, v}
					sort.Strings(pair)
					result = append(result, pair)
				}
			} else {
				if disc[v] < low[u] {
					low[u] = disc[v]
				}
			}
		}
	}

	for _, v := range nodes {
		if _, seen := disc[v]; !seen {
			dfs(v, "")
		}
	}
	sort.Slice(result, func(i, j int) bool {
		if result[i][0] == result[j][0] {
			return result[i][1] < result[j][1]
		}
		return result[i][0] < result[j][0]
	})
	return result
}`;

export const bridgesLesson: Lesson = {
  id: 'bridges',
  plate: 67,
  title: '橋の検出',
  pattern: '橋の検出 — lowlink',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: 'DFS の訪問時刻 disc と lowlink を使い、取り除くと連結成分が増える辺（橋）を見つける。',
  tags: ['グラフ', '橋', 'lowlink', 'DFS', '無向グラフ'],
  problem:
    '無向グラフで、取り除くとグラフの連結成分が増えてしまう辺（橋）をすべて求めたい。頂点名と無向辺の列が与えられる。橋を [u, v]（辞書順） の配列として返し、全体も辞書順に並べよ。',
  inputSpec: '無向辺をカンマ区切りで入力する。形式は A-B。頂点名は英数字 1〜数文字。例: A-B, B-C, C-A, B-D',
  outputSpec: '橋の配列を JSON 文字列で返す。例: [["B","D"]]',
  constraints: ['1 ≤ 頂点数 ≤ 8', '0 ≤ 辺数 ≤ 16', '辺は無向・自己ループなし', '同じ辺の重複は無視する'],
  applicability: [
    'ネットワークで単一故障点となるリンクを見つけたい。',
    '無向グラフの連結性の弱い部分を特定したい。',
    'DFS 木と後退辺の関係から辺の重要度を判定したい。',
  ],
  counterexamples: [
    '頂点の単一故障点を知りたい場合は関節点（articulation point）の問題になる。',
    '有向グラフでは橋の定義と判定が異なり、この無向版はそのまま使えない。',
    '辺の追加削除が動的なら静的な lowlink DFS では追従できない。',
  ],
  insight:
    'DFS 木で辺 u-v（u が親）を考えると、v の部分木から u より上へ戻れる後退辺が存在しないとき、u-v を外すと v 側が分断される。これを low[v] > disc[u] で判定できる。',
  pitfalls: [
    '親への無向辺を後退辺として扱うと誤検出する。親は必ずスキップする。',
    'low の更新で後退辺を使うときは disc[訪問済み] を参照する（子への木辺のときは low[子]）。',
    '非連結グラフでは各連結成分の未訪問頂点から DFS を始める。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V)', note: '各頂点・各辺を定数回だけ訪れる。' },
  bruteForce: {
    name: '辺を 1 本ずつ抜いて連結性を確認する',
    time: 'O(E * (V + E))',
    space: 'O(V + E)',
    description: '各辺を除いたグラフで BFS/DFS をして連結成分数の変化を見る。辺ごとに全探索が必要で無駄が多い。',
  },
  defaultInput: 'A-B, B-C, C-A, B-D',
  presets: [
    { label: '基本（橋 1 本）', input: 'A-B, B-C, C-A, B-D' },
    { label: '橋なし（閉路）', input: 'A-B, B-C, C-A' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本（橋 1 本）', input: 'A-B, B-C, C-A, B-D', expect: '[["B","D"]]' },
    { label: '橋なし（閉路）', input: 'A-B, B-C, C-A', expect: '[]' },
    { label: '一直線（全部橋）', input: 'A-B, B-C, C-D', expect: '[["A","B"],["B","C"],["C","D"]]' },
    { label: '非連結（孤立頂点あり）', input: 'A-B, C-D', expect: '[["A","B"],["C","D"]]' },
  ],
  related: ['articulation-points', 'connected-components'],
};
