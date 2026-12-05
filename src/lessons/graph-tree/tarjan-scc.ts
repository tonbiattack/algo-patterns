import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseEdges } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface SccInput {
  nodes: string[];
  edges: { from: string; to: string }[];
}

function parse(raw: string): SccInput {
  const { nodes, edges } = parseEdges(raw, { directed: true, name: 'グラフ' });
  if (nodes.length > 8) throw new InputError('頂点は 8 個以下にしてください（図で見やすくするため）。');
  if (edges.length > 16) throw new InputError('辺は 16 本以下にしてください。');
  return { nodes, edges };
}

function normalize(components: string[][]): string[][] {
  const inner = components.map((c) => c.slice().sort());
  inner.sort((a, b) => a[0].localeCompare(b[0]));
  return inner;
}

function run(raw: string): Trace {
  const { nodes, edges } = parse(raw);
  const t = new TraceBuilder();
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const e of edges) adj.get(e.from)!.push(e.to);
  for (const n of nodes) adj.get(n)!.sort();

  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const onStack = new Map<string, boolean>();
  const stk: string[] = [];
  const components: string[][] = [];
  let nextIndex = 0;

  const toneOf = (id: string): Tone => {
    if (onStack.get(id)) return 'active';
    if (index.has(id)) return 'done';
    return 'muted';
  };

  const frame = (current: string | null, exploring: string | null) => {
    const nodeViews = nodes.map((id) => {
      let tone: Tone = toneOf(id);
      if (id === exploring) tone = 'compare';
      if (id === current) tone = 'active';
      const idx = index.has(id) ? String(index.get(id)) : '-';
      const lv = low.has(id) ? String(low.get(id)) : '-';
      return { id, label: id, tone, badge: `${idx}/${lv}` };
    });
    const edgeViews = edges.map((e) => ({
      from: e.from,
      to: e.to,
      directed: true,
      tone: (e.from === current && e.to === exploring ? 'compare' : e.from === current && index.has(e.to) && onStack.get(e.to) ? 'warn' : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodeViews, edgeViews, { label: '有向グラフ（badge = index/lowlink）', layout: 'circle', directed: true, width: 420, height: 300 }),
      arrays: [
        arr(nodes.map((n) => (index.has(n) ? index.get(n)! : -1)), {
          label: 'index（-1 は未訪問）',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: n === current ? ('active' as const) : index.has(n) ? ('done' as const) : ('muted' as const) })),
        }),
        arr(nodes.map((n) => (low.has(n) ? low.get(n)! : -1)), {
          label: 'lowlink',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: n === current ? ('active' as const) : low.has(n) ? ('done' as const) : ('muted' as const) })),
        }),
      ],
      lists: [stack(stk.slice().reverse(), { label: 'スタック（上が先頭）' })],
    };
  };

  t.push(2, '隣接リストを作る。index/lowlink を未設定にし、空のスタックを用意する。', frame(null, null), {
    vars: vars(['頂点数', nodes.length], ['辺数', edges.length]),
  });

  const strongconnect = (v: string): void => {
    index.set(v, nextIndex);
    low.set(v, nextIndex);
    nextIndex++;
    stk.push(v);
    onStack.set(v, true);
    t.push(7, `頂点 ${v} を訪問する。index/lowlink = ${index.get(v)} を付け、スタックに積む。`, frame(v, null), {
      vars: vars(['v', v, 'active'], ['index', index.get(v)!, 'active']),
    });

    for (const w of adj.get(v) ?? []) {
      if (!index.has(w)) {
        t.push(10, `${v} -> ${w}: ${w} は未訪問。再帰的に訪問する。`, frame(v, w), {
          vars: vars(['v', v], ['w', w, 'compare']),
        });
        strongconnect(w);
        const newLow = Math.min(low.get(v)!, low.get(w)!);
        low.set(v, newLow);
        t.push(12, `${w} から戻った。lowlink[${v}] = min(lowlink[${v}], lowlink[${w}]) = ${newLow}。`, frame(v, w), {
          vars: vars(['v', v], ['w', w, 'done'], ['lowlink[v]', newLow, 'active']),
        });
      } else if (onStack.get(w)) {
        const newLow = Math.min(low.get(v)!, index.get(w)!);
        low.set(v, newLow);
        t.push(14, `${v} -> ${w}: ${w} はスタック上（訪問中）。lowlink[${v}] = min(lowlink[${v}], index[${w}]) = ${newLow}。`, frame(v, w), {
          vars: vars(['v', v], ['w', w, 'warn'], ['lowlink[v]', newLow, 'active']),
        });
      } else {
        t.push(9, `${v} -> ${w}: ${w} は確定済みの別 SCC。無視する。`, frame(v, w), {
          vars: vars(['v', v], ['w', w, 'muted']),
        });
      }
    }

    if (low.get(v) === index.get(v)) {
      const comp: string[] = [];
      let w = '';
      do {
        w = stk.pop() as string;
        onStack.set(w, false);
        comp.push(w);
      } while (w !== v);
      comp.sort();
      components.push(comp);
      t.push(18, `lowlink[${v}] == index[${v}] なので ${v} は SCC の根。スタックから ${comp.join(', ')} を取り出して 1 つの SCC にする。`, frame(v, null), {
        vars: vars(['根', v, 'done'], ['SCC', comp.join(','), 'done'], ['SCC数', components.length]),
      });
    } else {
      t.push(18, `lowlink[${v}] (${low.get(v)}) != index[${v}] (${index.get(v)}) なので、まだ根ではない。戻る。`, frame(v, null), {
        vars: vars(['v', v], ['lowlink', low.get(v)!], ['index', index.get(v)!]),
      });
    }
  };

  for (const v of nodes) {
    if (!index.has(v)) {
      t.push(5, `未訪問の頂点 ${v} から strongconnect を始める。`, frame(v, null), {
        vars: vars(['開始', v, 'active']),
      });
      strongconnect(v);
    }
  }

  const result = normalize(components);
  const out = JSON.stringify(result);
  t.push(24, `全頂点を訪問した。強連結成分は ${components.length} 個: ${out}`, frame(null, null), {
    vars: vars(['答え', out, 'done']),
  });
  return t.done(out);
}

const CODE_TS = `function tarjanScc(nodes: string[], edges: [string, string][]): string[][] {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const [u, v] of edges) adj.get(u)!.push(v);
  for (const n of nodes) adj.get(n)!.sort();

  let nextIndex = 0;
  const index = new Map<string, number>();
  const lowlink = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const components: string[][] = [];

  function strongconnect(v: string): void {
    index.set(v, nextIndex);
    lowlink.set(v, nextIndex);
    nextIndex++;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) ?? []) {
      if (!index.has(w)) {
        strongconnect(w);
        lowlink.set(v, Math.min(lowlink.get(v)!, lowlink.get(w)!));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v)!, index.get(w)!));
      }
    }

    if (lowlink.get(v) === index.get(v)) {
      const comp: string[] = [];
      let w = '';
      do {
        w = stack.pop() as string;
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      comp.sort();
      components.push(comp);
    }
  }

  for (const v of nodes) {
    if (!index.has(v)) strongconnect(v);
  }
  components.sort((a, b) => a[0].localeCompare(b[0]));
  return components;
}`;

const CODE_PY = `def tarjan_scc(nodes, edges):
    adj = {n: [] for n in nodes}
    for u, v in edges:
        adj[u].append(v)
    for n in nodes:
        adj[n].sort()

    next_index = 0
    index = {}
    lowlink = {}
    on_stack = set()
    stack = []
    components = []

    def strongconnect(v):
        nonlocal next_index
        index[v] = next_index
        lowlink[v] = next_index
        next_index += 1
        stack.append(v)
        on_stack.add(v)

        for w in adj[v]:
            if w not in index:
                strongconnect(w)
                lowlink[v] = min(lowlink[v], lowlink[w])
            elif w in on_stack:
                lowlink[v] = min(lowlink[v], index[w])

        if lowlink[v] == index[v]:
            comp = []
            while True:
                w = stack.pop()
                on_stack.remove(w)
                comp.append(w)
                if w == v:
                    break
            comp.sort()
            components.append(comp)

    for v in nodes:
        if v not in index:
            strongconnect(v)
    components.sort(key=lambda c: c[0])
    return components`;

const CODE_GO = `import "sort"

func tarjanScc(nodes []string, edges [][2]string) [][]string {
	adj := map[string][]string{}
	for _, n := range nodes {
		adj[n] = []string{}
	}
	for _, e := range edges {
		u, v := e[0], e[1]
		adj[u] = append(adj[u], v)
	}
	for _, n := range nodes {
		sort.Strings(adj[n])
	}

	nextIndex := 0
	index := map[string]int{}
	lowlink := map[string]int{}
	onStack := map[string]bool{}
	stack := []string{}
	components := [][]string{}

	var strongconnect func(string)
	strongconnect = func(v string) {
		index[v] = nextIndex
		lowlink[v] = nextIndex
		nextIndex++
		stack = append(stack, v)
		onStack[v] = true

		for _, w := range adj[v] {
			if _, seen := index[w]; !seen {
				strongconnect(w)
				if lowlink[w] < lowlink[v] {
					lowlink[v] = lowlink[w]
				}
			} else if onStack[w] {
				if index[w] < lowlink[v] {
					lowlink[v] = index[w]
				}
			}
		}

		if lowlink[v] == index[v] {
			comp := []string{}
			for {
				w := stack[len(stack)-1]
				stack = stack[:len(stack)-1]
				onStack[w] = false
				comp = append(comp, w)
				if w == v {
					break
				}
			}
			sort.Strings(comp)
			components = append(components, comp)
		}
	}

	for _, v := range nodes {
		if _, seen := index[v]; !seen {
			strongconnect(v)
		}
	}
	sort.Slice(components, func(i, j int) bool { return components[i][0] < components[j][0] })
	return components
}`;

export const tarjanSccLesson: Lesson = {
  id: 'tarjan-scc',
  plate: 66,
  title: '強連結成分（Tarjan）',
  pattern: '強連結成分 — Tarjan',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: 'DFS の訪問順 index と lowlink を使い、1 回の走査で有向グラフの強連結成分を切り出す。',
  tags: ['グラフ', 'SCC', 'Tarjan', 'DFS', '有向グラフ'],
  problem:
    '有向グラフで、互いに行き来できる頂点どうしを同じグループ（強連結成分, SCC）にまとめたい。頂点名と有向辺の列が与えられる。各 SCC を頂点名の辞書順で並べ、SCC の列も先頭頂点の辞書順で並べた結果を返せ。',
  inputSpec: '有向辺をカンマ区切りで入力する。形式は A->B。頂点名は英数字 1〜数文字。例: A->B, B->C, C->A, B->D',
  outputSpec: '強連結成分の配列を JSON 文字列で返す。例: [["A","B","C"],["D"]]',
  constraints: ['1 ≤ 頂点数 ≤ 8', '0 ≤ 辺数 ≤ 16', '辺は有向', '同じ辺の重複は無視する'],
  applicability: [
    '有向グラフを「互いに到達できる塊」に分解したい。',
    '縮約グラフ（DAG）を作る前処理として SCC が必要。',
    '1 回の DFS で済ませたい（線形時間）。',
  ],
  counterexamples: [
    '無向グラフの連結成分は単純な BFS/DFS や Union-Find で十分。',
    '到達可能性が一方向だけなら SCC ではなく単なる到達判定の問題。',
    '辺の追加削除が動的に起きる場合、静的な Tarjan はそのまま使えない。',
  ],
  insight:
    'DFS 木で「自分以下の部分木から、スタック上のどれだけ古い頂点へ戻れるか」を lowlink に持つ。lowlink が自分の index と一致する頂点は、その部分木から外へ戻れない境界であり、スタックの上側が 1 つの SCC になる。',
  pitfalls: [
    'lowlink を更新するとき、未訪問の子には lowlink[子] を、スタック上の頂点には index[その頂点] を使う（確定済み SCC の頂点は使わない）。',
    'スタック上フラグを消し忘れると、別 SCC の頂点へ誤って戻る判定になる。',
    '非連結な有向グラフでは未訪問頂点からも DFS を始める必要がある。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V)', note: '各頂点・各辺を定数回だけ処理する。スタックと補助配列は O(V)。' },
  bruteForce: {
    name: '全頂点ペアの到達可能性を調べる',
    time: 'O(V * (V + E))',
    space: 'O(V + E)',
    description: '各頂点から BFS/DFS して到達集合を作り、相互到達するペアを同じ成分にまとめる。到達判定を繰り返す分だけ遅い。',
  },
  defaultInput: 'A->B, B->C, C->A, B->D',
  presets: [
    { label: '基本（SCC 2 つ）', input: 'A->B, B->C, C->A, B->D' },
    { label: '閉路なし（全員別）', input: 'A->B, B->C' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本（SCC 2 つ）', input: 'A->B, B->C, C->A, B->D', expect: '[["A","B","C"],["D"]]' },
    { label: '閉路なし（全員別）', input: 'A->B, B->C', expect: '[["A"],["B"],["C"]]' },
    { label: '非連結で 2 つの閉路', input: 'A->B, B->A, C->D, D->C', expect: '[["A","B"],["C","D"]]' },
    { label: '単一頂点への入り辺', input: 'A->B, B->A, C->A', expect: '[["A","B"],["C"]]' },
  ],
  related: ['directed-cycle-detect', 'topological-sort'],
};
