import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface KruskalInput {
  n: number;
  edges: { from: number; to: number; w: number }[];
}

function parse(raw: string): KruskalInput {
  const [countPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「頂点数 | 辺の列」の形式です（例: 4 | 0-1:1, 1-2:2, 2-3:4）。');
  }
  const n = parseInteger(countPart, { min: 1, max: 8, name: '頂点数' });
  const text = edgesPart.trim();
  const edges: KruskalInput['edges'] = [];
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const match = token.match(/^(\d+)\s*[-–—]\s*(\d+)\s*[:：]\s*(\d+)$/);
      if (!match) {
        throw new InputError(`「${token}」を辺として読めません（例: 0-1:5。頂点-頂点:重み）。`);
      }
      const from = Number(match[1]);
      const to = Number(match[2]);
      const w = Number(match[3]);
      if (from >= n || to >= n) {
        throw new InputError(`辺 ${from}-${to} の頂点番号は 0 から ${n - 1} の範囲にしてください。`);
      }
      if (from === to) throw new InputError(`「${token}」は自己ループです。使えません。`);
      if (w < 1 || w > 20) throw new InputError(`辺 ${from}-${to} の重みは 1 から 20 にしてください。`);
      const key = `${Math.min(from, to)}-${Math.max(from, to)}`;
      if (edges.some((e) => `${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}` === key)) {
        throw new InputError(`辺 ${from}-${to} が重複しています。同じ辺は 1 回だけにしてください。`);
      }
      if (edges.length >= 16) throw new InputError('辺は 16 本までにしてください。');
      edges.push({ from, to, w });
    }
  }
  return { n, edges };
}

function run(raw: string): Trace {
  const { n, edges } = parse(raw);
  const t = new TraceBuilder();
  const sorted = edges.slice().sort((a, b) => a.w - b.w || a.from - b.from || a.to - b.to);
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = Array(n).fill(1) as number[];
  const chosen = new Set<string>();

  const find = (x: number): number => {
    while (parent[x] !== x) x = parent[x];
    return x;
  };

  const frame = (edgeIndex: number | null, hi: number[]) => {
    const key = (e: { from: number; to: number; w: number }) => `${e.from}-${e.to}-${e.w}`;
    const nodes = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (hi.includes(i) ? 'active' : 'muted') as Tone,
      badge: `p=${parent[i]}`,
    }));
    return {
      graph: buildGraph(
        nodes,
        sorted.map((e, idx) => ({
          from: String(e.from),
          to: String(e.to),
          label: e.w,
          tone: (idx === edgeIndex ? 'active' : chosen.has(key(e)) ? 'done' : 'muted') as Tone,
        })),
        { label: '重みの小さい順に見る', layout: 'circle', width: 400, height: 280 },
      ),
      arrays: [
        arr(parent, {
          label: 'parent（各頂点の親）',
          subLabels: size.map((s) => `sz=${s}`),
          marks: hi.map((i) => ({ index: i, tone: 'active' as const })),
        }),
      ],
    };
  };

  t.push(5, '各頂点を別々の集合にし、辺を重みの小さい順に並べる。', frame(null, []), {
    vars: vars(['頂点', n], ['辺', sorted.length]),
  });

  let total = 0;
  let picked = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    const e = sorted[i];
    t.push(11, `辺 ${e.from}-${e.to}（重み ${e.w}）を見る。`, frame(i, [e.from, e.to]), {
      vars: vars(['辺', `${e.from}-${e.to}`], ['重み', e.w]),
    });
    const ra = find(e.from);
    const rb = find(e.to);
    if (ra === rb) {
      t.push(13, `根が同じ（${ra}）。この辺を足すと閉路になるので捨てる。`, frame(i, [e.from, e.to]), {
        vars: vars(['根', `${ra} = ${rb}`, 'warn'], ['判断', '捨てる', 'muted']),
      });
      continue;
    }
    if (size[ra] < size[rb]) {
      parent[ra] = rb;
      size[rb] += size[ra];
    } else {
      parent[rb] = ra;
      size[ra] += size[rb];
    }
    chosen.add(`${e.from}-${e.to}-${e.w}`);
    total += e.w;
    picked += 1;
    t.push(17, `根が違う（${ra} と ${rb}）。辺を採用して 2 つの集合をまとめる。合計 ${total}。`, frame(i, [e.from, e.to]), {
      vars: vars(['採用', `${e.from}-${e.to}`, 'done'], ['合計重み', total, 'done']),
    });
    if (picked === n - 1) break;
  }

  if (n > 1 && picked < n - 1) {
    t.push(28, `辺を使い切っても ${n} 頂点がつながらない。最小全域木は作れない。`, frame(null, []), {
      vars: vars(['採用した辺', picked, 'warn'], ['答え', '非連結', 'warn']),
    });
    return t.done('非連結');
  }

  t.push(28, `全域木が完成。採用した ${picked} 本の重みの合計は ${total}。`, frame(null, []), {
    vars: vars(['採用した辺', picked, 'done'], ['合計重み', total, 'done']),
  });
  return t.done(String(total));
}

const CODE_TS = `function kruskal(n: number, edges: [number, number, number][]): number {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array(n).fill(1);

  function find(x: number): number {
    while (parent[x] !== x) x = parent[x];
    return x;
  }

  let total = 0;
  let picked = 0;
  for (const [a, b, w] of edges.slice().sort((p, q) => p[2] - q[2])) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) continue;
    if (size[ra] < size[rb]) {
      parent[ra] = rb;
      size[rb] += size[ra];
    } else {
      parent[rb] = ra;
      size[ra] += size[rb];
    }
    total += w;
    picked += 1;
    if (picked === n - 1) break;
  }
  return n <= 1 || picked === n - 1 ? total : -1;
}`;

const CODE_PY = `def kruskal(n: int, edges: list[tuple[int, int, int]]) -> int:
    parent = list(range(n))
    size = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            x = parent[x]
        return x

    total = 0
    picked = 0
    for a, b, w in sorted(edges, key=lambda e: e[2]):
        ra, rb = find(a), find(b)
        if ra == rb:
            continue
        if size[ra] < size[rb]:
            parent[ra] = rb
            size[rb] += size[ra]
        else:
            parent[rb] = ra
            size[ra] += size[rb]
        total += w
        picked += 1
        if picked == n - 1:
            break
    return total if n <= 1 or picked == n - 1 else -1`;

const CODE_GO = `func kruskal(n int, edges [][3]int) int {
	parent := make([]int, n)
	size := make([]int, n)
	for i := range parent {
		parent[i] = i
		size[i] = 1
	}
	find := func(x int) int {
		for parent[x] != x {
			x = parent[x]
		}
		return x
	}
	sort.Slice(edges, func(i, j int) bool { return edges[i][2] < edges[j][2] })
	total, picked := 0, 0
	for _, e := range edges {
		ra, rb := find(e[0]), find(e[1])
		if ra == rb {
			continue
		}
		if size[ra] < size[rb] {
			parent[ra] = rb
			size[rb] += size[ra]
		} else {
			parent[rb] = ra
			size[ra] += size[rb]
		}
		total += e[2]
		picked++
		if picked == n-1 {
			break
		}
	}
	if n <= 1 || picked == n-1 {
		return total
	}
	return -1
}`;

export const kruskal: Lesson = {
  id: 'kruskal',
  plate: 65,
  title: '最小全域木（Kruskal）',
  pattern: '貪欲 + Union Find',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '辺を重みの小さい順に見て、閉路を作らない辺だけを採用していくと、すべての頂点をつなぐ最小の重みになる。',
  tags: ['最小全域木', '貪欲法', 'Union Find', 'グラフ'],
  problem:
    '都市が `0` から `n-1` の番号で並び、都市どうしを結ぶ道路の候補と建設費が与えられる。すべての都市を（間接的にでも）つなぐように道路を選ぶとき、建設費の合計を最小にしたい。最小の合計を返そう。つなげない場合は「非連結」と返す。',
  inputSpec: '「頂点数 | 辺の列」。辺は `都市-都市:重み` の形でカンマ区切り（例: 4 | 0-1:1, 1-2:2, 2-3:4）。',
  outputSpec: '選んだ道路の重みの合計。全都市をつなげないときは「非連結」。',
  constraints: [
    '頂点数は 1 〜 8',
    '辺は 0 〜 16 本。重みは 1 〜 20 の整数',
    '自己ループと同じ辺の重複は入力しない',
    '頂点は 0 から順に番号が付いている',
  ],
  applicability: [
    '辺の候補が有限で、重みが分かっている',
    '全体をひとつの連結成分にしたい',
    '重みが負でない（負の辺があっても Kruskal は動くが、この問題では 1 以上に限定）',
  ],
  counterexamples: [
    '「2 点間だけの最短経路」を求めたい → Dijkstra',
    '「向きのある依存関係の順序」を決めたい → トポロジカルソート',
    '道路をすべて通る必要がある（一筆書き） → オイラー路',
  ],
  insight:
    '重みの小さい辺から見て、閉路にならない限り採用してよい。この貪欲な選択は、直前の選択を後悔しない（matroid の性質）ので、最終的に最小全域木になる。Union Find は「閉路になるか」をほぼ定数時間で判定する。',
  pitfalls: [
    '採用済みの辺を数えずに最後まで走ると、連結かどうかを判定できない',
    '経路圧縮を忘れると、頂点数が多いときに遅くなる',
    '「重みの小さい順」を辺の入力順のままで進めてしまう',
  ],
  complexity: {
    time: 'O(E log E)',
    space: 'O(V)',
    note: '辺のソートが支配的。Union Find は経路圧縮とサイズ併合でほぼ O(1)。',
  },
  defaultInput: '4 | 0-1:1, 1-2:2, 0-2:3, 2-3:4',
  presets: [
    { label: '三角形', input: '3 | 0-1:1, 1-2:2, 0-2:3' },
    { label: '非連結', input: '3 | 0-1:1' },
    { label: '重みがばらばら', input: '5 | 0-1:2, 1-2:2, 3-4:2, 0-3:1' },
    { label: '1 頂点', input: '1 |' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本（4 頂点）', input: '4 | 0-1:1, 1-2:2, 0-2:3, 2-3:4', expect: '7' },
    { label: '1 頂点', input: '1 |', expect: '0' },
    { label: 'つながらない', input: '3 | 0-1:1', expect: '非連結' },
    { label: '重みの順序が逆', input: '4 | 0-1:4, 1-2:1, 2-3:2, 0-3:3', expect: '6' },
  ],
  related: ['union-find', 'prim', 'dijkstra'],
};
