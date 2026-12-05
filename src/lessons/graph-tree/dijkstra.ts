import type { Lesson } from '../../engine/lesson';
import { buildGraph, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';

const CODE_TS = `function dijkstra(graph: Map<string, Edge[]>, start: string): Record<string, number> {
  const dist = new Map<string, number>();
  for (const node of graph.keys()) {
    dist.set(node, Infinity);
  }
  dist.set(start, 0);
  const visited = new Set<string>();

  while (visited.size < graph.size) {
    let current: string | null = null;
    for (const [node, d] of dist) {
      if (!visited.has(node) && (current === null || d < dist.get(current)!)) {
        current = node;
      }
    }
    if (current === null) break;

    visited.add(current);
    for (const edge of graph.get(current) ?? []) {
      const next = dist.get(current)! + edge.weight;
      if (next < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, next);
      }
    }
  }

  return Object.fromEntries(dist);
}`;

const CODE_PYTHON = `def dijkstra(graph: dict[str, list[tuple[str, int]]], start: str) -> dict[str, int]:
    dist = {node: float("inf") for node in graph}
    dist[start] = 0
    visited: set[str] = set()

    while len(visited) < len(graph):
        current = None
        for node, d in dist.items():
            if node not in visited and (current is None or d < dist[current]):
                current = node
        if current is None:
            break

        visited.add(current)
        for to, weight in graph[current]:
            nxt = dist[current] + weight
            if nxt < dist[to]:
                dist[to] = nxt

    return dist`;

const CODE_GO = `func dijkstra(graph map[string][]Edge, start string) map[string]int {
  dist := make(map[string]int, len(graph))
  for node := range graph {
    // 未確定の距離は math.MaxInt を∞の代用として置く
    dist[node] = math.MaxInt
  }
  dist[start] = 0
  visited := make(map[string]bool, len(graph))

  for len(visited) < len(graph) {
    current := ""
    best := math.MaxInt
    for node, d := range dist {
      if !visited[node] && d < best {
        current, best = node, d
      }
    }
    if current == "" {
      break
    }

    visited[current] = true
    for _, edge := range graph[current] {
      next := dist[current] + edge.Weight
      if next < dist[edge.To] {
        dist[edge.To] = next
      }
    }
  }

  return dist
}`;

interface ParsedGraph {
  nodes: string[];
  edges: { from: string; to: string; weight: number }[];
  start: string;
}

function parse(raw: string): ParsedGraph {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('「辺の列 | 始点」の形で入力してください。例: A-B:4, A-C:2 | A');
  }

  const edgeText = parts[0].trim();
  const start = parts[1].trim();
  if (!edgeText) throw new InputError('辺を 1 本以上入力してください。');
  if (!/^[A-Z]$/.test(start)) throw new InputError('始点は A〜Z の 1 文字で指定してください。');

  const nodes: string[] = [];
  const edges: { from: string; to: string; weight: number }[] = [];
  const seenPairs = new Set<string>();

  for (const chunk of edgeText.split(',')) {
    const text = chunk.trim();
    const match = /^([A-Z])-([A-Z]):([0-9]{1,3})$/.exec(text);
    if (!match) {
      throw new InputError(
        `辺「${text}」を読めません。「A-B:4」のように 頂点-頂点:重み で書いてください。`,
      );
    }
    const [, from, to, weightText] = match;
    if (from === to) throw new InputError(`辺「${text}」が自分自身につながっています。`);
    const weight = Number(weightText);
    if (weight < 1 || weight > 20) throw new InputError('重みは 1〜20 にしてください。');

    const key = [from, to].sort().join('-');
    if (seenPairs.has(key)) throw new InputError(`頂点 ${from} と ${to} の辺が重複しています。`);
    seenPairs.add(key);

    for (const node of [from, to]) {
      if (!nodes.includes(node)) nodes.push(node);
    }
    edges.push({ from, to, weight });
  }

  if (nodes.length > 6) throw new InputError('図で追えるように、頂点は 6 個以下にしてください。');
  if (edges.length > 8) throw new InputError('図で追えるように、辺は 8 本以下にしてください。');
  if (!nodes.includes(start)) throw new InputError(`始点 ${start} は辺に現れません。`);

  return { nodes, edges, start };
}

const fmt = (value: number | undefined) => (value === undefined || value === Infinity ? '∞' : String(value));

export const dijkstraLesson: Lesson = {
  id: 'dijkstra',
  plate: 37,
  title: '重みつき最短経路を確定させる',
  pattern: 'Dijkstra — 最小の未確定を選ぶ',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '未確定の頂点のうち距離が最小のものを確定し、その頂点から伸びる辺で距離を更新する。確定済みは二度と緩まない。',
  tags: ['最短経路', '貪欲法', '重みつきグラフ'],
  problem:
    '重みが正の無向グラフと始点が与えられる。始点から各頂点までの最短距離を求めよ。到達できない頂点は ∞ とする。頂点は 1 文字、辺は「A-B:4」の形式で書く。',
  inputSpec: '辺の列 | 始点（例: A-B:4, A-C:2, B-C:1 | A）',
  outputSpec: '各頂点の最短距離を「頂点: 距離」で、頂点の登場順に',
  constraints: [
    '頂点は 2〜6 個、辺は 1〜8 本',
    '重みは 1〜20 の整数',
    '辺は無向。自己ループと重複辺は無し',
    '始点は辺に現れる頂点',
  ],
  applicability: [
    '辺の重みがすべて非負（0 を含んでもよい）',
    '「次に確定する頂点は、未確定の中で距離が最小のもの」と言える',
    '確定した頂点への最短距離は、以降の更新で変わらない',
  ],
  counterexamples: [
    '負の重みがあると、確定済みの距離が後から縮むことがある（Bellman–Ford などが必要）',
    '「辺の本数が最小の経路」を求めたいなら、重みを無視して BFS でよい',
    '全頂点間の最短距離が必要なら、1 頂点ずつ Dijkstra を回すより Floyd–Warshall が素直',
  ],
  insight:
    '未確定の中で距離が最小の頂点 u を選ぶ。負の辺が無いので、u を経由して他の頂点へ行くより短い経路は存在しない。だから u の距離はその場で確定でき、以降は u から伸びる辺だけを見ればよい。',
  pitfalls: [
    '「最小の未確定」を選ぶとき、確定済みを候補に残すと距離が縮まないままループする',
    '更新は「今の距離 + 辺の重み」と「相手の距離」の比較。今の距離を足し忘れると辺の重みだけになる',
    '到達できない頂点を 0 や -1 で初期化すると、最短距離と区別できなくなる。∞ のまま残す',
    '本図版は頂点を線形に走査して最小を選ぶ（O(V²)）。ヒープを使う実装は O((V+E) log V)',
  ],
  complexity: {
    time: 'O(V² + E)（線形の最小選択）',
    space: 'O(V)',
    note: '二分ヒープなら O((V+E) log V)。密なグラフでは O(V²) も実用的。',
  },
  bruteForce: {
    name: 'すべての経路を列挙して最短を選ぶ',
    time: '指数時間',
    space: 'O(V)',
    description: '単純経路の数はグラフの形で爆発する。同じ頂点に着く経路を何度も数え直すことになる。',
  },
  defaultInput: 'A-B:4, A-C:2, B-C:1, C-D:8, B-D:5 | A',
  presets: [
    { label: '三角の近道', input: 'A-B:10, A-C:1, C-B:2 | A' },
    { label: '一直線', input: 'A-B:1, B-C:1, A-C:5 | A' },
    { label: '始点を変える', input: 'A-B:4, A-C:2, B-C:1 | C' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { nodes, edges, start } = parse(raw);
    const adjacency = new Map<string, { to: string; weight: number }[]>();
    for (const node of nodes) adjacency.set(node, []);
    for (const edge of edges) {
      adjacency.get(edge.from)?.push({ to: edge.to, weight: edge.weight });
      adjacency.get(edge.to)?.push({ to: edge.from, weight: edge.weight });
    }

    const dist = new Map<string, number>();
    for (const node of nodes) dist.set(node, Infinity);

    const builder = new TraceBuilder();

    const frame = (
      caption: string,
      current: string | null,
      visited: Set<string>,
      highlight: { from: string; to: string } | null,
    ) => {
      const marks: { row: number; col: number; tone: 'active' | 'done' }[] = [];
      nodes.forEach((node, row) => {
        if (node === current) marks.push({ row, col: 1, tone: 'active' });
        else if (visited.has(node)) marks.push({ row, col: 1, tone: 'done' });
      });
      return {
      graph: buildGraph(
        nodes.map((id) => ({
          id,
          tone: id === current ? ('active' as const) : visited.has(id) ? ('done' as const) : undefined,
          badge: fmt(dist.get(id)),
        })),
        edges.map((edge) => ({
          from: edge.from,
          to: edge.to,
          label: edge.weight,
          tone:
            highlight &&
            ((highlight.from === edge.from && highlight.to === edge.to) ||
              (highlight.from === edge.to && highlight.to === edge.from))
              ? ('compare' as const)
              : undefined,
        })),
        { layout: 'circle', width: 520, height: 250, undirected: true },
      ),
      table: table(
        nodes.map((node) => [node, fmt(dist.get(node)), visited.has(node) ? '確定' : '未確定']),
        {
          label: 'dist（始点からの最短距離）',
          colLabels: ['頂点', '距離', '状態'],
          rowLabels: nodes.map((node) => (node === current ? '▶' : '')),
          cellWidth: 96,
          marks,
        },
      ),
      caption,
      };
    };


    builder.push(2, 'すべての頂点の距離を ∞ で用意する', frame('初期化', null, new Set(), null), {
      vars: vars(['始点', start]),
    });
    for (const node of nodes) {
      builder.push(4, `${node} の距離を ∞ にする`, frame(`${node} はまだ到達未知`, null, new Set(), null), {
        vars: vars([`dist[${node}]`, '∞']),
      });
    }
    dist.set(start, 0);
    builder.push(6, `始点 ${start} だけ 0`, frame('始点の距離は 0', start, new Set(), null), {
      vars: vars([`dist[${start}]`, 0, 'done']),
    });
    builder.push(7, '確定済みの集合は空', frame('未確定の中から最小を選ぶ', null, new Set(), null), {
      vars: vars(['visited', '空']),
    });

    const visited = new Set<string>();
    let guard = 0;

    while (visited.size < nodes.length && guard++ < 20) {
      builder.push(9, `未確定が ${nodes.length - visited.size} 個残っている`, frame('ループの先頭', null, visited, null), {
        vars: vars(['visited.size', visited.size]),
      });

      let current: string | null = null;
      builder.push(10, '候補をまだ選んでいない', frame('最小の距離を探す', null, visited, null), {
        vars: vars(['current', 'なし']),
      });

      for (const [node, distance] of dist) {
        if (visited.has(node)) continue;
        if (current === null || distance < (dist.get(current) ?? Infinity)) {
          builder.push(
            12,
            `${node} は距離 ${fmt(distance)}。今の候補より小さい`,
            frame(`最小候補を ${node} に更新`, current, visited, null),
            { vars: vars(['node', node], ['distance', fmt(distance), 'compare']) },
          );
          current = node;
        }
      }

      if (current === null) {
        builder.push(16, '未確定が無いので抜ける', frame('確定できる頂点が無い', null, visited, null), {});
        break;
      }
      const chosen: string = current;

      builder.push(13, `${chosen} を最小として選ぶ（距離 ${fmt(dist.get(chosen))}）`, frame(`${chosen} の距離が確定`, chosen, visited, null), {
        vars: vars(['current', chosen, 'active']),
      });

      visited.add(chosen);
      builder.push(18, `${chosen} を確定済みにする`, frame(`${chosen} はもう更新しない`, chosen, visited, null), {
        vars: vars(['visited', [...visited].join(' '), 'done']),
      });

      for (const edge of adjacency.get(chosen) ?? []) {
        const next = (dist.get(chosen) ?? Infinity) + edge.weight;
        builder.push(
          20,
          `${chosen} から ${edge.to} へ: ${fmt(dist.get(chosen))} + ${edge.weight} = ${next}`,
          frame(`${chosen} から伸びる辺を緩和`, chosen, visited, { from: chosen, to: edge.to }),
          { vars: vars(['next', next]) },
        );
        if (next < (dist.get(edge.to) ?? Infinity)) {
          dist.set(edge.to, next);
          builder.push(
            22,
            `dist[${edge.to}] を ${next} に更新`,
            frame(`${edge.to} が近くなった`, chosen, visited, { from: chosen, to: edge.to }),
            { vars: vars([`dist[${edge.to}]`, next, 'done']) },
          );
        } else {
          builder.push(21, `dist[${edge.to}] は ${fmt(dist.get(edge.to))} のまま`, frame('遠回りなので更新しない', chosen, visited, { from: chosen, to: edge.to }), {
            vars: vars([`dist[${edge.to}]`, fmt(dist.get(edge.to)), 'muted']),
          });
        }
      }
    }

    builder.push(27, '確定した距離を返す', frame('全頂点の距離が確定', null, visited, null), {
      vars: vars(['答え', nodes.map((node) => `${node}: ${fmt(dist.get(node))}`).join(', '), 'done']),
    });

    return builder.done(nodes.map((node) => `${node}: ${fmt(dist.get(node))}`).join(', '));
  },
  cases: [
    { label: '基本', input: 'A-B:4, A-C:2, B-C:1, C-D:8, B-D:5 | A', expect: 'A: 0, B: 3, C: 2, D: 8' },
    { label: '辺 1 本', input: 'A-B:7 | A', expect: 'A: 0, B: 7' },
    { label: '近道', input: 'A-B:10, A-C:1, C-B:2 | A', expect: 'A: 0, B: 3, C: 1' },
    { label: '一直線', input: 'A-B:1, B-C:1, A-C:5 | A', expect: 'A: 0, B: 1, C: 2' },
    { label: '始点を変える', input: 'A-B:2 | B', expect: 'A: 2, B: 0' },
  ],
  related: ['shortest-path-bfs', 'union-find'],
};
