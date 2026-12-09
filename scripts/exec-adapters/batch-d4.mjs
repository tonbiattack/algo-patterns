/**
 * 配列・文字列・グリッド・木以外の基本データ構造を扱う図版の実行照合アダプタ（第 4 弾）。
 *
 * `expect` は教材の表示文字列（Lesson.run(...).output）を解析して、
 * 言語ランナーが返す JSON と比べられる形にそろえる。
 */
const nums = (raw) =>
  raw.trim() === '' || raw.trim() === '-'
    ? []
    : raw
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);

const int = (raw) => Number(raw.trim());
const lines = (raw) => raw.split('\n').map((line) => line.trim());
const split = (raw) => raw.split('|').map((part) => part.trim());

/** 改行区切りの行列を、セルの文字配列に。 */
/** `A B C E` のような空白区切りの行も文字配列として扱う。 */
const spacedGrid = (raw) =>
  lines(raw)
    .filter(Boolean)
    .map((line) => (line.includes(' ') ? line.split(/\s+/) : line.split('')));

const numberGrid = (raw) =>
  lines(raw)
    .filter(Boolean)
    .map((line) => line.split(/\s+/).filter(Boolean).map(Number));

const pointsText = (output) =>
  (output.match(/\(\s*-?\d+\s*,\s*-?\d+\s*\)/g) ?? []).map((token) =>
    token
      .slice(1, -1)
      .split(',')
      .map((value) => Number(value.trim())),
  );

const boards = (output) => {
  const count = output.match(/^(\d+)件/)?.[1];
  if (!count || Number(count) === 0) return [];
  return [...output.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1].split(',').map((s) => s.trim()));
};

/** `1:[2,4] 2:[1,3]` 形式を並べ替えて比較する。 */
const graphText = (value) => {
  if (value === null || value === undefined) return 'null';
  const seen = new Map();
  const order = [];
  const walk = (node) => {
    const val = Number(node.val ?? node.Val);
    if (seen.has(val)) return;
    const neighbors = (node.neighbors ?? node.Neighbors ?? []).map((nb) => Number(nb.val ?? nb.Val));
    seen.set(val, neighbors);
    order.push(val);
    for (const nb of node.neighbors ?? node.Neighbors ?? []) walk(nb);
  };
  walk(value);
  order.sort((a, b) => a - b);
  return order
    .map((val) => `${val}:[${[...new Set(seen.get(val))].sort((a, b) => a - b).join(',')}]`)
    .join(' ');
};

const undirected = (raw) => {
  const rows = lines(raw);
  const n = Number(rows[0]);
  const nodes = new Map();
  for (let i = 1; i <= n; i += 1) nodes.set(i, { val: i, neighbors: [] });
  for (let i = 0; i < n; i += 1) {
    const row = rows[i + 1] ?? '-';
    if (row === '-') continue;
    for (const val of row.split(/\s+/).filter(Boolean).map(Number)) {
      nodes.get(i + 1).neighbors.push(nodes.get(val));
    }
  }
  return nodes.get(1) ?? null;
};

export default {
  'daily-temperatures': {
    fn: 'dailyTemperatures',
    args: (raw) => [nums(raw)],
    expect: (output) => nums(output),
  },
  'target-sum': {
    fn: 'findTargetSumWays',
    args: (raw) => {
      const [values, target] = raw.split('\n');
      return [nums(values), int(target)];
    },
    expect: (output) => int(output),
  },
  'burst-balloons': {
    fn: 'maxCoins',
    args: (raw) => [nums(raw)],
    expect: (output) => int(output),
  },
  'letter-combinations-of-a-phone-number': {
    fn: 'letterCombinations',
    args: (raw) => [raw.trim()],
    expect: (output) => output.trim().split(/\s+/).filter(Boolean),
  },
  'k-closest-points-to-origin': {
    fn: 'kClosest',
    args: (raw) => {
      const [pts, k] = split(raw);
      return [pointsText(pts), int(k)];
    },
    expect: (output) => pointsText(output).sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    normalize: (value) => value.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  },
  'grid-islands': {
    fn: 'numIslands',
    args: (raw) => [spacedGrid(raw)],
    expect: (output) => int(output),
  },
  'word-search': {
    fn: 'exist',
    args: (raw) => {
      const rows = lines(raw);
      return [spacedGrid(rows.slice(0, -1).join('\n')), rows.at(-1)];
    },
    expect: (output) => output.trim() === 'true',
  },
  'word-search-ii': {
    fn: 'findWords',
    args: (raw) => {
      const rows = lines(raw);
      return [spacedGrid(rows.slice(0, -1).join('\n')), rows.at(-1).split(/\s+/)];
    },
    expect: (output) =>
      output.trim() === '(none)' ? [] : output.split(',').map((s) => s.trim()).filter(Boolean),
  },
  'valid-sudoku': {
    fn: 'isValidSudoku',
    args: (raw) => [lines(raw).map((row) => row.split(''))],
    expect: (output) => output.trim() === 'true',
  },
  'prefix-sum-2d': {
    fn: 'prefixSum2d',
    args: (raw) => {
      const [g, r1, c1, r2, c2] = split(raw);
      const rows = g.split(';').map((line) => line.trim().split(/\s+/).map(Number));
      return [rows, int(r1), int(c1), int(r2), int(c2)];
    },
    expect: (output) => int(output),
  },
  'bitmask-dp-tsp': {
    fn: 'tsp',
    args: (raw) => [numberGrid(raw)],
    expect: (output) => int(output),
  },
  'digit-dp': {
    fn: 'countWithoutFour',
    args: (raw) => [int(raw)],
    expect: (output) => int(output),
  },
  'interval-dp': {
    fn: 'matrixChain',
    args: (raw) => [nums(raw)],
    expect: (output) => int(output),
  },
  'meet-in-the-middle': {
    fn: 'countSubsetSum',
    args: (raw) => {
      const [values, target] = split(raw);
      return [nums(values), int(target)];
    },
    expect: (output) => int(output),
  },
  'ncr-mod': {
    fn: 'nCrMod',
    args: (raw) => nums(raw),
    expect: (output) => int(output),
  },
  'evaluate-reverse-polish-notation': {
    fn: 'evalRPN',
    args: (raw) => [raw.split(',').map((s) => s.trim())],
    expect: (output) => int(output),
  },
  'n-queens': {
    fn: 'solveNQueens',
    args: (raw) => [int(raw)],
    expect: (output) => boards(output).sort((a, b) => a.join('').localeCompare(b.join(''))),
    normalize: (value) =>
      value.slice().sort((a, b) => a.join('').localeCompare(b.join(''))),
  },
  lca: {
    fn: 'lca',
    args: (raw) => {
      const [parents, pair] = split(raw);
      const [u, v] = pair.split(',').map((s) => Number(s.trim()));
      return [nums(parents), u, v];
    },
    expect: (output) => int(output),
  },
  'tree-dp-mis': {
    fn: 'maxIndependentSetTree',
    // 完全二分木の配列。null は -1 で表す。
    args: (raw) => [raw.split(',').map((part) => (part.trim() === 'null' ? -1 : Number(part)))],
    expect: (raw) => Number(raw),
  },
  'reconstruct-itinerary': {
    fn: 'findItinerary',
    args: (raw) => [lines(raw).slice(1).map((row) => row.split(',').map((s) => s.trim()))],
    expect: (output) => output.trim().split(/\s+/),
  },
  'alien-dictionary': {
    fn: 'alienOrder',
    args: (raw) => [raw.trim().split(/\s+/)],
    expect: (output) => output.trim(),
  },
};
