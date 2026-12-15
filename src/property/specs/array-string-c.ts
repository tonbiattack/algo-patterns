import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, assertUnorderedEqual, mapToText, parseNumberList } from '../helpers';

/** 昇順（重複可）の整数配列。教材の入力契約（昇順）を満たす。 */
function ascendingInts(maxLength: number, min = -9, max = 9): fc.Arbitrary<number[]> {
  return fc
    .array(fc.integer({ min, max }), { maxLength })
    .chain((nums) => fc.constant([...nums].sort((a, b) => a - b)));
}

/** 英小文字だけの文字列（空を含む）。 */
function lowerText(alphabet: string, minLength: number, maxLength: number): fc.Arbitrary<string> {
  return fc.string({ unit: fc.constantFrom(...alphabet.split('')), minLength, maxLength });
}

/** 右に k 回転（k は配列長で正規化）。参照実装。 */
function rotateRight(nums: readonly number[], k: number): number[] {
  const n = nums.length;
  if (n === 0) return [];
  const shift = ((k % n) + n) % n;
  return [...nums.slice(n - shift), ...nums.slice(0, n - shift)];
}

/** s の中で p のアナグラムが最初に現れる開始位置。参照実装（全窓を素朴に比較）。 */
function firstAnagramIndex(s: string, p: string): number {
  const need = [...p].sort().join('');
  for (let start = 0; start + p.length <= s.length; start += 1) {
    const window = s.slice(start, start + p.length);
    if ([...window].sort().join('') === need) return start;
  }
  return -1;
}

/** 長方形 (r1,c1)-(r2,c2) の和を毎回足し直す参照実装。 */
function rectSum(grid: number[][], r1: number, r2: number, c1: number, c2: number): number {
  let total = 0;
  for (let r = r1; r <= r2; r += 1) {
    for (let c = c1; c <= c2; c += 1) total += grid[r][c];
  }
  return total;
}

/** 「配列 | add(a;b), sum(c;d)」形式の生成器。 */
function fenwickRaw(): fc.Arbitrary<string> {
  return fc.integer({ min: 1, max: 5 }).chain((n) => {
    const values = fc.array(fc.integer({ min: -9, max: 9 }), { minLength: n, maxLength: n });
    const op = fc.tuple(fc.boolean(), fc.integer({ min: 0, max: n - 1 }), fc.integer({ min: -9, max: 9 })).chain(([isAdd, a, b]) =>
      isAdd
        ? fc.constant(`add(${a};${b})`)
        : fc.integer({ min: a, max: n - 1 }).chain((right) => fc.constant(`sum(${a};${right})`)),
    );
    const ops = fc.array(op, { minLength: 1, maxLength: 4 });
    return fc
      .tuple(values, ops)
      .chain(([nums, list]) => fc.constant(`${nums.join(', ')} | ${list.join(', ')}`));
  });
}

/** 「行列;行|r1|c1|r2|c2」ではなく「行列 | r1 | c1 | r2 | c2」（行列は ';' 区切り）形式の生成器。 */
function prefixSum2dRaw(): fc.Arbitrary<string> {
  return fc
    .tuple(fc.integer({ min: 1, max: 4 }), fc.integer({ min: 1, max: 4 }))
    .chain(([rows, cols]) => {
      const cells = fc.array(fc.array(fc.integer({ min: -9, max: 9 }), { minLength: cols, maxLength: cols }), {
        minLength: rows,
        maxLength: rows,
      });
      return fc
        .tuple(
          cells,
          fc.integer({ min: 0, max: rows - 1 }),
          fc.integer({ min: 0, max: rows - 1 }),
          fc.integer({ min: 0, max: cols - 1 }),
          fc.integer({ min: 0, max: cols - 1 }),
        )
        .chain(([grid, ra, rb, ca, cb]) => fc.constant(
          `${grid.map((row) => row.join(' ')).join('; ')} | ${Math.min(ra, rb)} | ${Math.min(ca, cb)} | ${Math.max(ra, rb)} | ${Math.max(ca, cb)}`,
        ));
    });
}

export const arrayStringC: PropertySpec[] = [
  // ── fenwick-tree（ops 型 custom。parseArgs / parseOutput を自前で持つ） ──
  {
    id: 'fenwick-tree',
    property: 'sum の答えは、add を順に反映した配列の区間和と一致する',
    raw: fenwickRaw(),
    parseArgs: (raw) => {
      const [valuesText, opsText] = raw.split('|');
      const values = parseNumberList(valuesText);
      const ops = opsText
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part): [string, number, number] => {
          const name = part.startsWith('add') ? 'add' : 'sum';
          const inner = part.slice(part.indexOf('(') + 1, part.lastIndexOf(')'));
          const [a, b] = inner.split(';').map(Number);
          return [name, a, b];
        });
      return [values, ops];
    },
    parseOutput: (output) => parseNumberList(output.replace(/^\[/, '').replace(/\]$/, '')),
    check: ({ args, actual }) => {
      const [values, ops] = args as [number[], Array<[string, number, number]>];
      const work = [...values];
      const expected: number[] = [];
      for (const [name, a, b] of ops) {
        if (name === 'add') {
          work[a] += b;
          continue;
        }
        let total = 0;
        for (let i = a; i <= b; i += 1) total += work[i];
        expected.push(total);
      }
      assertEqual(actual, expected, 'fenwick の sum 列');
    },
  },

  // ── prefix-sum-2d ──
  {
    id: 'prefix-sum-2d',
    property: '返す和は、長方形 (r1,c1)-(r2,c2) を素朴に足し直した値と一致する',
    raw: prefixSum2dRaw(),
    parseArgs: (raw) => {
      const [gridText, r1, c1, r2, c2] = raw.split('|');
      const grid = gridText
        .split(';')
        .map((row) => row.trim())
        .filter(Boolean)
        .map((row) => parseNumberList(row));
      return [grid, Number(r1.trim()), Number(c1.trim()), Number(r2.trim()), Number(c2.trim())];
    },
    parseOutput: (output) => Number(output),
    check: ({ args, actual }) => {
      const [grid, r1, c1, r2, c2] = args as [number[][], number, number, number, number];
      assertTrue(grid.length > 0 && grid[0].length > 0, '行列が空');
      assertTrue(r1 <= r2 && c1 <= c2, '左上が右下より右下にある');
      assertTrue(r2 < grid.length && c2 < grid[0].length, '範囲が行列の外');
      assertEqual(actual, rectSum(grid, r1, r2, c1, c2), '長方形の和');
    },
  },

  // ── anagram-window ──
  {
    id: 'anagram-window',
    property: '返す開始位置は、そこから |p| 文字が p のアナグラムになる最小の添字（無ければ -1）',
    raw: mapToText(
      fc.tuple(lowerText('abc', 1, 10), lowerText('abc', 1, 4)),
      ([s, p]) => `${s} | ${p}`,
    ),
    parseArgs: (raw) => raw.split('|').map((part) => part.trim()),
    parseOutput: (output) => Number(output),
    check: ({ args, actual }) => {
      const [s, p] = args as [string, string];
      const index = actual as number;
      const expected = firstAnagramIndex(s, p);
      assertEqual(index, expected, `s=${s} p=${p} の最初のアナグラム位置`);
      if (index >= 0) {
        assertTrue(index + p.length <= s.length, '窓が s の外にはみ出している');
        assertEqual([...s.slice(index, index + p.length)].sort().join(''), [...p].sort().join(''), '窓がアナグラムでない');
      }
    },
  },

  // ── group-anagrams ──
  {
    id: 'group-anagrams',
    property: '全単語がちょうど 1 グループに入り、各グループは同じ署名（ソート済み文字列）を共有する',
    raw: mapToText(
      fc.array(lowerText('ab', 1, 3), { minLength: 1, maxLength: 6 }),
      (words) => words.join(', '),
    ),
    parseArgs: (raw) =>
      [raw
        .split(',')
        .map((word) => word.trim())
        .filter(Boolean)],
    parseOutput: (output) => JSON.parse(output),
    check: ({ args, actual }) => {
      const [words] = args as [string[]];
      const buckets = new Map<string, string[]>();
      for (const word of words) {
        const key = [...word].sort().join('');
        const bucket = buckets.get(key);
        if (bucket) bucket.push(word);
        else buckets.set(key, [word]);
      }
      const expected = Array.from(buckets.values()).map((group) => [...group].sort());
      const groups = actual as string[][];
      assertTrue(Array.isArray(groups) && groups.every((group) => Array.isArray(group)), 'グループが配列の配列でない');
      assertUnorderedEqual(
        groups.map((group) => [...group].sort()),
        expected,
        'アナグラムのグループ分け',
      );
      // 空グループが混ざっていないこと・全単語がちょうど 1 回現れることを確認する。
      assertTrue(groups.every((group) => group.length > 0), '空のグループがある');
      const flat = groups.flat();
      assertEqual(flat.length, words.length, '単語数が入力と違う');
      assertUnorderedEqual(flat, words, '単語の多重集合');
    },
  },

  // ── merge-sorted-arrays ──
  {
    id: 'merge-sorted-arrays',
    property: '両配列の全要素を昇順に並べた結果と一致し、要素数が |A|+|B| になる',
    raw: mapToText(
      fc.tuple(ascendingInts(4), ascendingInts(4)),
      ([a, b]) => `${a.join(', ')} | ${b.join(', ')}`,
    ),
    parseArgs: (raw) => raw.split('|').map((part) => parseNumberList(part)),
    parseOutput: (output) => JSON.parse(output),
    check: ({ args, actual }) => {
      const [a, b] = args as [number[], number[]];
      const merged = actual as number[];
      const expected = [...a, ...b].sort((x, y) => x - y);
      assertEqual(merged, expected, 'マージ結果');
      assertEqual(merged.length, a.length + b.length, '要素数');
      for (let i = 1; i < merged.length; i += 1) {
        assertTrue(merged[i - 1] <= merged[i], '結果が昇順でない');
      }
    },
  },

  // ── remove-duplicates ──
  {
    id: 'remove-duplicates',
    property: '昇順入力を重複除去した配列と一致し、元の配列を先頭から部分列として含む',
    raw: mapToText(ascendingInts(8), (nums) => nums.join(', ')),
    parseArgs: (raw) => [parseNumberList(raw.replace(/^\[/, '').replace(/\]$/, ''))],
    parseOutput: (output) => JSON.parse(output),
    check: ({ args, actual }) => {
      const [nums] = args as [number[]];
      const result = actual as number[];
      const expected = nums.filter((value, i) => i === 0 || value !== nums[i - 1]);
      assertEqual(result, expected, '重複除去の結果');
      for (let i = 1; i < result.length; i += 1) {
        assertTrue(result[i - 1] < result[i], '結果に重複が残っている');
      }
      // 結果が入力の部分列（元の並びを保っている）であること。
      let cursor = 0;
      for (const value of nums) {
        if (cursor < result.length && result[cursor] === value) cursor += 1;
      }
      assertEqual(cursor, result.length, '結果が入力の部分列になっていない');
    },
  },

  // ── rotate-array ──
  {
    id: 'rotate-array',
    property: '要素の多重集合を保ち、右へ k mod n 回転した並びと一致する',
    raw: mapToText(
      fc.tuple(fc.array(fc.integer({ min: -20, max: 20 }), { maxLength: 8 }), fc.integer({ min: 0, max: 12 })),
      ([nums, k]) => `${nums.join(', ')} | ${k}`,
    ),
    parseArgs: (raw) => {
      const [numsText, kText] = raw.split('|');
      return [parseNumberList(numsText.replace(/^\[/, '').replace(/\]$/, '')), Number(kText.trim())];
    },
    parseOutput: (output) => JSON.parse(output),
    check: ({ args, actual }) => {
      const [nums, k] = args as [number[], number];
      const rotated = actual as number[];
      const expected = rotateRight(nums, k);
      assertEqual(rotated, expected, `右へ ${k} 回転（n=${nums.length}）`);
      assertUnorderedEqual(rotated, nums, '要素の多重集合');
    },
  },
];
