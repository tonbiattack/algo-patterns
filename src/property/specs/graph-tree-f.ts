import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue } from '../helpers';

interface WEdge {
  a: number;
  b: number;
  w: number;
}

function parseRaw(raw: string): { head: number; edges: WEdge[] } {
  const [headPart = '', edgePart = ''] = raw.split('|');
  const head = Number(headPart.trim());
  const tokens = edgePart
    .trim()
    .split(/[,\s]+/)
    .map((token) => token.trim())
    .filter(Boolean);
  const edges: WEdge[] = tokens.map((token) => {
    const match = token.match(/^(\d+)-(\d+)(?::(\d+))?$/);
    if (!match) throw new Error(`辺として読めない: ${token}`);
    const a = Number(match[1]);
    const b = Number(match[2]);
    return { a: Math.min(a, b), b: Math.max(a, b), w: match[3] ? Number(match[3]) : 0 };
  });
  return { head, edges };
}

function componentCount(n: number, edges: ReadonlyArray<{ a: number; b: number }>): number {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let count = n;
  for (const edge of edges) {
    const ra = find(edge.a);
    const rb = find(edge.b);
    if (ra !== rb) {
      parent[ra] = rb;
      count -= 1;
    }
  }
  return count;
}

function adjacency(n: number, edges: ReadonlyArray<{ a: number; b: number }>): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const edge of edges) {
    adj[edge.a].push(edge.b);
    adj[edge.b].push(edge.a);
  }
  return adj;
}

function bfsDistances(start: number, n: number, edges: ReadonlyArray<{ a: number; b: number }>): number[] {
  const adj = adjacency(n, edges);
  const dist = Array<number>(n).fill(-1);
  if (start >= n) return dist;
  dist[start] = 0;
  const queue = [start];
  for (let head = 0; head < queue.length; head += 1) {
    const cur = queue[head];
    for (const next of adj[cur]) {
      if (dist[next] === -1) {
        dist[next] = dist[cur] + 1;
        queue.push(next);
      }
    }
  }
  return dist;
}

function zeroOneDistances(start: number, n: number, edges: ReadonlyArray<WEdge>): number[] {
  const adj: Array<Array<[number, number]>> = Array.from({ length: n }, () => []);
  for (const edge of edges) {
    adj[edge.a].push([edge.b, edge.w]);
    adj[edge.b].push([edge.a, edge.w]);
  }
  const dist = Array<number>(n).fill(Infinity);
  if (start < n) dist[start] = 0;
  const used = Array<boolean>(n).fill(false);
  for (let step = 0; step < n; step += 1) {
    let best = -1;
    for (let v = 0; v < n; v += 1) {
      if (!used[v] && dist[v] < Infinity && (best === -1 || dist[v] < dist[best])) best = v;
    }
    if (best === -1) break;
    used[best] = true;
    for (const [to, weight] of adj[best]) {
      if (dist[best] + weight < dist[to]) dist[to] = dist[best] + weight;
    }
  }
  return dist.map((value) => (value === Infinity ? -1 : value));
}

function primRef(n: number, edges: ReadonlyArray<WEdge>): { total: number; connected: boolean } {
  const key = Array<number>(n).fill(Infinity);
  const used = Array<boolean>(n).fill(false);
  if (n > 0) key[0] = 0;
  let total = 0;
  for (let step = 0; step < n; step += 1) {
    let best = -1;
    for (let v = 0; v < n; v += 1) {
      if (!used[v] && key[v] < Infinity && (best === -1 || key[v] < key[best])) best = v;
    }
    if (best === -1) break;
    used[best] = true;
    total += key[best];
    for (const edge of edges) {
      if (edge.a === best && !used[edge.b] && edge.w < key[edge.b]) key[edge.b] = edge.w;
      if (edge.b === best && !used[edge.a] && edge.w < key[edge.a]) key[edge.a] = edge.w;
    }
  }
  return { total, connected: used.every(Boolean) };
}

function kruskalRef(n: number, edges: ReadonlyArray<WEdge>): { total: number; connected: boolean } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let total = 0;
  let used = 0;
  for (const edge of [...edges].sort((x, y) => x.w - y.w)) {
    const ra = find(edge.a);
    const rb = find(edge.b);
    if (ra !== rb) {
      parent[ra] = rb;
      total += edge.w;
      used += 1;
    }
  }
  return { total, connected: n > 0 && used === n - 1 };
}

const LETTERS = 'ABCDEF';

const directedLetterInput: fc.Arbitrary<string> = fc
  .integer({ min: 2, max: 6 })
  .chain((count) =>
    fc
      .uniqueArray(
        fc.tuple(fc.integer({ min: 0, max: count - 1 }), fc.integer({ min: 0, max: count - 1 })).filter(([a, b]) => a !== b),
        { minLength: 1, maxLength: 10, selector: ([a, b]) => `${a}->${b}` },
      )
      .map((edges) => edges.map(([a, b]) => `${LETTERS[a]}->${LETTERS[b]}`).join(', ')),
  );

const undirectedLetterInput: fc.Arbitrary<string> = fc
  .integer({ min: 2, max: 6 })
  .chain((count) =>
    fc
      .uniqueArray(
        fc
          .tuple(fc.integer({ min: 0, max: count - 1 }), fc.integer({ min: 0, max: count - 1 }))
          .filter(([a, b]) => a !== b)
          .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number]),
        { minLength: 1, maxLength: 10, selector: ([a, b]) => `${a}-${b}` },
      )
      .map((edges) => edges.map(([a, b]) => `${LETTERS[a]}-${LETTERS[b]}`).join(', ')),
  );

function weightedGraphInput(weight: fc.Arbitrary<number>): fc.Arbitrary<string> {
  return fc
    .integer({ min: 1, max: 7 })
    .chain((n) => {
      const edgesArb =
        n === 1
          ? fc.constant([] as WEdge[])
          : fc.uniqueArray(
              fc
                .tuple(fc.integer({ min: 0, max: n - 1 }), fc.integer({ min: 0, max: n - 1 }), weight)
                .filter(([a, b]) => a !== b)
                .map(([a, b, w]) => ({ a: Math.min(a, b), b: Math.max(a, b), w })),
              { maxLength: Math.min(12, (n * (n - 1)) / 2), selector: (edge) => `${edge.a}-${edge.b}` },
            );
      return fc.tuple(fc.constant(n), edgesArb).map(([count, edges]) => {
        const body = edges.map((edge) => `${edge.a}-${edge.b}:${edge.w}`).join(', ');
        return `${count} |${body ? ` ${body}` : ''}`;
      });
    });
}

function simpleGraphInput(startStyle: boolean): fc.Arbitrary<string> {
  return fc
    .integer({ min: 1, max: 7 })
    .chain((n) => {
      const edgesArb =
        n === 1
          ? fc.constant([] as Array<[number, number]>)
          : fc.uniqueArray(
              fc
                .tuple(fc.integer({ min: 0, max: n - 1 }), fc.integer({ min: 0, max: n - 1 }))
                .filter(([a, b]) => a !== b)
                .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number]),
              { maxLength: Math.min(12, (n * (n - 1)) / 2), selector: ([a, b]) => `${a}-${b}` },
            );
      return fc.tuple(fc.constant(n), edgesArb).map(([count, edges]) => {
        const body = edges.map(([a, b]) => `${a}-${b}`).join(', ');
        const head = startStyle ? 0 : count;
        return `${head} |${body ? ` ${body}` : ''}`;
      });
    });
}

function parseLetterEdges(raw: string, directed: boolean): { nodes: string[]; edges: Array<[string, string]> } {
  const nodes: string[] = [];
  const edges: Array<[string, string]> = [];
  const see = (node: string) => {
    if (!nodes.includes(node)) nodes.push(node);
  };
  for (const token of raw.split(/[,\s]+/).map((part) => part.trim()).filter(Boolean)) {
    const match = directed ? token.match(/^([A-F])->([A-F])$/) : token.match(/^([A-F])-([A-F])$/);
    if (!match) throw new Error(`辺として読めない: ${token}`);
    const from = match[1];
    const to = match[2];
    see(from);
    see(to);
    edges.push([from, to]);
  }
  return { nodes, edges };
}

function topoIsValid(nodes: readonly string[], edges: ReadonlyArray<[string, string]>, order: readonly string[]): boolean {
  if (order.length !== nodes.length) return false;
  if (new Set(order).size !== nodes.length) return false;
  if (!nodes.every((node) => order.includes(node))) return false;
  const position = new Map(order.map((node, index) => [node, index]));
  return edges.every(([from, to]) => (position.get(from) ?? 0) < (position.get(to) ?? 0));
}

function hasCycle(nodes: readonly string[], edges: ReadonlyArray<[string, string]>): boolean {
  const indeg = new Map(nodes.map((node) => [node, 0]));
  const adj = new Map<string, string[]>(nodes.map((node) => [node, []]));
  for (const [from, to] of edges) {
    adj.get(from)?.push(to);
    indeg.set(to, (indeg.get(to) ?? 0) + 1);
  }
  const queue = nodes.filter((node) => indeg.get(node) === 0);
  let seen = 0;
  for (let head = 0; head < queue.length; head += 1) {
    seen += 1;
    for (const next of adj.get(queue[head]) ?? []) {
      const left = (indeg.get(next) ?? 0) - 1;
      indeg.set(next, left);
      if (left === 0) queue.push(next);
    }
  }
  return seen !== nodes.length;
}

function sccRef(nodes: readonly string[], edges: ReadonlyArray<[string, string]>): string[][] {
  const index = new Map(nodes.map((node, i) => [node, i]));
  const reach: boolean[][] = Array.from({ length: nodes.length }, (_, i) =>
    Array.from({ length: nodes.length }, (_, j) => i === j),
  );
  for (const [from, to] of edges) {
    reach[index.get(from) ?? 0][index.get(to) ?? 0] = true;
  }
  for (let k = 0; k < nodes.length; k += 1) {
    for (let i = 0; i < nodes.length; i += 1) {
      if (!reach[i][k]) continue;
      for (let j = 0; j < nodes.length; j += 1) {
        if (reach[k][j]) reach[i][j] = true;
      }
    }
  }
  const used = new Set<number>();
  const groups: string[][] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    if (used.has(i)) continue;
    const group: string[] = [];
    for (let j = 0; j < nodes.length; j += 1) {
      if (reach[i][j] && reach[j][i]) {
        used.add(j);
        group.push(nodes[j]);
      }
    }
    groups.push(group.sort());
  }
  return groups.sort((a, b) => a.join(',').localeCompare(b.join(',')));
}

function bridgesRef(nodes: readonly string[], edges: ReadonlyArray<[string, string]>): string[] {
  const result: string[] = [];
  for (let removed = 0; removed < edges.length; removed += 1) {
    const index = new Map(nodes.map((node, i) => [node, i]));
    const kept = edges.filter((_, i) => i !== removed).map(([from, to]) => [index.get(from) ?? 0, index.get(to) ?? 0] as [number, number]);
    const adj = adjacency(nodes.length, kept.map(([a, b]) => ({ a, b })));
    const [from, to] = edges[removed];
    const startIdx = index.get(from) ?? 0;
    const targetIdx = index.get(to) ?? 0;
    const seen = Array<boolean>(nodes.length).fill(false);
    const queue = [startIdx];
    seen[startIdx] = true;
    for (let head = 0; head < queue.length; head += 1) {
      for (const next of adj[queue[head]]) {
        if (!seen[next]) {
          seen[next] = true;
          queue.push(next);
        }
      }
    }
    if (!seen[targetIdx]) {
      result.push([from, to].sort().join('-'));
    }
  }
  return result.sort();
}

function articulationRef(nodes: readonly string[], edges: ReadonlyArray<[string, string]>): string[] {
  const index = new Map(nodes.map((node, i) => [node, i]));
  const baseEdges = edges.map(([from, to]) => ({ a: index.get(from) ?? 0, b: index.get(to) ?? 0 }));
  const total = componentCount(nodes.length, baseEdges);
  const result: string[] = [];
  for (let removed = 0; removed < nodes.length; removed += 1) {
    const keptNodes = nodes.filter((_, i) => i !== removed);
    const local = new Map(keptNodes.map((node, i) => [node, i]));
    const keptEdges = edges
      .filter(([from, to]) => from !== nodes[removed] && to !== nodes[removed])
      .map(([from, to]) => ({ a: local.get(from) ?? 0, b: local.get(to) ?? 0 }));
    if (componentCount(keptNodes.length, keptEdges) > total) result.push(nodes[removed]);
  }
  return result.sort();
}

const simpleGraph: fc.Arbitrary<string> = simpleGraphInput(false);
const startGraph: fc.Arbitrary<string> = simpleGraphInput(true);
const weightedGraph: fc.Arbitrary<string> = weightedGraphInput(fc.integer({ min: 1, max: 9 }));
const binaryWeightGraph: fc.Arbitrary<string> = weightedGraphInput(fc.integer({ min: 0, max: 1 }));

function vertexCountByEdges(edges: ReadonlyArray<WEdge>, start: number): number {
  return Math.max(start, ...edges.flatMap((edge) => [edge.a, edge.b])) + 1;
}

export const graphTreeF: PropertySpec[] = [
  {
    id: 'connected-components',
    property: '連結成分の数は素集合データ構造で数えた成分数と一致',
    raw: simpleGraph,
    check: ({ raw, actual }) => {
      const { head, edges } = parseRaw(raw);
      assertEqual(actual, componentCount(head, edges), '連結成分の数');
    },
  },
  {
    id: 'union-find',
    property: 'Union-Find で数えた連結成分の数は素集合で独立に数えた値と一致',
    raw: simpleGraph,
    check: ({ raw, actual }) => {
      const { head, edges } = parseRaw(raw);
      assertEqual(actual, componentCount(head, edges), '連結成分の数');
    },
  },
  {
    id: 'shortest-path-bfs',
    property: '始点からの最短距離（辺数）は独立な幅優先探索の結果と一致し、未到達は -1',
    raw: startGraph,
    check: ({ raw, actual }) => {
      const { head, edges } = parseRaw(raw);
      const n = vertexCountByEdges(edges, head);
      assertEqual(actual, bfsDistances(head, n, edges), '最短距離');
      assertTrue(
        Array.isArray(actual) && (actual as number[]).every((value) => value >= -1),
        '距離は -1 以上',
      );
    },
  },
  {
    id: 'topological-sort',
    property: '閉路があれば「閉路あり」、なければ全頂点を 1 回ずつ含み全ての辺の順序を満たす並び',
    raw: directedLetterInput,
    parseOutput: (output) => (output.trim() === '閉路あり' ? null : output.trim().split(/\s+/)),
    check: ({ raw, actual }) => {
      const { nodes, edges } = parseLetterEdges(raw, true);
      if (hasCycle(nodes, edges)) {
        assertEqual(actual, null, '閉路の検出');
        return;
      }
      assertTrue(Array.isArray(actual), '並びが返る');
      assertTrue(topoIsValid(nodes, edges, actual as string[]), `トポロジカル順序が制約を満たす: ${JSON.stringify(actual)}`);
    },
  },
  {
    id: 'tarjan-scc',
    property: '強連結成分の集合は相互到達性から求めた分割と一致する',
    raw: directedLetterInput,
    parseOutput: (output) => JSON.parse(output) as string[][],
    check: ({ raw, actual }) => {
      const { nodes, edges } = parseLetterEdges(raw, true);
      const got = (actual as string[][]).map((group) => [...group].sort()).sort((a, b) => a.join(',').localeCompare(b.join(',')));
      assertEqual(got, sccRef(nodes, edges), '強連結成分');
    },
  },
  {
    id: 'bridges',
    property: '橋の集合は各辺を取り除いたとき連結性が失われる辺の集合と一致する',
    raw: undirectedLetterInput,
    parseOutput: (output) => (JSON.parse(output) as string[][]).map((pair) => [...pair].sort().join('-')).sort(),
    check: ({ raw, actual }) => {
      const { nodes, edges } = parseLetterEdges(raw, false);
      assertEqual(actual, bridgesRef(nodes, edges), '橋');
    },
  },
  {
    id: 'articulation-points',
    property: '関節点の集合は頂点を除いたとき連結成分数が増える頂点の集合と一致する',
    raw: undirectedLetterInput,
    parseOutput: (output) => [...(JSON.parse(output) as string[])].sort(),
    check: ({ raw, actual }) => {
      const { nodes, edges } = parseLetterEdges(raw, false);
      assertEqual(actual, articulationRef(nodes, edges), '関節点');
    },
  },
  {
    id: 'prim',
    property: '最小全域木の重みは独立な Prim 法と一致し、非連結なら到達成分の重みを disconnected: で返す',
    raw: weightedGraph,
    check: ({ raw, actual }) => {
      const { head, edges } = parseRaw(raw);
      const expected = primRef(head, edges);
      assertEqual(actual, expected.connected ? expected.total : null, '最小全域木の重み');
    },
  },
  {
    id: 'kruskal',
    property: '最小全域木の重みは独立な Kruskal 法と一致し、非連結なら「非連結」を返す',
    raw: weightedGraph,
    check: ({ raw, actual }) => {
      const { head, edges } = parseRaw(raw);
      const expected = kruskalRef(head, edges);
      assertEqual(actual, expected.connected ? expected.total : -1, '最小全域木の重み');
    },
  },
  {
    id: 'zero-one-bfs',
    property: '0/1 重みグラフの最短距離は独立なダイクストラ法の結果と一致し、未到達は -1',
    raw: binaryWeightGraph,
    check: ({ raw, actual }) => {
      const { head, edges } = parseRaw(raw);
      const n = vertexCountByEdges(edges, head);
      assertEqual(actual, zeroOneDistances(head, n, edges), '最短距離');
    },
  },
];
