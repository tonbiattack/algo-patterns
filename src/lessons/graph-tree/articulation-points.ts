import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseEdges } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface ArtInput {
  nodes: string[];
  edges: { from: string; to: string }[];
}

function parse(raw: string): ArtInput {
  const { nodes, edges } = parseEdges(raw, { directed: false, name: 'グラフ' });
  if (nodes.length > 8) throw new InputError('頂点は 8 個以下にしてください（図で見やすくするため）。');
  if (edges.length > 16) throw new InputError('辺は 16 本以下にしてください。');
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

  const disc = new Map<string, number>();
  const low = new Map<string, number>();
  let timer = 0;
  const ap = new Set<string>();

  const frame = (current: string | null, exploring: string | null) => {
    const nodeViews = nodes.map((id) => {
      let tone: Tone = ap.has(id) ? 'warn' : disc.has(id) ? 'done' : 'muted';
      if (id === exploring) tone = 'compare';
      if (id === current) tone = 'active';
      const d = disc.has(id) ? String(disc.get(id)) : '-';
      const l = low.has(id) ? String(low.get(id)) : '-';
      return { id, label: id, tone, badge: `${d}/${l}` };
    });
    const edgeViews = edges.map((e) => ({
      from: e.from,
      to: e.to,
      tone: ((e.from === current && e.to === exploring) || (e.to === current && e.from === exploring) ? 'compare' : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodeViews, edgeViews, { label: '無向グラフ（badge = disc/low、赤=関節点）', layout: 'circle', width: 420, height: 300 }),
      arrays: [
        arr(nodes.map((n) => (disc.has(n) ? disc.get(n)! : -1)), {
          label: 'disc（-1 は未訪問）',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: n === current ? ('active' as const) : ap.has(n) ? ('warn' as const) : disc.has(n) ? ('done' as const) : ('muted' as const) })),
        }),
        arr(nodes.map((n) => (low.has(n) ? low.get(n)! : -1)), {
          label: 'low',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: n === current ? ('active' as const) : ap.has(n) ? ('warn' as const) : low.has(n) ? ('done' as const) : ('muted' as const) })),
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
    let children = 0;
    t.push(16, `頂点 ${u} を訪問する。disc/low = ${disc.get(u)} を記録する。`, frame(u, null), {
      vars: vars(['u', u, 'active'], ['disc', disc.get(u)!, 'active']),
    });

    for (const v of adj.get(u) ?? []) {
      if (v === parent) {
        t.push(21, `${u} - ${v} は親への辺なので飛ばす。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'muted']),
        });
        continue;
      }
      if (!disc.has(v)) {
        children++;
        t.push(24, `${u} - ${v}: ${v} は未訪問。木辺として DFS する（子の数 = ${children}）。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'compare'], ['子の数', children]),
        });
        dfs(v, u);
        const newLow = Math.min(low.get(u)!, low.get(v)!);
        low.set(u, newLow);
        t.push(25, `${v} から戻った。low[${u}] = min(low[${u}], low[${v}]) = ${newLow}。`, frame(u, v), {
          vars: vars(['u', u], ['v', v, 'done'], ['low[u]', newLow, 'active']),
        });

        if (parent === null && children > 1) {
          ap.add(u);
          t.push(26, `${u} は根で子が ${children} 個以上。根を外すと子の部分木が分断されるので ${u} は関節点。`, frame(u, v), {
            vars: vars(['u', u, 'warn'], ['理由', '根かつ子>=2', 'warn']),
          });
        } else if (parent !== null && low.get(v)! >= disc.get(u)!) {
          ap.add(u);
          t.push(27, `low[${v}] (${low.get(v)}) >= disc[${u}] (${disc.get(u)})。${v} の部分木は ${u} より上へ戻れないので ${u} は関節点。`, frame(u, v), {
            vars: vars(['u', u, 'warn'], ['v', v], ['理由', 'low[v]>=disc[u]', 'warn']),
          });
        } else {
          t.push(27, `${v} の部分木は ${u} より上へも戻れる（low[${v}]=${low.get(v)}, disc[${u}]=${disc.get(u)}）。この辺では ${u} を関節点と確定しない。`, frame(u, v), {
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

  const result = nodes.filter((n) => ap.has(n)).sort();
  const out = JSON.stringify(result);
  t.push(37, `全頂点を訪問した。関節点は ${result.length} 個: ${out}`, frame(null, null), {
    vars: vars(['答え', out, 'done']),
  });
  return t.done(out);
}

const CODE_TS = `function articulationPoints(nodes: string[], edges: [string, string][]): string[] {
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
  const ap = new Set<string>();

  function dfs(u: string, parent: string | null): void {
    disc.set(u, timer);
    low.set(u, timer);
    timer++;
    let children = 0;
    for (const v of adj.get(u) ?? []) {
      if (v === parent) continue;
      if (!disc.has(v)) {
        children++;
        dfs(v, u);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));
        if (parent === null && children > 1) ap.add(u);
        if (parent !== null && low.get(v)! >= disc.get(u)!) ap.add(u);
      } else {
        low.set(u, Math.min(low.get(u)!, disc.get(v)!));
      }
    }
  }

  for (const v of nodes) {
    if (!disc.has(v)) dfs(v, null);
  }
  return nodes.filter((n) => ap.has(n)).sort();
}`;

const CODE_PY = `def articulation_points(nodes, edges):
    adj = {n: [] for n in nodes}
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    for n in nodes:
        adj[n].sort()

    timer = 0
    disc = {}
    low = {}
    ap = set()

    def dfs(u, parent):
        nonlocal timer
        disc[u] = timer
        low[u] = timer
        timer += 1
        children = 0
        for v in adj[u]:
            if v == parent:
                continue
            if v not in disc:
                children += 1
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if parent is None and children > 1:
                    ap.add(u)
                if parent is not None and low[v] >= disc[u]:
                    ap.add(u)
            else:
                low[u] = min(low[u], disc[v])

    for v in nodes:
        if v not in disc:
            dfs(v, None)
    return sorted([n for n in nodes if n in ap])`;

const CODE_GO = `import "sort"

func articulationPoints(nodes []string, edges [][2]string) []string {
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
	ap := map[string]bool{}

	var dfs func(string, string)
	dfs = func(u, parent string) {
		disc[u] = timer
		low[u] = timer
		timer++
		children := 0
		for _, v := range adj[u] {
			if v == parent {
				continue
			}
			if _, seen := disc[v]; !seen {
				children++
				dfs(v, u)
				if low[v] < low[u] {
					low[u] = low[v]
				}
				if parent == "" && children > 1 {
					ap[u] = true
				}
				if parent != "" && low[v] >= disc[u] {
					ap[u] = true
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
	result := []string{}
	for _, n := range nodes {
		if ap[n] {
			result = append(result, n)
		}
	}
	sort.Strings(result)
	return result
}`;

export const articulationPointsLesson: Lesson = {
  id: 'articulation-points',
  plate: 68,
  title: '関節点の検出',
  pattern: '関節点 — lowlink',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: 'DFS 木と lowlink を使い、取り除くと連結成分が増える頂点（関節点）を見つける。',
  tags: ['グラフ', '関節点', 'lowlink', 'DFS', '無向グラフ'],
  problem:
    '無向グラフで、取り除くと連結成分が増えてしまう頂点（関節点）をすべて求めたい。頂点名と無向辺の列が与えられる。関節点の名前を辞書順の配列で返せ。',
  inputSpec: '無向辺をカンマ区切りで入力する。形式は A-B。頂点名は英数字 1〜数文字。例: A-B, B-C, C-A, B-D',
  outputSpec: '関節点の配列を JSON 文字列で返す。例: ["B"]',
  constraints: ['1 ≤ 頂点数 ≤ 8', '0 ≤ 辺数 ≤ 16', '辺は無向・自己ループなし', '同じ辺の重複は無視する'],
  applicability: [
    'ネットワークで単一故障点となるノードを見つけたい。',
    '無向グラフの連結性の要となる頂点を特定したい。',
    'DFS 木の親子関係から頂点の重要度を判定したい。',
  ],
  counterexamples: [
    '辺の単一故障点を知りたい場合は橋の検出になる。',
    '有向グラフの支配点・強連結性は別の定義とアルゴリズムが必要。',
    '頂点や辺が動的に変わるなら静的 DFS では追従できない。',
  ],
  insight:
    'DFS 木で根以外の頂点 u は、ある子 v の部分木が u より上に戻れない（low[v] >= disc[u]）とき関節点になる。根は DFS 木の子が 2 個以上あるときだけ関節点になる。',
  pitfalls: [
    '根と非根で判定条件が違う（根は子の数、非根は low[v] >= disc[u]）。',
    '橋の条件は low[v] > disc[u] だが、関節点は low[v] >= disc[u]。等号の有無が違う。',
    '親への無向辺を後退辺として扱わない。非連結グラフは各成分から DFS する。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V)', note: '各頂点・各辺を定数回だけ訪れる。' },
  bruteForce: {
    name: '頂点を 1 つずつ消して連結性を確認する',
    time: 'O(V * (V + E))',
    space: 'O(V + E)',
    description: '各頂点を除いたグラフで BFS/DFS をして連結成分数が増えるか調べる。頂点ごとに全探索が必要。',
  },
  defaultInput: 'A-B, B-C, C-A, B-D',
  presets: [
    { label: '基本（関節点 1 つ）', input: 'A-B, B-C, C-A, B-D' },
    { label: '橋なし（閉路）', input: 'A-B, B-C, C-A' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本（関節点 1 つ）', input: 'A-B, B-C, C-A, B-D', expect: '["B"]' },
    { label: '閉路（関節点なし）', input: 'A-B, B-C, C-A', expect: '[]' },
    { label: '一直線（中間が関節点）', input: 'A-B, B-C, C-D', expect: '["B","C"]' },
    { label: '非連結（成分ごと）', input: 'A-B, B-C, D-E', expect: '["B"]' },
  ],
  related: ['bridges', 'connected-components'],
};
