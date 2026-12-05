import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface UnionFindInput {
  n: number;
  edges: { from: number; to: number }[];
}

function parse(raw: string): UnionFindInput {
  const [countPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「頂点数 | 辺の列」の形式です（例: 5 | 0-1, 2-3, 1-2）。');
  }
  const n = parseInteger(countPart, { min: 1, max: 12, name: '頂点数' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number }[] = [];
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const match = token.match(/^(\d+)\s*(?:-|–|—)\s*(\d+)$/);
      if (!match) throw new InputError(`「${token}」を辺として読めません（例: 0-1, 2-3）。`);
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
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = Array(n).fill(1) as number[];
  let components = n;

  const frame = (highlight: number[], edgeIndex: number | null) => {
    const nodes = Array.from({ length: n }, (_, i) => {
      return {
        id: String(i),
        label: String(i),
        tone: highlight.includes(i) ? ('active' as const) : ('muted' as const),
        badge: `p=${parent[i]}`,
      };
    });
    const graphEdges = edges.map((e, idx) => ({
      from: String(e.from),
      to: String(e.to),
      tone:
        edgeIndex === idx
          ? ('active' as const)
          : idx < (edgeIndex ?? edges.length)
            ? ('compare' as const)
            : ('muted' as const),
    }));
    return {
      graph: buildGraph(nodes, graphEdges, { label: '無向グラフ', layout: 'circle', width: 420, height: 280 }),
      arrays: [
        arr(parent, {
          label: 'parent',
          subLabels: size.map((s) => `sz=${s}`),
          marks: highlight.map((i) => ({ index: i, tone: 'active' as const })),
        }),
      ],
    };
  };

  t.push(
    4,
    '各頂点を自分自身を親とする集合にする。成分数は頂点数 n。',
    frame([], null),
    { vars: vars(['n', n], ['成分数', components]) },
  );

  for (let ei = 0; ei < edges.length; ei++) {
    const e = edges[ei];
    // find with path trace
    const findWithTrace = (x: number, name: string): number => {
      const path: number[] = [];
      let cur = x;
      while (parent[cur] !== cur) {
        path.push(cur);
        cur = parent[cur];
      }
      const root = cur;
      if (path.length > 0) {
        t.push(
          10,
          `${name} = ${x} から根をたどると ${path.join(' -> ')} -> ${root}。根は ${root}。`,
          frame([x, root], ei),
          { vars: vars([name, x], ['root', root, 'compare']) },
        );
      } else {
        t.push(
          10,
          `${name} = ${x} は自分が根（parent[${x}] = ${x}）。`,
          frame([x], ei),
          { vars: vars([name, x], ['root', root, 'compare']) },
        );
      }
      // compress
      const compressed: number[] = [];
      for (const node of path) {
        if (parent[node] !== root) {
          parent[node] = root;
          compressed.push(node);
        }
      }
      if (compressed.length > 0) {
        t.push(
          12,
          `経路圧縮: ${compressed.join(', ')} の親を根 ${root} に付け替える。`,
          frame(compressed.concat(root), ei),
          { vars: vars(['圧縮', compressed.join(','), 'done'], ['root', root]) },
        );
      }
      return root;
    };

    t.push(
      18,
      `辺 ${e.from}-${e.to} を処理する。両端の根を調べる。`,
      frame([e.from, e.to], ei),
      { vars: vars(['辺', `${e.from}-${e.to}`, 'active'], ['成分数', components]) },
    );

    const ra = findWithTrace(e.from, 'a');
    const rb = findWithTrace(e.to, 'b');

    if (ra === rb) {
      t.push(
        20,
        `根が同じ（${ra}）。すでに同じ連結成分なので何もしない。`,
        frame([ra], ei),
        { vars: vars(['ra', ra], ['rb', rb], ['成分数', components]) },
      );
    } else {
      // union by size
      let rootA = ra;
      let rootB = rb;
      if (size[rootA] < size[rootB]) {
        const tmp = rootA;
        rootA = rootB;
        rootB = tmp;
      }
      parent[rootB] = rootA;
      size[rootA] += size[rootB];
      components--;
      t.push(
        22,
        `根が異なる（${ra} と ${rb}）。サイズが大きい方の根 ${rootA} に ${rootB} をつなぐ（union by size）。成分数は ${components}。`,
        frame([rootA, rootB], ei),
        { vars: vars(['root', rootA, 'done'], ['child', rootB], ['成分数', components, 'done']) },
      );
    }
  }

  t.push(
    28,
    `すべての辺を処理した。連結成分の数は ${components}。`,
    frame([], null),
    { vars: vars(['答え', components, 'done']) },
  );
  return t.done(String(components));
}

export const unionFind: Lesson = {
  id: 'union-find',
  plate: 21,
  title: 'Union-Find で連結成分を管理する',
  pattern: 'Union-Find — 互いに素な集合',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '親配列で集合を表し、union by size と経路圧縮で根の検索をほぼ定数時間にする。',
  tags: ['Union-Find', 'Disjoint Set', '連結成分', '経路圧縮'],
  problem:
    '島どうしを橋でつなげていく。橋を 1 本ずつ追加したあと、全体がいくつのグループに分かれているかを知りたい。\n\n頂点数 n と無向辺の列が与えられる。辺を順に union していき、最後に連結成分の数を返せ。',
  inputSpec:
    '「頂点数 | 辺の列」の形式で入力する。辺は 0-1 のように無向で書く。例: 5 | 0-1, 2-3, 1-2',
  outputSpec: '最終的な連結成分の数を整数で返す。',
  constraints: ['1 ≤ n ≤ 12', '頂点は 0 から n-1 の整数', '辺は無向、自己ループなし', '同じ辺は重複して与えない'],
  applicability: [
    '「同じグループか？」の判定と「グループの統合」を繰り返す。',
    '辺の追加が主で、削除は起きない（オフライン統合）。',
    '連結成分数やグループサイズを維持したい。',
  ],
  counterexamples: [
    '辺の削除も必要 → 基本の Union-Find では扱えない（動的連結性の別手法が要る）。',
    '最短距離が必要 → Union-Find は到達可否/グループ管理であり、距離は持たない。',
    'グラフが固定で 1 回だけ成分数を数えるだけなら BFS でも十分で、実装はそちらが素直。',
  ],
  insight:
    '各集合を根付き木で表し、parent[x] が根なら x 自身を指す。find は根まで登るだけ。union by size で小さい木を大きい木の下に付け、経路圧縮で通ったノードを根に直接つなぐと、木がほとんど平らになり、ならしでほぼ O(1) になる。',
  pitfalls: [
    'union 前に必ず両方の根を比べる。同じ根なら何もしない（成分数を減らさない）。',
    '経路圧縮をしないと偏った木で O(n) まで悪化する。',
    'union by size/rank で付け替えるのは「根どうし」。根でないノード同士をつなぐと木が壊れる。',
  ],
  complexity: { time: 'O((V + E) α(V))', space: 'O(V)', note: 'α はアッカーマン関数の逆関数で、実用上ほぼ定数。' },
  bruteForce: {
    name: '毎回 BFS で連結成分を数え直す',
    time: 'O(E * (V + E))',
    space: 'O(V + E)',
    description: '辺を 1 本追加するたびにグラフ全体を BFS すると同じ探索を繰り返す。Union-Find は統合と判定をほぼ定数時間で維持できる。',
  },
  defaultInput: '5 | 0-1, 2-3, 1-2',
  presets: [
    { label: '基本（2 成分）', input: '5 | 0-1, 2-3, 1-2' },
    { label: '全部つながる', input: '4 | 0-1, 1-2, 2-3' },
    { label: '孤立あり', input: '4 | 0-1' },
  ],
  code: {
    ts: `function countComponentsUnionFind(n: number, edges: [number, number][]): number {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = Array(n).fill(1);
  let components = n;

  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    while (parent[x] !== x) {
      const next = parent[x];
      parent[x] = root;
      x = next;
    }
    return root;
  };

  const unite = (a: number, b: number): void => {
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) return;
    if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    size[ra] += size[rb];
    components--;
  };

  for (const [a, b] of edges) unite(a, b);
  return components;
}`,
    python: `def count_components_union_find(n, edges):
    parent = list(range(n))
    size = [1] * n
    components = n

    def find(x):
        root = x
        while parent[root] != root:
            root = parent[root]
        while parent[x] != x:
            nxt = parent[x]
            parent[x] = root
            x = nxt
        return root

    def unite(a, b):
        nonlocal components
        ra, rb = find(a), find(b)
        if ra == rb:
            return
        if size[ra] < size[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        size[ra] += size[rb]
        components -= 1

    for a, b in edges:
        unite(a, b)
    return components`,
    go: `func countComponentsUnionFind(n int, edges [][2]int) int {
	parent := make([]int, n)
	size := make([]int, n)
	for i := 0; i < n; i++ {
		parent[i] = i
		size[i] = 1
	}
	components := n

	var find func(int) int
	find = func(x int) int {
		root := x
		for parent[root] != root {
			root = parent[root]
		}
		for parent[x] != x {
			next := parent[x]
			parent[x] = root
			x = next
		}
		return root
	}

	unite := func(a, b int) {
		ra, rb := find(a), find(b)
		if ra == rb {
			return
		}
		if size[ra] < size[rb] {
			ra, rb = rb, ra
		}
		parent[rb] = ra
		size[ra] += size[rb]
		components--
	}

	for _, e := range edges {
		unite(e[0], e[1])
	}
	return components
}`,
  },
  run,
  cases: [
    { label: '基本（2 成分）', input: '5 | 0-1, 2-3, 1-2', expect: '2' },
    { label: '全部つながる', input: '4 | 0-1, 1-2, 2-3', expect: '1' },
    { label: '孤立あり', input: '4 | 0-1', expect: '3' },
    { label: '辺なし', input: '3 | ', expect: '3' },
  ],
  related: ['connected-components', 'shortest-path-bfs'],
};
