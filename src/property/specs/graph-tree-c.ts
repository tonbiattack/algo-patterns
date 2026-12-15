import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, mapToText } from '../helpers';

type Interval = { start: number; end: number };
type Edge = { from: string; to: string };

function parseIntervalsText(text: string): Interval[] {
  const trimmed = text.trim();
  if (trimmed === '') return [];
  return trimmed.split(',').map((token) => {
    const [start, end] = token.trim().split('-').map(Number);
    return { start, end };
  });
}

function parseEdgesText(raw: string, directed: boolean): { nodes: string[]; edges: Edge[] } {
  const nodes: string[] = [];
  const edges: Edge[] = [];
  for (const token of raw.trim().split(/[,\s]+/).filter(Boolean)) {
    const [from, to] = token.split(directed ? '->' : '-').map((part) => part.trim());
    if (!nodes.includes(from)) nodes.push(from);
    if (!nodes.includes(to)) nodes.push(to);
    edges.push({ from, to });
  }
  return { nodes, edges };
}

function isBipartiteRef(nodes: string[], edges: Edge[]): boolean {
  const adj = new Map<string, string[]>();
  for (const node of nodes) adj.set(node, []);
  for (const edge of edges) {
    adj.get(edge.from)?.push(edge.to);
    adj.get(edge.to)?.push(edge.from);
  }
  const color = new Map<string, number>();
  for (const start of nodes) {
    if (color.has(start)) continue;
    color.set(start, 1);
    const stack = [start];
    while (stack.length > 0) {
      const node = stack.pop() as string;
      for (const next of adj.get(node) ?? []) {
        if (!color.has(next)) {
          color.set(next, -(color.get(node) as number));
          stack.push(next);
        } else if (color.get(next) === color.get(node)) {
          return false;
        }
      }
    }
  }
  return true;
}

function lcaRef(parent: number[], u: number, v: number): number {
  const depth = (node: number): number => {
    let d = 0;
    let cur = node;
    while (parent[cur] !== -1) {
      cur = parent[cur];
      d += 1;
    }
    return d;
  };
  let a = u;
  let b = v;
  let da = depth(a);
  let db = depth(b);
  while (da > db) {
    a = parent[a];
    da -= 1;
  }
  while (db > da) {
    b = parent[b];
    db -= 1;
  }
  while (a !== b) {
    a = parent[a];
    b = parent[b];
  }
  return a;
}

function treeDiameterRef(n: number, edges: Array<[number, number]>): number {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const farthest = (start: number): [number, number] => {
    const dist = Array.from({ length: n }, () => -1);
    dist[start] = 0;
    const queue = [start];
    let best = start;
    for (let i = 0; i < queue.length; i += 1) {
      const cur = queue[i];
      if (dist[cur] > dist[best]) best = cur;
      for (const next of adj[cur]) {
        if (dist[next] === -1) {
          dist[next] = dist[cur] + 1;
          queue.push(next);
        }
      }
    }
    return [best, dist[best]];
  };
  const [a] = farthest(0);
  const [, d] = farthest(a);
  return d;
}

function preorderRef(values: Array<number | null>): number[] {
  const out: number[] = [];
  const visit = (index: number): void => {
    if (index >= values.length) return;
    const value = values[index];
    if (value === null) return;
    out.push(value);
    visit(2 * index + 1);
    visit(2 * index + 2);
  };
  visit(0);
  return out;
}

function maxOverlapRef(intervals: Interval[]): number {
  const events: Array<[number, number]> = [];
  for (const interval of intervals) {
    events.push([interval.start, 1], [interval.end, -1]);
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let active = 0;
  let best = 0;
  for (const [, delta] of events) {
    active += delta;
    best = Math.max(best, active);
  }
  return best;
}

function minCoverRef(target: Interval, clips: Interval[]): number {
  const sorted = [...clips].sort((a, b) => a.start - b.start || b.end - a.end);
  let covered = target.start;
  let count = 0;
  let index = 0;
  while (covered < target.end) {
    let bestEnd = covered;
    while (index < sorted.length && sorted[index].start <= covered) {
      bestEnd = Math.max(bestEnd, sorted[index].end);
      index += 1;
    }
    if (bestEnd === covered) return -1;
    covered = bestEnd;
    count += 1;
  }
  return count;
}

function hasCycleRef(nodes: string[], edges: Edge[]): boolean {
  const adj = new Map<string, string[]>();
  for (const node of nodes) adj.set(node, []);
  for (const edge of edges) adj.get(edge.from)?.push(edge.to);
  const color = new Map<string, number>();
  const visit = (node: string): boolean => {
    color.set(node, 1);
    for (const next of adj.get(node) ?? []) {
      const c = color.get(next) ?? 0;
      if (c === 1) return true;
      if (c === 0 && visit(next)) return true;
    }
    color.set(node, 2);
    return false;
  };
  for (const node of nodes) {
    if ((color.get(node) ?? 0) === 0 && visit(node)) return true;
  }
  return false;
}

function ladderRef(begin: string, end: string, words: string[]): number {
  const all = Array.from(new Set([begin, ...words]));
  if (!all.includes(end)) return 0;
  const index = new Map(all.map((word, i) => [word, i]));
  const adj: number[][] = Array.from({ length: all.length }, () => []);
  const diff1 = (a: string, b: string): boolean => {
    let d = 0;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) d += 1;
      if (d > 1) return false;
    }
    return d === 1;
  };
  for (let i = 0; i < all.length; i += 1) {
    for (let j = i + 1; j < all.length; j += 1) {
      if (diff1(all[i], all[j])) {
        adj[i].push(j);
        adj[j].push(i);
      }
    }
  }
  const dist = Array.from({ length: all.length }, () => -1);
  const start = index.get(begin) as number;
  const goal = index.get(end) as number;
  dist[start] = 0;
  const queue = [start];
  for (let i = 0; i < queue.length; i += 1) {
    const cur = queue[i];
    for (const next of adj[cur]) {
      if (dist[next] === -1) {
        dist[next] = dist[cur] + 1;
        queue.push(next);
      }
    }
  }
  return dist[goal] === -1 ? 0 : dist[goal] + 1;
}

const undirectedGraph = fc
  .tuple(
    fc.integer({ min: 2, max: 5 }),
    fc.array(fc.tuple(fc.integer({ min: 0, max: 4 }), fc.integer({ min: 0, max: 4 })), {
      minLength: 1,
      maxLength: 6,
    }),
  )
  .chain(([count, pairs]) => {
    const letters = 'ABCDE'.slice(0, count);
    const seen = new Set<string>();
    const tokens: string[] = [];
    for (const [a, b] of pairs) {
      if (a === b || a >= count || b >= count) continue;
      const x = Math.min(a, b);
      const y = Math.max(a, b);
      const token = `${letters[x]}-${letters[y]}`;
      if (!seen.has(token)) {
        seen.add(token);
        tokens.push(token);
      }
    }
    if (tokens.length === 0) tokens.push(`${letters[0]}-${letters[1]}`);
    return fc.constant(tokens.join(', '));
  });

const rootedTree = fc
  .tuple(
    fc.integer({ min: 2, max: 9 }),
    fc.array(fc.integer({ min: 0, max: 8 }), { minLength: 8, maxLength: 8 }),
    fc.integer({ min: 0, max: 8 }),
    fc.integer({ min: 0, max: 8 }),
  )
  .chain(([n, seeds, uSeed, vSeed]) => {
    const parent = Array.from({ length: n }, () => -1);
    parent[0] = -1;
    for (let i = 1; i < n; i += 1) parent[i] = seeds[i - 1] % i;
    const u = uSeed % n;
    const v = vSeed % n;
    return fc.constant({ parent, u, v });
  });

const treeShape = fc
  .tuple(
    fc.integer({ min: 1, max: 9 }),
    fc.array(fc.integer({ min: 0, max: 8 }), { minLength: 8, maxLength: 8 }),
  )
  .chain(([n, seeds]) => {
    const edges: Array<[number, number]> = [];
    for (let i = 1; i < n; i += 1) {
      const p = seeds[i - 1] % i;
      edges.push([p, i]);
    }
    return fc.constant({ n, edges });
  });

const levelOrder = fc
  .tuple(
    fc.array(fc.integer({ min: 0, max: 20 }), { minLength: 1, maxLength: 10 }),
    fc.array(fc.boolean(), { minLength: 10, maxLength: 10 }),
  )
  .chain(([values, mask]) => {
    const cells = values.map((value, i) => (i > 0 && mask[i] ? null : value));
    return fc.constant(cells);
  });

const intervalList = fc
  .array(
    fc.tuple(fc.integer({ min: 0, max: 12 }), fc.integer({ min: 0, max: 12 })),
    { minLength: 1, maxLength: 6 },
  )
  .chain((raw) => {
    const intervals = raw.map(([a, b]) => ({ start: Math.min(a, b), end: Math.max(a, b) }));
    return fc.constant(intervals);
  });

const directedEdges = fc
  .tuple(
    fc.integer({ min: 2, max: 5 }),
    fc.array(fc.tuple(fc.integer({ min: 0, max: 4 }), fc.integer({ min: 0, max: 4 })), {
      minLength: 1,
      maxLength: 7,
    }),
  )
  .chain(([count, pairs]) => {
    const letters = 'ABCDE'.slice(0, count);
    const seen = new Set<string>();
    const tokens: string[] = [];
    for (const [a, b] of pairs) {
      if (a === b || a >= count || b >= count) continue;
      const token = `${letters[a]}->${letters[b]}`;
      if (!seen.has(token)) {
        seen.add(token);
        tokens.push(token);
      }
    }
    if (tokens.length === 0) tokens.push(`${letters[0]}->${letters[1]}`);
    return fc.constant(tokens.join(', '));
  });

const ladderInput = fc
  .tuple(
    fc.array(fc.constantFrom('a', 'b', 'c'), { minLength: 1, maxLength: 3 }),
    fc.array(fc.constantFrom('a', 'b', 'c'), { minLength: 1, maxLength: 3 }),
    fc.array(
      fc.array(fc.constantFrom('a', 'b', 'c'), { minLength: 1, maxLength: 3 }),
      { maxLength: 6 },
    ),
    fc.integer({ min: 1, max: 3 }),
  )
  .chain(([beginChars, endChars, wordChars, lengthSeed]) => {
    const length = lengthSeed;
    const fix = (chars: string[]): string =>
      Array.from({ length }, (_, i) => chars[i % chars.length]).join('');
    const begin = fix(beginChars);
    const end = fix(endChars);
    const words = Array.from(new Set(wordChars.map((chars) => fix(chars))));
    return fc.constant({ begin, end, words });
  });

export const graphTreeC: PropertySpec[] = [
  {
    id: 'bipartite-check',
    property: '2 色で塗り分けられるかどうかに一致する',
    raw: undirectedGraph,
    check: ({ actual, raw }) => {
      const { nodes, edges } = parseEdgesText(raw, false);
      assertEqual(actual, isBipartiteRef(nodes, edges), 'bipartite');
    },
  },
  {
    id: 'lca',
    property: '深さを揃えて親をたどる素朴な LCA に一致する',
    raw: mapToText(rootedTree, ({ parent, u, v }) => `${parent.join(', ')} | ${u}, ${v}`),
    check: ({ actual, args }) => {
      const [parent, u, v] = args as [number[], number, number];
      assertEqual(actual, lcaRef(parent, u, v), 'lca');
    },
  },
  {
    id: 'tree-diameter',
    property: '木の 2 回 BFS（最遠点からの最遠距離）に一致する',
    raw: mapToText(treeShape, ({ n, edges }) => `${n} | ${edges.map(([a, b]) => `${a}-${b}`).join(', ')}`),
    parseArgs: (raw) => {
      const [countPart, edgesPart] = raw.split('|');
      const n = Number(countPart);
      const edges = edgesPart
        .trim()
        .split(',')
        .map((token) => token.trim())
        .filter(Boolean)
        .map((token) => {
          const [a, b] = token.split('-').map(Number);
          return [a, b] as [number, number];
        });
      return [n, edges];
    },
    parseOutput: (output) => Number(output),
    check: ({ actual, args }) => {
      const [n, edges] = args as [number, Array<[number, number]>];
      assertEqual(actual, treeDiameterRef(n, edges), 'diameter');
    },
  },
  {
    id: 'euler-tour',
    property: '木のプリオーダー訪問順に一致する（null の子は空）',
    raw: mapToText(levelOrder, (values) => values.map((value) => (value === null ? 'null' : String(value))).join(', ')),
    check: ({ actual, raw }) => {
      const values = raw
        .split(',')
        .map((token) => token.trim())
        .map((token) => (token === 'null' ? null : Number(token)));
      const actualValues = actual as number[];
      assertEqual(actualValues, preorderRef(values), 'preorder');
    },
  },
  {
    id: 'sweep-line',
    property: '区間を [start,end) としたときの最大同時重なり数に一致する',
    raw: mapToText(intervalList, (intervals) => intervals.map((it) => `${it.start}-${it.end}`).join(', ')),
    parseArgs: (raw) => [parseIntervalsText(raw)],
    parseOutput: (output) => Number(output),
    check: ({ actual, args }) => {
      const [intervals] = args as [Interval[]];
      assertEqual(actual, maxOverlapRef(intervals), 'overlap');
    },
  },
  {
    id: 'interval-cover',
    property: '貪欲法で目標区間を最小本数で覆った本数（覆えなければ -1）に一致する',
    raw: fc
      .tuple(intervalList, intervalList)
      .chain(([targets, clips]) => {
        const first = targets[0];
        const target = first.start === first.end ? { start: first.start, end: first.start + 1 } : first;
        return fc.constant(
          `${target.start}-${target.end} | ${clips.map((c) => `${c.start}-${c.end}`).join(', ')}`,
        );
      }),
    parseArgs: (raw) => {
      const [targetPart, clipsPart] = raw.split('|');
      return [parseIntervalsText(targetPart)[0], parseIntervalsText(clipsPart)];
    },
    check: ({ actual, args }) => {
      const [target, clips] = args as [Interval, Interval[]];
      assertEqual(actual, minCoverRef(target, clips), 'cover');
    },
  },
  {
    id: 'directed-cycle-detect',
    property: '有向グラフに閉路があるかどうかに一致する（3 色 DFS）',
    raw: directedEdges,
    check: ({ actual, raw }) => {
      const { nodes, edges } = parseEdgesText(raw, true);
      assertEqual(actual, hasCycleRef(nodes, edges), 'cycle');
    },
  },
  {
    id: 'word-ladder',
    property: '1 文字違いの辺を張った最短経路の単語数（到達不能は 0）に一致する',
    raw: mapToText(ladderInput, ({ begin, end, words }) => `${begin} | ${end} | ${words.join(',')}`),
    check: ({ actual, args }) => {
      const [begin, end, words] = args as [string, string, string[]];
      assertEqual(actual, ladderRef(begin, end, words), 'ladder');
    },
  },
];
