import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  n: number;
  edges: { from: number; to: number; w: number }[];
}

function parse(raw: string): Input {
  const [countPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「頂点数 | 辺の列」の形式です（例: 4 | 0-1:1, 1-2:2）。');
  }
  const n = parseInteger(countPart, { min: 1, max: 7, name: '頂点数' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number; w: number }[] = [];
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const m = token.match(/^(\d+)\s*(?:-|–|—)\s*(\d+)\s*:\s*(\d+)$/);
      if (!m) throw new InputError(`「${token}」を辺として読めません（例: 0-1:3）。`);
      const a = Number(m[1]);
      const b = Number(m[2]);
      const w = Number(m[3]);
      if (a >= n || b >= n) throw new InputError(`頂点番号は 0〜${n - 1} にしてください（「${token}」）。`);
      if (a === b) throw new InputError(`「${token}」は自己ループです。使えません。`);
      if (w < 1 || w > 99) throw new InputError(`重みは 1〜99 にしてください（「${token}」）。`);
      const from = Math.min(a, b);
      const to = Math.max(a, b);
      if (!edges.some((e) => e.from === from && e.to === to && e.w === w)) {
        edges.push({ from, to, w });
      }
    }
  }
  if (edges.length > 12) throw new InputError('辺は 12 本以下にしてください。');
  return { n, edges };
}

function run(raw: string): Trace {
  const { n, edges } = parse(raw);
  const t = new TraceBuilder();
  const inMst = Array(n).fill(false) as boolean[];
  const key = Array(n).fill(Infinity) as number[];
  const parent = Array(n).fill(-1) as number[];
  if (n > 0) key[0] = 0;

  const frame = (cur: number | null, pickEdge: { from: number; to: number } | null) => {
    const mstEdges = new Set<string>();
    for (let i = 0; i < n; i++) {
      if (parent[i] !== -1) {
        const a = Math.min(i, parent[i]);
        const b = Math.max(i, parent[i]);
        mstEdges.add(`${a}-${b}`);
      }
    }
    const nodes = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (i === cur ? 'active' : inMst[i] ? 'done' : 'muted') as Tone,
      badge: inMst[i] ? 'MST' : (key[i] === Infinity ? '∞' : String(key[i])),
    }));
    return {
      graph: buildGraph(nodes, edges.map((e) => {
        const id = `${e.from}-${e.to}`;
        const isPick = pickEdge && ((pickEdge.from === e.from && pickEdge.to === e.to) || (pickEdge.from === e.to && pickEdge.to === e.from));
        const inTree = mstEdges.has(id);
        return {
          from: String(e.from),
          to: String(e.to),
          label: e.w,
          tone: (isPick ? 'active' : inTree ? 'done' : 'muted') as Tone,
        };
      }), { label: '無向グラフ（辺ラベル = 重み）', layout: 'circle', width: 420, height: 280 }),
      arrays: [
        arr(key.map((v) => (v === Infinity ? '∞' : v)), {
          label: 'key（MST へつなぐ最小重み）',
          pointers: cur === null ? [] : [{ index: cur, label: 'u', tone: 'active' as const }],
          marks: Array.from({ length: n }, (_, i) => ({ index: i, tone: (i === cur ? 'active' : inMst[i] ? 'done' : 'muted') as Tone })),
        }),
      ],
    };
  };

  t.push(4, 'key[0]=0、他は ∞。MST にまだ誰も入っていない。', frame(null, null), {
    vars: vars(['n', n]),
  });

  let total = 0;
  let added = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!inMst[i] && (u === -1 || key[i] < key[u])) u = i;
    }
    if (u === -1 || key[u] === Infinity) {
      t.push(16, 'MST に入れられる未訪問頂点が残っていない（グラフが非連結）。ここで終了。', frame(null, null), {
        vars: vars(['追加済み', added]),
      });
      break;
    }
    inMst[u] = true;
    total += key[u];
    added++;
    const pickEdge = parent[u] !== -1 ? { from: parent[u], to: u } : null;
    t.push(18, `未確定の中で key が最小の頂点 ${u}（key=${key[u]}）を MST に加える。`, frame(u, pickEdge), {
      vars: vars(['u', u, 'active'], ['key[u]', key[u]], ['合計重み', total]),
    });

    for (const e of edges) {
      let v = -1;
      if (e.from === u) v = e.to;
      else if (e.to === u) v = e.from;
      else continue;
      if (inMst[v]) continue;
      t.push(27, `隣接 ${v} を確認（辺重み ${e.w}）。現在の key[${v}] = ${key[v] === Infinity ? '∞' : key[v]}。`, frame(u, { from: u, to: v }), {
        vars: vars(['u', u], ['v', v, 'compare'], ['重み', e.w]),
      });
      if (e.w < key[v]) {
        key[v] = e.w;
        parent[v] = u;
        t.push(28, `key[${v}] を ${e.w} に更新し、親を ${u} にする。`, frame(u, { from: u, to: v }), {
          vars: vars(['v', v, 'done'], ['key[v]', e.w, 'done'], ['parent[v]', u]),
        });
      }
    }
  }

  const ok = added === n;
  const output = ok ? String(total) : `disconnected:${total}`;
  t.push(32, ok ? `全頂点が MST に入った。合計重みは ${total}。` : `非連結のため全域木は作れない。到達した部分の合計重みは ${total}。`, frame(null, null), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

const CODE_TS = `function prim(n: number, edges: [number, number, number][]): number | null {
  const inMst = Array(n).fill(false);
  const key = Array(n).fill(Infinity);
  key[0] = 0;
  let total = 0;
  let added = 0;

  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!inMst[i] && (u === -1 || key[i] < key[u])) {
        u = i;
      }
    }
    if (u === -1 || key[u] === Infinity) {
      return null; // 非連結
    }
    inMst[u] = true;
    total += key[u];
    added++;

    for (const [a, b, w] of edges) {
      let v = -1;
      if (a === u) v = b;
      else if (b === u) v = a;
      else continue;
      if (!inMst[v] && w < key[v]) {
        key[v] = w;
      }
    }
  }
  return added === n ? total : null;
}`;

const CODE_PY = `def prim(n, edges):
    in_mst = [False] * n
    key = [float('inf')] * n
    key[0] = 0
    total = 0
    added = 0

    for _ in range(n):
        u = -1
        for i in range(n):
            if not in_mst[i] and (u == -1 or key[i] < key[u]):
                u = i
        if u == -1 or key[u] == float('inf'):
            return None  # 非連結
        in_mst[u] = True
        total += key[u]
        added += 1

        for a, b, w in edges:
            v = -1
            if a == u:
                v = b
            elif b == u:
                v = a
            else:
                continue
            if not in_mst[v] and w < key[v]:
                key[v] = w
    return total if added == n else None`;

const CODE_GO = `func prim(n int, edges [][3]int) interface{} {
	inMst := make([]bool, n)
	key := make([]int, n)
	INF := 1000000000
	for i := range key {
		key[i] = INF
	}
	key[0] = 0
	total := 0
	added := 0

	for step := 0; step < n; step++ {
		u := -1
		for i := 0; i < n; i++ {
			if !inMst[i] && (u == -1 || key[i] < key[u]) {
				u = i
			}
		}
		if u == -1 || key[u] == INF {
			return nil // 非連結
		}
		inMst[u] = true
		total += key[u]
		added++

		for _, e := range edges {
			a, b, w := e[0], e[1], e[2]
			v := -1
			if a == u {
				v = b
			} else if b == u {
				v = a
			} else {
				continue
			}
			if !inMst[v] && w < key[v] {
				key[v] = w
			}
		}
	}
	if added == n {
		return total
	}
	return nil
}`;

export const prim: Lesson = {
  id: 'prim',
  plate: 64,
  title: 'Prim 法（最小全域木）',
  pattern: 'Prim 法 — MST（切る辺の最小を足す）',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '確定済みの木から伸びる辺のうち最小重みのものを選んで頂点を 1 つずつ取り込み、最小全域木を作る。',
  tags: ['グラフ', '最小全域木', 'Prim', '貪欲法'],
  problem:
    'すべての地点をケーブルでつなぎたい。つなぎ方はいろいろあるが、使うケーブルの総延長をできるだけ短くしたい。\n\n頂点数 n と無向の重み付き辺が与えられる。全頂点を連結にする辺の選び方のうち、重み合計が最小になるもの（最小全域木）の合計重みを返せ。グラフが非連結なら全域木は作れない。',
  inputSpec:
    '「頂点数 | 辺の列」の形式。辺は 0-1:3 のように「頂点-頂点:重み」で書く（重みは 1〜99）。例: 4 | 0-1:1, 1-2:2, 2-3:3, 0-3:4',
  outputSpec: '最小全域木の合計重み（整数）。非連結の場合は "disconnected:<到達分の合計>" を返す。',
  constraints: [
    '1 ≤ n ≤ 7',
    '辺は 0〜12 本、無向、自己ループなし',
    '重みは 1〜99 の整数',
  ],
  applicability: [
    '無向連結グラフの全頂点を最小コストでつなぎたい。',
    '「木にまだ入っていない頂点へ出る辺の最小」を繰り返し選べばよい（カット性質）。',
    '辺が多い密なグラフでも、配列実装なら素直に書ける。',
  ],
  counterexamples: [
    'グラフが非連結 → 全域木は存在しない（森になる）。連結性を先に確認する。',
    '有向グラフの最小木形図 → Prim 法はそのまま使えない。',
    '辺の重みが負でも MST 自体は定義できるが、この教材では正の重みを前提にする。',
  ],
  insight:
    'すでにできた木と残りの頂点を分ける「切り口」を考えると、切り口をまたぐ辺のうち最軽いものは必ず何らかの MST に入れられる（カット性質）。Prim 法はこの最軽辺を毎回選んで木を広げる貪欲法で、正しさが保証される。',
  pitfalls: [
    '「全体で最軽の辺」を毎回選ぶのは Kruskal 法。Prim は「木から出る辺」に限る。',
    'すでに MST に入った頂点を再度入れない（閉路になる）。',
    '非連結だと未訪問頂点の key が ∞ のまま残る。その場合を検出する。',
  ],
  complexity: { time: 'O(V^2)（配列で最小を探索）', space: 'O(V)', note: '二分ヒープ＋隣接リストなら O((V+E) log V)。' },
  bruteForce: {
    name: '全域木を全列挙して最小を選ぶ',
    time: '指数時間（全域木の数が多い）',
    space: 'O(V)',
    description: '全域木の候補は組み合わせ的に増える。カット性質により貪欲に選んでよい。',
  },
  defaultInput: '4 | 0-1:1, 1-2:2, 2-3:3, 0-3:4, 0-2:4',
  presets: [
    { label: '基本', input: '4 | 0-1:1, 1-2:2, 2-3:3, 0-3:4, 0-2:4' },
    { label: '非連結', input: '4 | 0-1:2, 2-3:5' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '4 | 0-1:1, 1-2:2, 2-3:3, 0-3:4, 0-2:4', expect: '6' },
    { label: '一直線', input: '3 | 0-1:5, 1-2:2', expect: '7' },
    { label: '非連結', input: '4 | 0-1:2, 2-3:5', expect: 'disconnected:2' },
    { label: '頂点1つ', input: '1 | ', expect: '0' },
  ],
  related: ['kruskal', 'dijkstra'],
};
