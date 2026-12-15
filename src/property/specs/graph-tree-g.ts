import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual } from '../helpers';

type HeapValue = number | null;

const heapTreeRaw: fc.Arbitrary<string> = fc.integer({ min: 1, max: 12 }).chain((length) =>
  fc
    .array(fc.oneof(fc.integer({ min: 0, max: 9 }), fc.constant(null as HeapValue)), {
      minLength: length,
      maxLength: length,
    })
    .map((values) => {
      if (values[0] === null) values[0] = 0;
      return values.map((value) => (value === null ? 'null' : String(value))).join(', ');
    }),
);

function heapValues(raw: string): HeapValue[] {
  return raw.split(',').map((token) => (token.trim() === 'null' ? null : Number(token.trim())));
}

function preorderRef(values: readonly HeapValue[]): number[] {
  const order: number[] = [];
  const visit = (index: number) => {
    if (index >= values.length || values[index] === null) return;
    order.push(values[index]!);
    visit(index * 2 + 1);
    visit(index * 2 + 2);
  };
  visit(0);
  return order;
}

function levelRef(values: readonly HeapValue[]): number[][] {
  const rows: number[][] = [];
  const queue: Array<[number, number]> = [[0, 0]];
  while (queue.length > 0) {
    const [index, depth] = queue.shift()!;
    if (index >= values.length || values[index] === null) continue;
    while (rows.length <= depth) rows.push([]);
    rows[depth].push(values[index]!);
    queue.push([index * 2 + 1, depth + 1], [index * 2 + 2, depth + 1]);
  }
  return rows;
}

const trieRaw: fc.Arbitrary<string> = fc
  .tuple(
    fc.uniqueArray(fc.array(fc.constantFrom('a', 'b', 'c', 'd'), { minLength: 1, maxLength: 5 }).map((chars) => chars.join('')), {
      minLength: 1,
      maxLength: 8,
    }),
    fc.array(fc.constantFrom('a', 'b', 'c', 'd'), { minLength: 1, maxLength: 3 }).map((chars) => chars.join('')),
  )
  .map(([words, prefix]) => `${words.join(', ')} | ${prefix}`);

const LETTERS = 'ABCDEF';

function letterSubset(minLength: number, maxLength: number): fc.Arbitrary<string[]> {
  return fc.uniqueArray(fc.constantFrom(...LETTERS.split('')), { minLength, maxLength }).map((nodes) =>
    [...nodes].sort(),
  );
}

const dijkstraRaw: fc.Arbitrary<string> = letterSubset(2, 6).chain((nodes) => {
  const pairs: [string, string][] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) pairs.push([nodes[i], nodes[j]]);
  }
  pairs.splice(8);
  return fc
    .array(fc.option(fc.integer({ min: 1, max: 20 }), { nil: null }), {
      minLength: pairs.length,
      maxLength: pairs.length,
    })
    .chain((weights) => {
      const edges: [string, string, number][] = [];
      pairs.forEach((pair, index) => {
        const weight = weights[index];
        if (weight !== null) edges.push([pair[0], pair[1], weight]);
      });
      if (edges.length === 0) edges.push([nodes[0], nodes[1], 5]);
      const used = Array.from(new Set(edges.flatMap(([a, b]) => [a, b])));
      return fc.constantFrom(...used).map((start) => {
        const edgeText = [...edges]
          .sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))
          .map(([a, b, w]) => `${a}-${b}:${w}`)
          .join(', ');
        return `${edgeText} | ${start}`;
      });
    });
});

function dijkstraRef(raw: string): string {
  const [edgePart, start] = raw.split('|').map((part) => part.trim());
  const edges: [string, string, number][] = edgePart.split(',').map((chunk) => {
    const [pair, weight] = chunk.trim().split(':');
    const [a, b] = pair.split('-');
    return [a.trim(), b.trim(), Number(weight.trim())];
  });
  const nodes: string[] = [];
  for (const [a, b] of edges) {
    if (!nodes.includes(a)) nodes.push(a);
    if (!nodes.includes(b)) nodes.push(b);
  }
  const graph = new Map<string, Array<[string, number]>>();
  for (const node of nodes) graph.set(node, []);
  for (const [a, b, w] of edges) {
    graph.get(a)!.push([b, w]);
    graph.get(b)!.push([a, w]);
  }
  const distance = new Map<string, number>();
  for (const node of nodes) distance.set(node, Infinity);
  distance.set(start, 0);
  const visited = new Set<string>();
  while (visited.size < nodes.length) {
    let best: string | null = null;
    let bestDistance = Infinity;
    for (const node of nodes) {
      if (!visited.has(node) && distance.get(node)! < bestDistance) {
        best = node;
        bestDistance = distance.get(node)!;
      }
    }
    if (best === null) break;
    visited.add(best);
    for (const [next, weight] of graph.get(best)!) {
      const candidate = bestDistance + weight;
      if (candidate < distance.get(next)!) distance.set(next, candidate);
    }
  }
  return nodes
    .map((node) => `${node}: ${Number.isFinite(distance.get(node)!) ? distance.get(node) : '∞'}`)
    .join(', ');
}

function numberEdgeArb(
  minWeight: number,
  maxWeight: number,
  maxEdges: number,
): fc.Arbitrary<{ n: number; edges: [number, number, number][]; start: number }> {
  return fc.integer({ min: 2, max: 6 }).chain((n) => {
    const pairs: [number, number][] = [];
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) pairs.push([i, j]);
    }
    pairs.splice(maxEdges);
    return fc
      .array(fc.option(fc.integer({ min: minWeight, max: maxWeight }), { nil: null }), {
        minLength: pairs.length,
        maxLength: pairs.length,
      })
      .chain((weights) => {
        const edges: [number, number, number][] = [];
        pairs.forEach((pair, index) => {
          const weight = weights[index];
          if (weight !== null) edges.push([pair[0], pair[1], weight]);
        });
        if (edges.length === 0) edges.push([pairs[0][0], pairs[0][1], 1]);
        return fc.integer({ min: 0, max: n - 1 }).map((start) => ({ n, edges, start }));
      });
  });
}

const bellmanRaw: fc.Arbitrary<string> = numberEdgeArb(-20, 20, 12).map(
  ({ edges, start }) => `${start} | ${edges.map(([a, b, w]) => `${a}-${b}:${w}`).join(', ')}`,
);

function bellmanRef(raw: string): (number | null)[] {
  const [startPart, edgePart] = raw.split('|').map((part) => part.trim());
  const start = Number(startPart);
  const edges: [number, number, number][] = edgePart.split(',').map((chunk) => {
    const [pair, weight] = chunk.trim().split(':');
    const [a, b] = pair.split('-');
    return [Number(a.trim()), Number(b.trim()), Number(weight.trim())];
  });
  const n = Math.max(start, ...edges.flatMap(([a, b]) => [a, b])) + 1;
  const dist: number[] = Array<number>(n).fill(Infinity);
  dist[start] = 0;
  for (let round = 0; round < n - 1; round += 1) {
    for (const [a, b, w] of edges) {
      if (dist[a] !== Infinity && dist[a] + w < dist[b]) dist[b] = dist[a] + w;
    }
  }
  return dist.map((value) => (Number.isFinite(value) ? value : null));
}

const floydRaw: fc.Arbitrary<string> = numberEdgeArb(0, 20, 12)
  .filter(({ n }) => n <= 5)
  .map(({ n, edges }) => `${n} | ${edges.map(([a, b, w]) => `${a}-${b}:${w}`).join(', ')}`);

function floydRef(raw: string): (number | null)[][] {
  const [nPart, edgePart] = raw.split('|').map((part) => part.trim());
  const n = Number(nPart);
  const dist: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)),
  );
  if (edgePart.length > 0) {
    for (const chunk of edgePart.split(',')) {
      const [pair, weight] = chunk.trim().split(':');
      const [a, b] = pair.split('-');
      const w = Number(weight.trim());
      const x = Number(a.trim());
      const y = Number(b.trim());
      if (w < dist[x][y]) {
        dist[x][y] = w;
        dist[y][x] = w;
      }
    }
  }
  for (let k = 0; k < n; k += 1) {
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) dist[i][j] = dist[i][k] + dist[k][j];
      }
    }
  }
  return dist.map((row) => row.map((value) => (Number.isFinite(value) ? value : null)));
}

const gridRaw: fc.Arbitrary<string> = fc
  .integer({ min: 1, max: 4 })
  .chain((rows) =>
    fc
      .integer({ min: 1, max: 4 })
      .chain((cols) =>
        fc
          .array(
            fc.array(fc.constantFrom('0', '1'), { minLength: cols, maxLength: cols }).map((cells) => cells.join('')),
            { minLength: rows, maxLength: rows },
          )
          .map((lines) => lines.join('\n')),
      ),
  );

function islandCount(rows: string[]): number {
  const height = rows.length;
  const width = rows[0].length;
  const seen = Array.from({ length: height }, () => Array<boolean>(width).fill(false));
  let count = 0;
  const stack: Array<[number, number]> = [];
  for (let r = 0; r < height; r += 1) {
    for (let c = 0; c < width; c += 1) {
      if (rows[r][c] !== '1' || seen[r][c]) continue;
      count += 1;
      seen[r][c] = true;
      stack.push([r, c]);
      while (stack.length > 0) {
        const [cr, cc] = stack.pop()!;
        for (const [dr, dc] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr < 0 || nr >= height || nc < 0 || nc >= width) continue;
          if (rows[nr][nc] !== '1' || seen[nr][nc]) continue;
          seen[nr][nc] = true;
          stack.push([nr, nc]);
        }
      }
    }
  }
  return count;
}

const dagRaw: fc.Arbitrary<string> = letterSubset(2, 6).chain((nodes) => {
  const possible: [string, string][] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) possible.push([nodes[i], nodes[j]]);
  }
  return fc
    .array(fc.option(fc.integer({ min: -9, max: 9 }), { nil: null }), {
      minLength: 0,
      maxLength: Math.min(12, possible.length),
    })
    .chain((weights) => {
      const edges: [string, string, number][] = [];
      possible.slice(0, weights.length).forEach((pair, index) => {
        const weight = weights[index];
        if (weight !== null) edges.push([pair[0], pair[1], weight]);
      });
      if (edges.length === 0) edges.push([nodes[0], nodes[1], 1]);
      return fc
        .tuple(fc.constantFrom(...nodes), fc.constantFrom(...nodes))
        .filter(([src, dst]) => src !== dst)
        .map(([src, dst]) => `${edges.map(([a, b, w]) => `${a}->${b}:${w}`).join(',')} | ${src},${dst}`);
    });
});

function dagRef(raw: string): number | null {
  const [edgePart, pair] = raw.split('|').map((part) => part.trim());
  const [src, dst] = pair.split(',').map((part) => part.trim());
  const edges: [string, string, number][] = edgePart.split(',').map((chunk) => {
    const [arrow, weight] = chunk.trim().split(':');
    const [a, b] = arrow.split('->');
    return [a.trim(), b.trim(), Number(weight.trim())];
  });
  const nodes = Array.from(new Set([src, dst, ...edges.flatMap(([a, b]) => [a, b])])).sort();
  const dist = new Map<string, number>();
  for (const node of nodes) dist.set(node, -Infinity);
  dist.set(src, 0);
  for (const node of nodes) {
    const current = dist.get(node)!;
    if (current === -Infinity) continue;
    for (const [a, b, w] of edges) {
      if (a === node && current + w > dist.get(b)!) dist.set(b, current + w);
    }
  }
  const answer = dist.get(dst)!;
  return answer === -Infinity ? null : answer;
}

const multiSourceRaw: fc.Arbitrary<string> = fc
  .integer({ min: 1, max: 4 })
  .chain((rows) =>
    fc
      .integer({ min: 1, max: 4 })
      .chain((cols) =>
        fc
          .array(
            fc
              .array(fc.constantFrom('0', '1', '#'), { minLength: cols, maxLength: cols })
              .map((cells) => cells.join(' ')),
            { minLength: rows, maxLength: rows },
          )
          .map((lines) => lines.join('\n')),
      ),
  );

function multiSourceRef(raw: string): string[][] {
  const grid = raw.split('\n').map((line) => line.split(' '));
  const rows = grid.length;
  const cols = grid[0].length;
  const dist: number[][] = Array.from({ length: rows }, () => Array<number>(cols).fill(-1));
  const queue: Array<[number, number]> = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (grid[r][c] === '1') {
        dist[r][c] = 0;
        queue.push([r, c]);
      }
    }
  }
  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc] === '#' || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[cr][cc] + 1;
      queue.push([nr, nc]);
    }
  }
  return grid.map((row, r) => row.map((cell, c) => (cell === '#' ? '#' : String(dist[r][c]))));
}

const iterativeDfsRaw: fc.Arbitrary<string> = letterSubset(1, 5).chain((nodes) => {
  const pairs: [string, string][] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) pairs.push([nodes[i], nodes[j]]);
  }
  return fc
    .array(fc.constantFrom('yes', 'no'), { minLength: Math.min(1, pairs.length), maxLength: pairs.length })
    .chain((flags) => {
      const edges: [string, string][] = [];
      pairs.forEach((pair, index) => {
        if (flags[index] === 'yes') edges.push(pair);
      });
      return fc.constantFrom(...nodes).map((start) => `${start} | ${edges.map(([a, b]) => `${a}-${b}`).join(',')}`);
    });
});

function iterativeDfsRef(raw: string): string[] {
  const [start, edgePart] = raw.split('|').map((part) => part.trim());
  const nodes = new Set<string>([start]);
  const adj = new Map<string, string[]>();
  if (edgePart.length > 0) {
    for (const token of edgePart.split(',')) {
      const [a, b] = token.split('-');
      nodes.add(a);
      nodes.add(b);
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a)!.push(b);
      adj.get(b)!.push(a);
    }
  }
  const order: string[] = [];
  const visited = new Set<string>();
  const stack = [start];
  for (const node of nodes) {
    const list = adj.get(node) ?? [];
    list.sort((x, y) => y.localeCompare(x));
    adj.set(node, list);
  }
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    order.push(current);
    for (const next of adj.get(current) ?? []) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return order;
}

export const graphTreeG: PropertySpec[] = [
  {
    id: 'tree-dfs',
    property: 'ヒープ添字の木をたどる行きがけ順は null を飛ばす独立 DFS と一致する',
    raw: heapTreeRaw,
    check: ({ raw, actual }) => {
      assertEqual(actual, preorderRef(heapValues(raw)), '行きがけ順');
    },
  },
  {
    id: 'tree-level-order',
    property: '階層ごとの値の列は独立な幅優先探索の結果と一致する',
    raw: heapTreeRaw,
    check: ({ raw, actual }) => {
      assertEqual(actual, levelRef(heapValues(raw)), '階層ごとの列');
    },
  },
  {
    id: 'trie-prefix',
    property: '接頭辞で始まる単語の数は単語を全走査した startsWith の数と一致する',
    raw: trieRaw,
    check: ({ raw, actual }) => {
      const [wordPart, prefix] = raw.split('|').map((part) => part.trim());
      const words = wordPart.split(',').map((word) => word.trim());
      assertEqual(actual, words.filter((word) => word.startsWith(prefix)).length, '接頭辞で始まる単語の数');
    },
  },
  {
    id: 'dijkstra',
    property: '各頂点の最短距離は全走査のダイクストラで計算した結果と一致する',
    raw: dijkstraRaw,
    parseOutput: (output, raw) => {
      const expectedNodes = dijkstraNodeOrder(raw);
      const map = new Map<string, number | null>();
      for (const chunk of output.split(',')) {
        const [name, value] = chunk.split(':').map((part) => part.trim());
        map.set(name, value === '∞' ? null : Number(value));
      }
      return expectedNodes.map((node) => ({ node, distance: map.get(node) ?? null }));
    },
    check: ({ raw, actual }) => {
      const reference = dijkstraRef(raw);
      const expected = dijkstraNodeOrder(raw).map((node) => {
        const chunk = reference.split(', ').find((part) => part.startsWith(`${node}: `))!;
        const value = chunk.split(': ')[1];
        return { node, distance: value === '∞' ? null : Number(value) };
      });
      assertEqual(actual, expected, '最短距離');
    },
  },
  {
    id: 'bellman-ford',
    property: '全頂点の最短距離は辺を n-1 回緩和するベルマンフォードと一致し、未到達は ∞ になる',
    raw: bellmanRaw,
    check: ({ raw, actual }) => {
      assertEqual(actual, bellmanRef(raw), '最短距離');
    },
  },
  {
    id: 'floyd-warshall',
    property: '全頂点対の最短距離行列は三重ループのフロイド・ワーシャルと一致し、未到達は ∞ になる',
    raw: floydRaw,
    check: ({ raw, actual }) => {
      assertEqual(actual, floydRef(raw), '最短距離行列');
    },
  },
  {
    id: 'grid-islands',
    property: '島の数は 1 のマスを上下左右で塗りつぶして数えた連結成分の数と一致する',
    raw: gridRaw,
    parseOutput: (output) => Number(output),
    check: ({ raw, actual }) => {
      assertEqual(actual, islandCount(raw.split('\n')), '島の数');
    },
  },
  {
    id: 'dag-longest-path',
    property: 'DAG の最長経路長は全辺を緩和する独立 DP の結果と一致し、到達不能は unreachable になる',
    raw: dagRaw,
    check: ({ raw, actual }) => {
      assertEqual(actual, dagRef(raw), '最長経路長');
    },
  },
  {
    id: 'multi-source-bfs',
    property: '各マスの水源までの距離は複数始点の幅優先探索の結果と一致し、壁は #、到達不能は -1 になる',
    raw: multiSourceRaw,
    parseOutput: (output) =>
      output
        .split('\n')
        .map((line) => line.trim().split(/\s+/)),
    check: ({ raw, actual }) => {
      assertEqual(actual, multiSourceRef(raw), '距離グリッド');
    },
  },
  {
    id: 'iterative-dfs',
    property: 'スタックによる訪問順は隣接頂点を降順に積む独立シミュレーションと一致する',
    raw: iterativeDfsRaw,
    parseOutput: (output) => output.trim().split(/\s+/).filter(Boolean),
    check: ({ raw, actual }) => {
      assertEqual(actual, iterativeDfsRef(raw), '訪問順');
    },
  },
];

function dijkstraNodeOrder(raw: string): string[] {
  const [edgePart] = raw.split('|');
  const nodes: string[] = [];
  for (const chunk of edgePart.split(',')) {
    const [pair] = chunk.trim().split(':');
    for (const node of pair.split('-').map((part) => part.trim())) {
      if (!nodes.includes(node)) nodes.push(node);
    }
  }
  return nodes;
}
