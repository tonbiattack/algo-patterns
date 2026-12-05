import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  start: number;
  n: number;
  edges: { from: number; to: number; w: number }[];
}

function parse(raw: string): Input {
  const [startPart, edgesPart] = raw.split('|');
  if (edgesPart === undefined) {
    throw new InputError('入力は「始点 | 辺の列」の形式です（例: 0 | 0-1:4, 0-2:5）。');
  }
  const start = parseInteger(startPart, { min: 0, max: 6, name: '始点' });
  const text = edgesPart.trim();
  const edges: { from: number; to: number; w: number }[] = [];
  let maxNode = start;
  if (text !== '') {
    for (const token of text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)) {
      const m = token.match(/^(\d+)\s*(?:-|–|—|->)\s*(\d+)\s*:\s*(-?\d+)$/);
      if (!m) throw new InputError(`「${token}」を辺として読めません（例: 0-1:4, 1-2:-2）。`);
      const from = Number(m[1]);
      const to = Number(m[2]);
      const w = Number(m[3]);
      if (from === to) throw new InputError(`「${token}」は自己ループです。使えません。`);
      if (from > 6 || to > 6) throw new InputError(`頂点番号は 0〜6 にしてください（「${token}」）。`);
      if (w < -20 || w > 20) throw new InputError(`重みは -20〜20 にしてください（「${token}」）。`);
      maxNode = Math.max(maxNode, from, to);
      if (!edges.some((e) => e.from === from && e.to === to && e.w === w)) {
        edges.push({ from, to, w });
      }
    }
  }
  const n = maxNode + 1;
  if (n > 7) throw new InputError('頂点数は 7 以下にしてください。');
  if (edges.length > 12) throw new InputError('辺は 12 本以下にしてください。');
  if (start >= n) throw new InputError(`始点 ${start} は頂点 0〜${n - 1} の範囲外です。`);
  return { start, n, edges };
}

function fmt(v: number): string {
  return v === Infinity ? '∞' : String(v);
}

function run(raw: string): Trace {
  const { start, n, edges } = parse(raw);
  const t = new TraceBuilder();
  const dist = Array(n).fill(Infinity) as number[];
  dist[start] = 0;

  const frame = (round: number, edgeIndex: number | null, updated: number | null) => {
    const nodes = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: String(i),
      tone: (i === updated ? 'active' : dist[i] !== Infinity ? 'done' : 'muted') as Tone,
      badge: fmt(dist[i]),
    }));
    return {
      graph: buildGraph(nodes, edges.map((e, idx) => ({
        from: String(e.from),
        to: String(e.to),
        label: e.w,
        directed: true,
        tone: (edgeIndex === idx ? 'active' : idx < (edgeIndex ?? 0) ? 'compare' : 'muted') as Tone,
      })), { label: '有向グラフ（辺ラベル = 重み）', layout: 'circle', width: 420, height: 280, directed: true }),
      arrays: [
        arr(dist.map(fmt), {
          label: 'dist',
          marks: updated === null ? [] : [{ index: updated, tone: 'active' as const }],
        }),
      ],
      caption: `反復 ${round}/${Math.max(0, n - 1)}`,
    };
  };

  t.push(2, `dist を ∞ で初期化し、始点 ${start} を 0 にする。`, frame(0, null, start), {
    vars: vars(['start', start], ['n', n]),
  });

  for (let round = 1; round <= n - 1; round++) {
    let changed = false;
    t.push(7, `反復 ${round} を開始。すべての辺を見て緩和を試みる。`, frame(round, null, null), {
      vars: vars(['round', round]),
    });
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const fromDist = dist[e.from];
      if (fromDist === Infinity) {
        t.push(10, `辺 ${e.from}->${e.to} (重み ${e.w}): 始点側が未到達なのでスキップ。`, frame(round, i, null), {
          vars: vars(['from', e.from], ['to', e.to], ['dist[from]', '∞', 'muted']),
        });
        continue;
      }
      const nd = fromDist + e.w;
      t.push(10, `辺 ${e.from}->${e.to} (重み ${e.w}): 候補は ${fmt(fromDist)} + ${e.w} = ${nd}。`, frame(round, i, null), {
        vars: vars(['from', e.from], ['to', e.to, 'compare'], ['候補', nd]),
      });
      if (nd < dist[e.to]) {
        dist[e.to] = nd;
        changed = true;
        t.push(12, `dist[${e.to}] を ${nd} に更新する。`, frame(round, i, e.to), {
          vars: vars(['to', e.to, 'done'], ['dist[to]', nd, 'done']),
        });
      } else {
        t.push(10, `dist[${e.to}] = ${fmt(dist[e.to])} の方が良いので更新しない。`, frame(round, i, null), {
          vars: vars(['to', e.to, 'muted'], ['dist[to]', fmt(dist[e.to])]),
        });
      }
    }
    if (!changed) {
      t.push(7, `反復 ${round} で更新が無かった。ここで終了できる。`, frame(round, null, null), {
        vars: vars(['round', round], ['更新', 'なし', 'done']),
      });
      break;
    }
  }

  const output = dist.map(fmt).join(', ');
  t.push(20, `最終的な最短距離が確定した。`, frame(Math.max(0, n - 1), null, null), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

const CODE_TS = `function bellmanFord(start: number, n: number, edges: [number, number, number][]): (number | null)[] {
  const dist = Array(n).fill(Infinity);
  dist[start] = 0;

  for (let round = 1; round <= n - 1; round++) {
    let changed = false;
    for (const [from, to, w] of edges) {
      if (dist[from] === Infinity) continue;
      const nd = dist[from] + w;
      if (nd < dist[to]) {
        dist[to] = nd;
        changed = true;
      }
    }
    if (!changed) break;
  }

  // 負閉路が始点から到達可能なら null（この教材の入力では発生しない）
  for (const [from, to, w] of edges) {
    if (dist[from] !== Infinity && dist[from] + w < dist[to]) {
      return Array(n).fill(null);
    }
  }

  return dist.map((d) => (d === Infinity ? null : d));
}`;

const CODE_PY = `def bellman_ford(start, n, edges):
    dist = [float('inf')] * n
    dist[start] = 0

    for _ in range(n - 1):
        changed = False
        for frm, to, w in edges:
            if dist[frm] == float('inf'):
                continue
            nd = dist[frm] + w
            if nd < dist[to]:
                dist[to] = nd
                changed = True
        if not changed:
            break

    # 負閉路が始点から到達可能なら None（この教材の入力では発生しない）
    for frm, to, w in edges:
        if dist[frm] != float('inf') and dist[frm] + w < dist[to]:
            return [None] * n

    return [None if d == float('inf') else d for d in dist]`;

const CODE_GO = `func bellmanFord(start int, n int, edges [][3]int) []interface{} {
	const inf = 1000000000
	dist := make([]int, n)
	for i := range dist {
		dist[i] = inf
	}
	dist[start] = 0

	for round := 1; round <= n-1; round++ {
		changed := false
		for _, e := range edges {
			from, to, w := e[0], e[1], e[2]
			if dist[from] == inf {
				continue
			}
			nd := dist[from] + w
			if nd < dist[to] {
				dist[to] = nd
				changed = true
			}
		}
		if !changed {
			break
		}
	}

	out := make([]interface{}, n)
	hasNeg := false
	for _, e := range edges {
		from, to, w := e[0], e[1], e[2]
		if dist[from] != inf && dist[from]+w < dist[to] {
			hasNeg = true
			break
		}
	}
	if hasNeg {
		for i := range out {
			out[i] = nil
		}
		return out
	}
	for i, d := range dist {
		if d == inf {
			out[i] = nil
		} else {
			out[i] = d
		}
	}
	return out
}`;

export const bellmanFord: Lesson = {
  id: 'bellman-ford',
  plate: 62,
  title: 'Bellman-Ford 法',
  pattern: 'Bellman-Ford — 負辺あり最短経路',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'すべての辺を繰り返し緩和して最短距離を求める。負の重みがあっても使え、負閉路の検出にもつながる。',
  tags: ['グラフ', '最短経路', 'Bellman-Ford', '負辺'],
  problem:
    '道路に「通ると得をする近道（負の重み）」が混ざる地図で、始点から各地点への最小コストを知りたい。\n\n頂点 0〜n-1 の有向グラフと始点が与えられる。各辺は from-to:w（w は負でもよい）で表す。始点から各頂点への最短距離を返し、到達不能は -1（∞）とする。始点から到達可能な負閉路は入力に含まれないものとする。',
  inputSpec:
    '「始点 | 辺の列」の形式。辺は 0-1:4 のように「始点-終点:重み」で書く（重みは -20〜20）。例: 0 | 0-1:4, 0-2:5, 1-2:-2',
  outputSpec: 'dist[0], dist[1], ... をカンマ区切りで返す。未到達は ∞。',
  constraints: [
    '0 ≤ 始点, 頂点番号 ≤ 6（頂点数は最大 7）',
    '辺は 0〜12 本、有向',
    '重みは -20〜20 の整数',
    '始点から到達可能な負閉路は存在しない',
  ],
  applicability: [
    '辺に負の重みがあり、Dijkstra 法が使えない。',
    '最短経路の辺数は高々 V-1 本なので、V-1 回の全辺緩和で十分。',
    '負閉路の有無も同じ仕組みで検出したい（追加の 1 回で確認）。',
  ],
  counterexamples: [
    '重みがすべて非負 → Dijkstra 法の方が速い。',
    '始点から到達可能な負閉路がある → 最短距離が定義できない（-∞ に落ちる）。',
    '全頂点対の最短距離が必要 → Floyd-Warshall が素直。',
  ],
  insight:
    '最短経路は同じ頂点を2度通らないので、使う辺は高々 V-1 本。1 回すべての辺を緩和すると、正しい最短経路の「辺を 1 本使う分」だけ距離が確定していく。これを V-1 回繰り返せば十分で、負辺があっても壊れない。',
  pitfalls: [
    '未到達（∞）の頂点からは緩和しない。∞ + 負数で誤った距離が生まれる。',
    'V-1 回の後にまだ更新できる辺があるなら、負閉路が存在する。',
    '辺の向きを逆に読むと別のグラフになる。入力の from -> to を守る。',
  ],
  complexity: { time: 'O(V * E)', space: 'O(V)', note: '各反復で全辺を1回ずつ確認する。' },
  bruteForce: {
    name: '単純経路を全列挙',
    time: '指数時間',
    space: 'O(V)',
    description: '負辺があると Dijkstra の貪欲選択は壊れるが、全経路列挙は爆発する。Bellman-Ford は緩和の繰り返しで多項式時間に収める。',
  },
  defaultInput: '0 | 0-1:4, 0-2:5, 1-2:-2, 2-3:3',
  presets: [
    { label: '負辺あり', input: '0 | 0-1:4, 0-2:5, 1-2:-2, 2-3:3' },
    { label: '到達不能あり', input: '0 | 0-1:2, 2-3:1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '負辺あり', input: '0 | 0-1:4, 0-2:5, 1-2:-2, 2-3:3', expect: '0, 4, 2, 5' },
    { label: '負辺で迂回が得', input: '0 | 0-1:1, 1-2:-3, 0-2:1', expect: '0, 1, -2' },
    { label: '到達不能あり', input: '0 | 0-1:2, 2-3:1', expect: '0, 2, ∞, ∞' },
    { label: '始点だけ', input: '0 | ', expect: '0' },
  ],
  related: ['dijkstra', 'shortest-path-bfs'],
};
