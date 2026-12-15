import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue } from '../helpers';

type Row = string[];
type Grid = Row[];

function gridText(rows: number, cols: number, cell: fc.Arbitrary<string>): fc.Arbitrary<string> {
  return fc
    .tuple(fc.integer({ min: 1, max: rows }), fc.integer({ min: 1, max: cols }))
    .chain(([h, w]) =>
      fc
        .array(fc.array(cell, { minLength: w, maxLength: w }), { minLength: h, maxLength: h })
        .map((grid) => grid.map((row) => row.join('')).join('\n')),
    );
}

function numberGrid(rows: number, cols: number, min: number, max: number): fc.Arbitrary<string> {
  return fc
    .tuple(fc.integer({ min: 1, max: rows }), fc.integer({ min: 1, max: cols }))
    .chain(([h, w]) =>
      fc
        .array(fc.array(fc.integer({ min, max }), { minLength: w, maxLength: w }), { minLength: h, maxLength: h })
        .map((grid) => grid.map((row) => row.join(' ')).join('\n')),
    );
}

function linesOfText(text: string): string[] {
  return text
    .trim()
    .split(/\n|\\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function maxIsland(grid: Grid): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  let best = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (seen[r][c] || grid[r][c] !== '1') continue;
      let area = 0;
      const stack: Array<[number, number]> = [[r, c]];
      seen[r][c] = true;
      while (stack.length > 0) {
        const [cr, cc] = stack.pop() as [number, number];
        area += 1;
        for (const [dr, dc] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !seen[nr][nc] && grid[nr][nc] === '1') {
            seen[nr][nc] = true;
            stack.push([nr, nc]);
          }
        }
      }
      best = Math.max(best, area);
    }
  }
  return best;
}

function parseClone(raw: string): { n: number; adj: number[][] } {
  const lines = linesOfText(raw);
  const n = Number(lines[0]);
  const adj: number[][] = Array.from({ length: n + 1 }, () => []);
  for (let i = 1; i <= n; i += 1) {
    const line = lines[i] ?? '';
    if (line === '' || line === '-') continue;
    adj[i] = line.split(/[\s,]+/).filter(Boolean).map(Number);
  }
  return { n, adj };
}

function parseCloneOutput(output: string): number[][] {
  const result: number[][] = [];
  const pattern = /(\d+):\[([^\]]*)\]/g;
  let match: RegExpExecArray | null = pattern.exec(output);
  while (match) {
    const id = Number(match[1]);
    result[id] = match[2] === '' ? [] : match[2].split(',').map(Number);
    match = pattern.exec(output);
  }
  return result;
}

function pacificAtlantic(grid: number[][]): Array<[number, number]> {
  const rows = grid.length;
  const cols = grid[0].length;
  const pac = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const atl = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const dirs: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const BFS = (marks: boolean[][], starts: Array<[number, number]>) => {
    const queue: Array<[number, number]> = [];
    for (const [r, c] of starts) {
      if (!marks[r][c]) {
        marks[r][c] = true;
        queue.push([r, c]);
      }
    }
    for (let head = 0; head < queue.length; head += 1) {
      const [r, c] = queue[head];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (marks[nr][nc]) continue;
        if (grid[nr][nc] < grid[r][c]) continue;
        marks[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  };
  BFS(
    pac,
    Array.from({ length: cols }, (_, c) => [0, c] as [number, number]),
  );
  BFS(
    pac,
    Array.from({ length: rows }, (_, r) => [r, 0] as [number, number]),
  );
  BFS(
    atl,
    Array.from({ length: cols }, (_, c) => [rows - 1, c] as [number, number]),
  );
  BFS(
    atl,
    Array.from({ length: rows }, (_, r) => [r, cols - 1] as [number, number]),
  );
  const result: Array<[number, number]> = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (pac[r][c] && atl[r][c]) result.push([r, c]);
    }
  }
  return result;
}

function parsePoints(output: string): Array<[number, number]> {
  const text = output.trim();
  if (text === '[]' || text === '') return [];
  return text.split(/\s+/).map((token) => {
    const match = token.match(/^\((\d+),(\d+)\)$/);
    if (!match) throw new Error(`座標として読めない: ${token}`);
    return [Number(match[1]), Number(match[2])];
  });
}

function surroundedRegion(grid: Grid): string {
  const rows = grid.length;
  const cols = grid[0].length;
  const safe = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const stack: Array<[number, number]> = [];
  const pushIf = (r: number, c: number) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
    if (safe[r][c] || grid[r][c] !== 'O') return;
    safe[r][c] = true;
    stack.push([r, c]);
  };
  for (let c = 0; c < cols; c += 1) {
    pushIf(0, c);
    pushIf(rows - 1, c);
  }
  for (let r = 0; r < rows; r += 1) {
    pushIf(r, 0);
    pushIf(r, cols - 1);
  }
  while (stack.length > 0) {
    const [r, c] = stack.pop() as [number, number];
    pushIf(r + 1, c);
    pushIf(r - 1, c);
    pushIf(r, c + 1);
    pushIf(r, c - 1);
  }
  return grid
    .map((row, r) =>
      row
        .map((cell, c) => {
          if (cell === 'O' && !safe[r][c]) return 'X';
          return cell;
        })
        .join(''),
    )
    .join('/');
}

function itinerary(tickets: ReadonlyArray<[string, string]>): string[] {
  const used = Array<boolean>(tickets.length).fill(false);
  const path = ['JFK'];
  let best: string[] | null = null;

  const dfs = (current: string) => {
    if (path.length === tickets.length + 1) {
      if (!best || path.join(' ').localeCompare(best.join(' ')) < 0) best = [...path];
      return;
    }
    for (let i = 0; i < tickets.length; i += 1) {
      if (used[i] || tickets[i][0] !== current) continue;
      used[i] = true;
      path.push(tickets[i][1]);
      dfs(tickets[i][1]);
      path.pop();
      used[i] = false;
    }
  };
  dfs('JFK');
  return best ?? [];
}

function parseItinerary(raw: string): [string, string][] {
  return raw
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(',') as [string, string]);
}

function swimTime(grid: number[][]): number {
  const n = grid.length;
  const dist = Array.from({ length: n }, () => Array<number>(n).fill(Infinity));
  const visited = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  dist[0][0] = grid[0][0];
  for (let step = 0; step < n * n; step += 1) {
    let r = -1;
    let c = -1;
    let best = Infinity;
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        if (!visited[i][j] && dist[i][j] < best) {
          best = dist[i][j];
          r = i;
          c = j;
        }
      }
    }
    if (r === -1) break;
    visited[r][c] = true;
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || visited[nr][nc]) continue;
      const next = Math.max(dist[r][c], grid[nr][nc]);
      if (next < dist[nr][nc]) dist[nr][nc] = next;
    }
  }
  return dist[n - 1][n - 1];
}

function alienOrder(words: readonly string[]): { possible: boolean; edges: Array<[string, string]>; letters: string[] } {
  const letters = [...new Set(words.join('').split(''))].sort();
  const edges: Array<[string, string]> = [];
  for (let i = 0; i + 1 < words.length; i += 1) {
    const a = words[i];
    const b = words[i + 1];
    let j = 0;
    while (j < a.length && j < b.length && a[j] === b[j]) j += 1;
    if (j === b.length && a.length > b.length) return { possible: false, edges, letters };
    if (j < a.length && j < b.length) {
      const edge: [string, string] = [a[j], b[j]];
      if (!edges.some(([x, y]) => x === edge[0] && y === edge[1])) edges.push(edge);
    }
  }
  const adj = new Map(letters.map((letter) => [letter, [] as string[]]));
  const indeg = new Map(letters.map((letter) => [letter, 0]));
  for (const [from, to] of edges) {
    adj.get(from)?.push(to);
    indeg.set(to, (indeg.get(to) ?? 0) + 1);
  }
  const queue = letters.filter((letter) => indeg.get(letter) === 0);
  let seen = 0;
  for (let head = 0; head < queue.length; head += 1) {
    seen += 1;
    for (const next of adj.get(queue[head]) ?? []) {
      const left = (indeg.get(next) ?? 0) - 1;
      indeg.set(next, left);
      if (left === 0) queue.push(next);
    }
  }
  return { possible: seen === letters.length, edges, letters };
}

function validAlienOrder(output: string, letters: readonly string[], edges: ReadonlyArray<[string, string]>): boolean {
  if (output.length !== letters.length) return false;
  const chars = output.split('');
  if (new Set(chars).size !== letters.length) return false;
  if (!letters.every((letter) => chars.includes(letter))) return false;
  const pos = new Map(chars.map((char, i) => [char, i]));
  return edges.every(([from, to]) => (pos.get(from) ?? -1) < (pos.get(to) ?? -1));
}

const islandGrid = gridText(6, 6, fc.constantFrom('0', '1'));
const regionGrid = gridText(6, 6, fc.constantFrom('X', 'O'));
const heightGrid = numberGrid(5, 5, 0, 9);
const swimGrid: fc.Arbitrary<string> = fc.integer({ min: 1, max: 5 }).chain((n) =>
  fc
    .array(fc.array(fc.integer({ min: 0, max: 12 }), { minLength: n, maxLength: n }), { minLength: n, maxLength: n })
    .map((grid) => grid.map((row) => row.join(' ')).join('\n')),
);

const cloneInput: fc.Arbitrary<string> = fc.integer({ min: 1, max: 6 }).chain((n) => {
  const treeArb =
    n === 1
      ? fc.constant([] as Array<[number, number]>)
      : fc
          .array(fc.integer({ min: 0, max: n - 1 }), { minLength: n - 1, maxLength: n - 1 })
          .map((parents) =>
            parents.map((parent, index) => {
              const node = index + 2;
              const other = (parent % (node - 1)) + 1;
              return [Math.min(node, other), Math.max(node, other)] as [number, number];
            }),
          );
  const extraArb =
    n === 1
      ? fc.constant([] as Array<[number, number]>)
      : fc.uniqueArray(
          fc
            .tuple(fc.integer({ min: 1, max: n }), fc.integer({ min: 1, max: n }))
            .filter(([a, b]) => a !== b)
            .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number]),
          { maxLength: 4, selector: ([a, b]) => `${a}-${b}` },
        );
  return fc.tuple(fc.constant(n), treeArb, extraArb).map(([count, tree, extra]) => {
    const edges = new Map<string, [number, number]>();
    for (const [a, b] of [...tree, ...extra]) edges.set(`${a}-${b}`, [a, b]);
    const adj = Array.from({ length: count + 1 }, () => [] as number[]);
    for (const [a, b] of edges.values()) {
      adj[a].push(b);
      adj[b].push(a);
    }
    const lines = [String(count)];
    for (let i = 1; i <= count; i += 1) {
      lines.push(adj[i].length > 0 ? adj[i].sort((x, y) => x - y).join(' ') : '-');
    }
    return lines.join('\n');
  });
});

const AIRPORTS = ['JFK', 'MUC', 'LHR', 'SFO', 'SJC', 'ATL', 'DXB'];

const itineraryInput: fc.Arbitrary<string> = fc
  .integer({ min: 1, max: 7 })
  .chain((count) =>
    fc
      .array(fc.integer({ min: 0, max: AIRPORTS.length - 1 }), { minLength: count, maxLength: count })
      .map((choices) => {
        const lines = ['JFK'];
        let current = 'JFK';
        for (const choice of choices) {
          let next = AIRPORTS[choice % AIRPORTS.length];
          if (next === current) next = AIRPORTS[(choice + 1) % AIRPORTS.length];
          if (next === current) next = 'ATL';
          lines.push(`${current},${next}`);
          current = next;
        }
        return lines.join('\n');
      }),
  );

const alienInput: fc.Arbitrary<string> = fc
  .array(
    fc.array(fc.constantFrom('a', 'b', 'c', 'd'), { minLength: 1, maxLength: 4 }).map((chars) => chars.join('')),
    { minLength: 1, maxLength: 6 },
  )
  .map((words) => words.join(' '));

export const graphTreeI: PropertySpec[] = [
  {
    id: 'max-area-of-island',
    property: '最大の島の面積は独立な BFS の最大面積と一致する',
    raw: islandGrid,
    check: ({ raw, actual }) => {
      const grid = linesOfText(raw).map((line) => line.split(''));
      assertEqual(actual, maxIsland(grid), '島の最大面積');
    },
  },
  {
    id: 'clone-graph',
    property: '複製した隣接リストは元の窓接リストと同一で、ノード数と各隣接リストが保たれる',
    raw: cloneInput,
    parseOutput: parseCloneOutput,
    check: ({ raw, actual }) => {
      const { n, adj } = parseClone(raw);
      const got = actual as number[][];
      assertTrue(Array.isArray(got), '隣接リストが返る');
      for (let i = 1; i <= n; i += 1) {
        assertEqual(got[i] ?? [], adj[i], `ノード ${i} の隣接リスト`);
      }
    },
  },
  {
    id: 'pacific-atlantic-water-flow',
    property: '両方の海へ流れられるセルは、海側から逆に辿る独立な探索の結果と一致する',
    raw: heightGrid,
    parseOutput: parsePoints,
    check: ({ raw, actual }) => {
      const grid = linesOfText(raw).map((line) => line.split(/\s+/).map(Number));
      const expected = pacificAtlantic(grid)
        .map(([r, c]) => [r, c])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const got = (actual as Array<[number, number]>).slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      assertEqual(got, expected, '両方の海へ流れられるセル');
    },
  },
  {
    id: 'surrounded-regions',
    property: '境界から到達できる O は残り、囲まれた O だけが X に変わる',
    raw: regionGrid,
    parseOutput: (output) => output.trim(),
    check: ({ raw, actual }) => {
      const grid = linesOfText(raw).map((line) => line.split(''));
      assertEqual(actual, surroundedRegion(grid), '反転後の盤面');
    },
  },
  {
    id: 'reconstruct-itinerary',
    property: '全航空券を 1 回ずつ使い JFK から出発する行程のうち辞書順最小のものと一致する',
    raw: itineraryInput,
    parseOutput: (output) => output.trim().split(/\s+/).filter(Boolean),
    check: ({ raw, actual }) => {
      const tickets = parseItinerary(raw);
      assertEqual(actual, itinerary(tickets), '辞書順最小の行程');
    },
  },
  {
    id: 'swim-in-rising-water',
    property: 'ゴール到達の最小時刻はミニマックス経路の独立なダイクストラ計算と一致する',
    raw: swimGrid,
    parseOutput: (output) => Number(output),
    check: ({ raw, actual }) => {
      const grid = linesOfText(raw).map((line) => line.split(/\s+/).map(Number));
      assertEqual(actual, swimTime(grid), '最小時刻');
    },
  },
  {
    id: 'alien-dictionary',
    property: '文字の順序は単語間の制約を満たす全文字の並び、または矛盾時は空文字',
    raw: alienInput,
    parseOutput: (output) => output.trim(),
    check: ({ raw, actual }) => {
      const words = raw.split(/\s+/).filter(Boolean);
      const result = alienOrder(words);
      const got = String(actual);
      if (!result.possible) {
        assertEqual(got, '', '矛盾時の空文字');
        return;
      }
      assertTrue(validAlienOrder(got, result.letters, result.edges), `順序が制約を満たす: ${got}`);
    },
  },
];
