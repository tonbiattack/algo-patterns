import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText } from '../helpers';

/*
 * この教材群の入力契約（src/lessons/dp-backtracking/*.ts の parse()）と、
 * アダプタ（scripts/exec-adapters/batch-d2.mjs / batch-d3.mjs / batch-d4.mjs）の
 * expect(output) を前提に、独立した参照実装と突き合わせる。
 *
 * 生成器は fast-check の縮小が効くよう、必ず mapToText（chain + constant）か
 * fc.string で組み立てる。`.map()` だけの Arbitrary は縮小を持たないため使わない。
 *
 * 注意: combination-sum-ii と subsets-ii の run() は探索ノードが 41 個を超えると
 * 早期 return して結果を打ち切る（教材の可視化用の上限）。そのため生成器は
 * 探索ノード数が 40 以下に収まる範囲（候補 4 個まで・target 8 以下）に限定する。
 */

/** 1〜7 の (m, n)。unique-paths の parse は 1..8、図示用に 7 まで。 */
const uniqueRaw: fc.Arbitrary<string> = mapToText(
  fc.tuple(fc.integer({ min: 1, max: 7 }), fc.integer({ min: 1, max: 7 })),
  ([m, n]) => `${m}, ${n}`,
);

/** 行 1〜4 × 列 1〜4、各セル 0〜9 のグリッドを "/" 区切り・"," 区切りで表す。 */
const gridRaw: fc.Arbitrary<string> = fc
  .tuple(fc.integer({ min: 1, max: 4 }), fc.integer({ min: 1, max: 4 }))
  .chain(([rows, cols]) =>
    fc
      .array(fc.array(fc.integer({ min: 0, max: 9 }), { minLength: cols, maxLength: cols }), {
        minLength: rows,
        maxLength: rows,
      })
      .chain((grid) => fc.constant(grid.map((row) => row.join(',')).join('/'))),
  );

/** 次元列 2〜6 個、各 1〜30（interval-dp の parse は 2..7 個・1..100）。 */
const dimsRaw: fc.Arbitrary<string> = mapToText(
  fc.array(fc.integer({ min: 1, max: 30 }), { minLength: 2, maxLength: 6 }),
  (dims) => dims.join(', '),
);

/** s は 0〜8 文字、t は 0〜6 文字、どちらも英小文字（distinct-subsequences の契約）。 */
const distinctRaw: fc.Arbitrary<string> = mapToText(
  fc.tuple(
    fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength: 0, maxLength: 8 }),
    fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength: 0, maxLength: 6 }),
  ),
  ([s, t]) => `${s}\n${t}`,
);

/**
 * candidates 1〜4 個（重複可）・各 1〜6、target 1〜8。
 * 探索ノード数が 40 以下に収まる上限（最悪 4 要素 1..4・target 8 で 25 ノード）。
 */
const combRaw: fc.Arbitrary<string> = mapToText(
  fc.tuple(
    fc.array(fc.integer({ min: 1, max: 6 }), { minLength: 1, maxLength: 4 }),
    fc.integer({ min: 1, max: 8 }),
  ),
  ([candidates, target]) => `${candidates.join(', ')}\n${target}`,
);

/**
 * nums 1〜4 個（重複可）・各 0〜4。
 * 相異なる 4 要素でも探索ノード数は 4×2^3 = 32 で 40 以下に収まる。
 */
const subsetsRaw: fc.Arbitrary<string> = mapToText(
  fc.array(fc.integer({ min: 0, max: 4 }), { minLength: 1, maxLength: 4 }),
  (nums) => nums.join(', '),
);

/** 1〜8 文字の '(' / ')' / '*'（valid-parenthesis-string の契約は 1..100 文字）。 */
const parenRaw: fc.Arbitrary<string> = fc.string({
  unit: fc.constantFrom('(', ')', '*'),
  minLength: 1,
  maxLength: 8,
});

/** 教材の表示 `[1, 2] [3]` / `[1,2]` を数値配列の配列に直す。 */
function parseBrackets(text: string): number[][] {
  const groups: number[][] = [];
  const regex = /\[([^\]]*)\]/g;
  for (let match = regex.exec(text); match !== null; match = regex.exec(text)) {
    const inner = match[1].trim();
    groups.push(inner === '' ? [] : inner.split(',').map((token) => Number(token.trim())));
  }
  return groups;
}

/** 各グループを昇順にし、グループ間は長さ→辞書順で並べた正規形。 */
function canonicalGroups(groups: readonly number[][]): number[][] {
  return groups
    .map((group) => [...group].sort((a, b) => a - b))
    .sort((a, b) => a.length - b.length || a.join(',').localeCompare(b.join(',')));
}

/** 二項係数（パスカルの三角形で厳密に整数のまま計算する）。 */
function binomial(n: number, k: number): number {
  const table: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= n; i += 1) {
    table[i][0] = 1;
    for (let j = 1; j <= i; j += 1) {
      table[i][j] = table[i - 1][j - 1] + (i > 0 ? table[i - 1][j] : 0);
    }
  }
  return table[n][k];
}

/** 独立参照: 全経路を DFS で数える（教材の 2 次元 DP とは別の数え方）。 */
function countPathsDfs(m: number, n: number): number {
  const memo = new Map<string, number>();
  const walk = (r: number, c: number): number => {
    if (r === m - 1 && c === n - 1) return 1;
    const key = `${r}:${c}`;
    const cached = memo.get(key);
    if (cached !== undefined) return cached;
    let total = 0;
    if (r + 1 < m) total += walk(r + 1, c);
    if (c + 1 < n) total += walk(r, c + 1);
    memo.set(key, total);
    return total;
  };
  return walk(0, 0);
}

/** 独立参照: 最小経路和をメモ化再帰（全経路の min）で求める。 */
function minPathSumRef(grid: readonly number[][]): number {
  const memo = new Map<string, number>();
  const walk = (r: number, c: number): number => {
    const key = `${r}:${c}`;
    const cached = memo.get(key);
    if (cached !== undefined) return cached;
    const down = r + 1 < grid.length ? walk(r + 1, c) : Infinity;
    const right = c + 1 < grid[r].length ? walk(r, c + 1) : Infinity;
    const best = Math.min(down, right);
    const result = grid[r][c] + (Number.isFinite(best) ? best : 0);
    memo.set(key, result);
    return result;
  };
  return walk(0, 0);
}

/** 独立参照: 括弧の付け方をすべて列挙して最小コストを取る（素朴な再帰、DP 不使用）。 */
function matrixChainBrute(dims: readonly number[]): number {
  const costOf = (i: number, j: number): number => {
    if (i === j) return 0;
    let best = Infinity;
    for (let k = i; k < j; k += 1) {
      const cost = costOf(i, k) + costOf(k + 1, j) + dims[i] * dims[k + 1] * dims[j + 1];
      if (cost < best) best = cost;
    }
    return best;
  };
  const count = dims.length - 1;
  return count <= 1 ? 0 : costOf(0, count - 1);
}

/** 独立参照: s の部分列を総当たりで列挙し、t と一致する個数を数える。 */
function distinctCountBrute(s: string, t: string): number {
  let total = 0;
  const total_masks = 1 << s.length;
  for (let mask = 0; mask < total_masks; mask += 1) {
    let built = '';
    for (let i = 0; i < s.length; i += 1) {
      if (mask & (1 << i)) built += s[i];
      if (built.length > t.length) break;
    }
    if (built === t) total += 1;
  }
  return total;
}

/** 独立参照: 全部分集合を試して合計が target のものを集め、重複を集合化して除く。 */
function combinationSumBrute(candidates: readonly number[], target: number): number[][] {
  const found = new Map<string, number[]>();
  const total = 1 << candidates.length;
  for (let mask = 0; mask < total; mask += 1) {
    const picked: number[] = [];
    let sum = 0;
    for (let i = 0; i < candidates.length; i += 1) {
      if (mask & (1 << i)) {
        picked.push(candidates[i]);
        sum += candidates[i];
      }
    }
    if (sum !== target) continue;
    picked.sort((a, b) => a - b);
    found.set(picked.join(','), picked);
  }
  return canonicalGroups([...found.values()]);
}

/** 独立参照: 全部分集合を作ってから重複を除く（教材の枝刈り DFS とは別経路）。 */
function subsetsBrute(nums: readonly number[]): number[][] {
  const found = new Map<string, number[]>();
  const total = 1 << nums.length;
  for (let mask = 0; mask < total; mask += 1) {
    const picked: number[] = [];
    for (let i = 0; i < nums.length; i += 1) {
      if (mask & (1 << i)) picked.push(nums[i]);
    }
    picked.sort((a, b) => a - b);
    found.set(picked.join(','), picked);
  }
  return canonicalGroups([...found.values()]);
}

/** inner の各値の個数が outer の個数を超えないか（多重集合としての包含）。 */
function multisetWithin(inner: readonly number[], outer: readonly number[]): boolean {
  const counts = new Map<number, number>();
  for (const value of outer) counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const value of inner) {
    const left = counts.get(value) ?? 0;
    if (left === 0) return false;
    counts.set(value, left - 1);
  }
  return true;
}

/** 独立参照: '*' を '(', ')', 空文字のどれかに展開する全通りを試す（貪欲ではない）。 */
function validParenBrute(s: string): boolean {
  const walk = (index: number, balance: number): boolean => {
    if (balance < 0) return false;
    if (index === s.length) return balance === 0;
    const ch = s[index];
    if (ch === '(') return walk(index + 1, balance + 1);
    if (ch === ')') return walk(index + 1, balance - 1);
    return walk(index + 1, balance + 1) || walk(index + 1, balance) || walk(index + 1, balance - 1);
  };
  return walk(0, 0);
}

/** 括弧列が正しいか（途中で負にならず、最後に 0）。 */
function isBalanced(parens: string): boolean {
  let depth = 0;
  for (const ch of parens) {
    depth += ch === '(' ? 1 : -1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

export const dpBacktrackingE: PropertySpec[] = [
  {
    id: 'unique-paths',
    property: '右/下のみの経路数は二項係数 C(m+n-2, m-1) および経路全探索と一致する',
    raw: uniqueRaw,
    check: ({ raw, actual }) => {
      const [m, n] = raw.split(',').map((token) => Number(token.trim()));
      assertTrue(Number.isInteger(m) && Number.isInteger(n) && m >= 1 && n >= 1, `入力の解釈に失敗: ${raw}`);
      assertEqual(actual, binomial(m + n - 2, m - 1), '経路数（二項係数）');
      assertEqual(actual, countPathsDfs(m, n), '経路数（全経路探索）');
      assertTrue((actual as number) >= 1, '経路数は 1 以上');
      if (m === 1 || n === 1) assertEqual(actual, 1, '一本道の経路数');
    },
  },
  {
    id: 'minimum-path-sum',
    property: '最小経路和は全経路を列挙した最小値と一致し、左上の値以上になる',
    raw: gridRaw,
    check: ({ raw, actual }) => {
      const grid = raw.split('/').map((row) => row.split(',').map((token) => Number(token.trim())));
      const expected = minPathSumRef(grid);
      assertEqual(actual, expected, '最小経路和');
      // 経路は必ず左上から右下まで通るので、両端の和は下界になる。
      const lowerBound = grid[0][0] + (grid.length > 1 || grid[0].length > 1 ? grid[grid.length - 1][grid[0].length - 1] : 0);
      assertTrue((actual as number) >= lowerBound, `左上+右下の和 ${lowerBound} より小さい: ${actual}`);
    },
  },
  {
    id: 'interval-dp',
    property: '最小のスカラー乗算回数は括弧付けの全列挙の最小値と一致する',
    raw: dimsRaw,
    check: ({ raw, actual }) => {
      const dims = raw.split(',').map((token) => Number(token.trim()));
      assertTrue(dims.length >= 2, '次元列は 2 個以上');
      assertEqual(actual, matrixChainBrute(dims), '最小の乗算回数');
      if (dims.length === 2) assertEqual(actual, 0, '行列 1 個なら掛け算は不要');
      assertTrue((actual as number) >= 0, '乗算回数は非負');
    },
  },
  {
    id: 'distinct-subsequences',
    property: 's の部分列として t が現れる通り数は全部分列の総当たりと一致する',
    raw: distinctRaw,
    check: ({ raw, actual }) => {
      const [s, t] = raw.split('\n');
      const source = (s ?? '').trim();
      const target = (t ?? '').trim();
      assertEqual(actual, distinctCountBrute(source, target), '部分列の通り数');
      assertTrue((actual as number) >= 0, '通り数は非負');
      assertTrue((actual as number) <= 2 ** source.length, '通り数は 2^|s| 以下');
      if (target === '') assertEqual(actual, 1, 't が空なら 1 通り');
      if (target.length > source.length) assertEqual(actual, 0, 't が s より長ければ 0 通り');
    },
  },
  {
    id: 'combination-sum-ii',
    property: '各要素 1 回で target になる重複なしの組合せ集合は全部分集合の総当たりと一致する',
    raw: combRaw,
    parseOutput: (output) => (output.trim() === '[]' ? [] : canonicalGroups(parseBrackets(output))),
    check: ({ raw, actual }) => {
      const [candidatesLine, targetLine] = raw.split('\n');
      const candidates = candidatesLine.split(',').map((token) => Number(token.trim()));
      const target = Number(targetLine.trim());
      assertEqual(actual, combinationSumBrute(candidates, target), '組合せの集合');
      const lists = actual as number[][];
      const seen = new Set<string>();
      for (const combo of lists) {
        assertEqual(combo.reduce((sum, value) => sum + value, 0), target, '合計');
        for (let i = 1; i < combo.length; i += 1) {
          assertTrue(combo[i - 1] <= combo[i], `昇順でない: ${JSON.stringify(combo)}`);
        }
        assertTrue(multisetWithin(combo, candidates), `候補にない値/使いすぎ: ${JSON.stringify(combo)}`);
        seen.add(combo.join(','));
      }
      assertEqual(seen.size, lists.length, '重複した組合せ');
    },
  },
  {
    id: 'subsets-ii',
    property: '重複を除いた部分集合の集合は全部分集合の総当たりと一致する',
    raw: subsetsRaw,
    parseOutput: (output) => canonicalGroups(parseBrackets(output)),
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((token) => Number(token.trim()));
      assertEqual(actual, subsetsBrute(nums), '部分集合の集合');
      const lists = actual as number[][];
      const seen = new Set<string>();
      for (const subset of lists) {
        for (let i = 1; i < subset.length; i += 1) {
          assertTrue(subset[i - 1] <= subset[i], `昇順でない: ${JSON.stringify(subset)}`);
        }
        assertTrue(multisetWithin(subset, nums), `元の数列にない値/使いすぎ: ${JSON.stringify(subset)}`);
        seen.add(subset.join(','));
      }
      assertEqual(seen.size, lists.length, '重複した部分集合');
      // 空集合は必ず含まれ、個数は「値ごとの (個数+1) の積」になる。
      assertTrue(seen.has(''), '空集合がない');
      const counts = new Map<number, number>();
      for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1);
      const expectedCount = [...counts.values()].reduce((product, count) => product * (count + 1), 1);
      assertEqual(lists.length, expectedCount, '部分集合の個数');
    },
  },
  {
    id: 'valid-parenthesis-string',
    property: "ワイルドカードの全展開に正しい括弧列があるかと同値で、'*' の無い入力は通常の括弧判定と一致",
    raw: parenRaw,
    parseOutput: (output) => output.trim() === 'true',
    check: ({ raw, actual }) => {
      const s = raw.trim();
      assertTrue(/^[()*]+$/.test(s), `入力が "(", ")", "*" 以外を含む: ${s}`);
      assertEqual(actual, validParenBrute(s), '有効な括弧列を作れるか');
      if (!s.includes('*')) assertEqual(actual, isBalanced(s), 'ワイルドカードなしの括弧判定');
      assertEqual(typeof actual, 'boolean', '出力が true/false でない');
    },
  },
];
