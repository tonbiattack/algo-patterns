/**
 * グラフ（数値頂点・文字頂点）を扱う教材の実行照合アダプタ（第 5 弾）。
 *
 * 入力は「辺の列（`0-1:4` / `A->B:2`）＋始点・頂点数」の形が多い。
 * `expect` は教材の表示文字列（`0, 4, 2, 5` など）を解析する。
 */
const int = (raw) => Number(raw.trim());
const nums = (raw) =>
  raw
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);
const split = (raw) => raw.split('|').map((part) => part.trim());
const lines = (raw) => raw.split('\n').map((line) => line.trim());

/** 数値頂点の辺 `0-1:4` を `[from, to, weight]` に。 */
const numericEdges = (raw) => {
  const text = raw.trim();
  if (text === '') return [];
  return text
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const [pair, weight] = token.split(':');
      const [a, b] = pair.split('-').map((value) => Number(value.trim()));
      return [a, b, Number(weight.trim())];
    });
};

/** 文字頂点の辺 `A-B` / `A->B:2` を `[from, to]` または `[from, to, w]` に。 */
const textEdges = (raw) => {
  const text = raw.trim();
  if (text === '') return [];
  return text
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const arrow = token.includes('->') ? '->' : '-';
      const [pair, weight] = token.split(':');
      const [a, b] = pair.split(arrow).map((value) => value.trim());
      return weight === undefined ? [a, b] : [a, b, Number(weight.trim())];
    });
};

const uniqueNodes = (edges) => [...new Set(edges.flatMap(([a, b]) => [a, b]))].sort();

export default {
  'bellman-ford': {
    fn: 'bellmanFord',
    args: (raw) => {
      const [start, edgePart] = split(raw);
      const edges = numericEdges(edgePart);
      return [int(start), Math.max(0, ...edges.flatMap(([a, b]) => [a, b])) + 1, edges];
    },
    expect: (output) =>
      output
        .split(',')
        .map((token) => (token.trim() === '∞' ? null : Number(token.trim()))),
  },
  'floyd-warshall': {
    fn: 'floydWarshall',
    args: (raw) => {
      const [n, edgePart] = split(raw);
      return [int(n), numericEdges(edgePart)];
    },
    expect: (output) =>
      output.split('|').map((row) =>
        row
          .split(',')
          .map((token) => (token.trim() === '∞' ? null : Number(token.trim()))),
      ),
  },
  prim: {
    fn: 'prim',
    args: (raw) => {
      const [n, edgePart] = split(raw);
      return [int(n), numericEdges(edgePart)];
    },
    expect: (output) => (output.startsWith('disconnected') ? null : Number(output)),
  },
  kruskal: {
    fn: 'kruskal',
    args: (raw) => {
      const [n, edgePart] = split(raw);
      return [int(n), numericEdges(edgePart)];
    },
    expect: (output) => (output.includes('非連結') ? -1 : Number(output)),
  },
  'zero-one-bfs': {
    fn: 'zeroOneBfs',
    args: (raw) => {
      const [start, edgePart] = split(raw);
      const edges = numericEdges(edgePart);
      const n = Math.max(0, ...edges.flatMap(([a, b]) => [a, b])) + 1;
      return [int(start), n, edges];
    },
    expect: (output) => nums(output),
  },
  'multi-source-bfs': {
    fn: 'nearestSource',
    // 教材の関数は 0=水源 / -1=空 / -2=壁 を受ける。入力は 1=水源 / 0=空 / #=壁。
    args: (raw) => [
      lines(raw).map((line) =>
        line
          .split(/\s+/)
          .map((cell) => (cell === '#' ? -2 : Number(cell) === 1 ? 0 : -1)),
      ),
    ],
    normalize: (value) => value.map((row) => row.map((cell) => (cell === -2 ? '#' : cell))),
    expect: (output) =>
      output
        .split('\n')
        .map((line) =>
          line
            .trim()
            .split(/\s+/)
            .map((cell) => (cell === '#' ? '#' : Number(cell))),
        ),
  },
  'iterative-dfs': {
    fn: 'iterativeDFS',
    args: (raw) => {
      const [start, edgePart] = split(raw);
      const edges = textEdges(edgePart);
      return [uniqueNodes(edges), edges, start];
    },
    expect: (output) => output.trim().split(/\s+/),
  },
  'interval-cover': {
    fn: 'minIntervalCover',
    args: (raw) => {
      const [target, clipPart] = split(raw);
      const toRange = (token) => token.split('-').map((v) => Number(v.trim()));
      return [toRange(target), clipPart.split(',').map((t) => toRange(t.trim()))];
    },
    expect: (output) => Number(output),
  },
  'directed-cycle-detect': {
    fn: 'hasCycle',
    args: (raw) => {
      const edges = textEdges(raw);
      return [uniqueNodes(edges), edges];
    },
    expect: (output) => output.trim() === 'true',
  },
  'euler-tour': {
    fn: 'eulerTour',
    args: (raw) => {
      const values = raw
        .split(',')
        .map((token) => token.trim())
        .map((token) => (token === 'null' ? null : Number(token)));
      const nodes = values.map((value, index) =>
        value === null ? null : { val: value, left: null, right: null },
      );
      for (let i = 0; i < nodes.length; i += 1) {
        if (nodes[i] === null) continue;
        nodes[i].left = nodes[2 * i + 1] ?? null;
        nodes[i].right = nodes[2 * i + 2] ?? null;
      }
      return [nodes[0] ?? null];
    },
    expect: (output) => nums(output),
  },
  'dag-longest-path': {
    fn: 'longestPathDAG',
    // Go 版は (int, bool) の 2 値を返すため、単一戻り値前提のハーネスでは比較できない。
    languages: ['ts', 'python'],
    args: (raw, lang) => {
      const [edgePart, pair] = split(raw);
      const triples = textEdges(edgePart);
      // Python の教材はタプルを分解して受け取る。TS/Go は構造体。
      const edges =
        lang === 'go' || lang === 'python'
          ? triples
          : triples.map(([from, to, w]) => ({ from, to, w }));
      const [src, dst] = pair.split(',').map((s) => s.trim());
      return [uniqueNodes(triples), edges, src, dst];
    },
    expect: (output) => (output.trim() === 'unreachable' ? null : Number(output)),
  },
};

