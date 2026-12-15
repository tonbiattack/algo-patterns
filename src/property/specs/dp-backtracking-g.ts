import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, parseNumberList } from '../helpers';

/** 指定文字集合からなる文字列。 */
function textFrom(alphabet: string, minLength: number, maxLength: number): fc.Arbitrary<string> {
  return fc.string({ unit: fc.constantFrom(...alphabet.split('')), minLength, maxLength });
}

/** 独立参照: 訪問順の全順列を試して最短周回距離を求める（ビット DP の参照）。 */
function tspBruteForce(dist: readonly number[][]): number {
  const n = dist.length;
  if (n === 1) return 0;
  let best = Number.POSITIVE_INFINITY;
  const path: number[] = [];
  const used = new Array<boolean>(n).fill(false);
  used[0] = true;
  const walk = (total: number): void => {
    if (path.length === n - 1) {
      const cost = total + dist[path[path.length - 1]][0];
      if (cost < best) best = cost;
      return;
    }
    const last = path.length === 0 ? 0 : path[path.length - 1];
    for (let next = 1; next < n; next += 1) {
      if (used[next]) continue;
      used[next] = true;
      path.push(next);
      walk(total + dist[last][next]);
      path.pop();
      used[next] = false;
    }
  };
  walk(0);
  return best;
}

/** 独立参照: 1〜n を 1 つずつ文字列化して 4 を含むか調べる（桁 DP の参照）。 */
function countWithoutFourBrute(n: number): number {
  let count = 0;
  for (let value = 1; value <= n; value += 1) {
    if (!String(value).includes('4')) count += 1;
  }
  return count;
}

/** 独立参照: すべての部分集合（ビット全列挙）の和を数える（半分全列挙の参照）。 */
function countSubsetSumBrute(nums: readonly number[], target: number): number {
  const n = nums.length;
  let count = 0;
  for (let mask = 0; mask < 1 << n; mask += 1) {
    let sum = 0;
    for (let i = 0; i < n; i += 1) {
      if (mask & (1 << i)) sum += nums[i];
    }
    if (sum === target) count += 1;
  }
  return count;
}

/** 独立参照: 選ぶ頂点集合を全列挙し、親子同時選択だけを禁じる（木 DP の参照）。 */
function misBruteForce(values: readonly (number | null)[]): number {
  const n = values.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask += 1) {
    let ok = true;
    let total = 0;
    for (let i = 0; i < n && ok; i += 1) {
      if (!(mask & (1 << i))) continue;
      const value = values[i];
      if (value === null) {
        ok = false;
        break;
      }
      total += value;
      const parent = i === 0 ? -1 : Math.floor((i - 1) / 2);
      if (parent >= 0 && mask & (1 << parent)) ok = false;
    }
    if (ok && total > best) best = total;
  }
  return best;
}

/** 独立参照: "*" の 0 回/1 回以上を素朴に分岐する再帰（2 次元 DP の参照）。 */
function isMatchBrute(s: string, p: string): boolean {
  const rec = (i: number, j: number): boolean => {
    if (j === p.length) return i === s.length;
    const atom = p[j];
    const first = i < s.length && (atom === '.' || atom === s[i]);
    if (j + 1 < p.length && p[j + 1] === '*') {
      if (rec(i, j + 2)) return true;
      return first && rec(i + 1, j);
    }
    return first && rec(i + 1, j + 1);
  };
  return rec(0, 0);
}

/** 独立参照: 各位置で s1/s2 のどちらを使うかを全分岐（到達可能性 DP の参照）。 */
function isInterleaveBrute(s1: string, s2: string, s3: string): boolean {
  if (s1.length + s2.length !== s3.length) return false;
  const rec = (i: number, j: number): boolean => {
    const k = i + j;
    if (k === s3.length) return true;
    if (i < s1.length && s1[i] === s3[k] && rec(i + 1, j)) return true;
    if (j < s2.length && s2[j] === s3[k] && rec(i, j + 1)) return true;
    return false;
  };
  return rec(0, 0);
}

/** 独立参照: 割る順番をすべて試してコインを合計する（区間 DP の参照）。 */
function maxCoinsBrute(nums: readonly number[]): number {
  let best = 0;
  const walk = (remaining: number[], total: number): void => {
    if (remaining.length === 0) {
      if (total > best) best = total;
      return;
    }
    for (let index = 0; index < remaining.length; index += 1) {
      const left = index === 0 ? 1 : remaining[index - 1];
      const right = index === remaining.length - 1 ? 1 : remaining[index + 1];
      const next = [...remaining.slice(0, index), ...remaining.slice(index + 1)];
      walk(next, total + left * remaining[index] * right);
    }
  };
  walk([...nums], 0);
  return best;
}

/** 距離行列の生成器（2〜5 都市、対角 0、各距離 0〜99）。 */
function tspRaw(): fc.Arbitrary<string> {
  return fc.integer({ min: 2, max: 5 }).chain((n) =>
    fc.array(fc.integer({ min: 0, max: 99 }), { minLength: n * n, maxLength: n * n }).chain((values) => {
      const rows: string[] = [];
      for (let i = 0; i < n; i += 1) {
        const row: number[] = [];
        for (let j = 0; j < n; j += 1) row.push(i === j ? 0 : values[i * n + j]);
        rows.push(row.join(' '));
      }
      return fc.constant(rows.join('\n'));
    }),
  );
}

/** レベル順配列の生成器（親が null の位置は必ず null、末尾の null は落とす）。 */
function treeRaw(): fc.Arbitrary<string> {
  return fc.integer({ min: 1, max: 10 }).chain((size) =>
    fc
      .tuple(
        fc.array(fc.boolean(), { minLength: size, maxLength: size }),
        fc.array(fc.integer({ min: 0, max: 20 }), { minLength: size, maxLength: size }),
      )
      .chain(([flags, weights]) => {
        const present: boolean[] = new Array<boolean>(size).fill(false);
        present[0] = true;
        for (let i = 1; i < size; i += 1) {
          present[i] = present[Math.floor((i - 1) / 2)] && flags[i];
        }
        const values: (number | null)[] = Array.from({ length: size }, (_, i) =>
          present[i] ? weights[i] : null,
        );
        while (values.length > 1 && values[values.length - 1] === null) values.pop();
        return fc.constant(values.map((v) => (v === null ? 'null' : String(v))).join(', '));
      }),
  );
}

/** パターンの生成器（英小文字と "." に任意で "*" を付け、先頭 "**" は作らない）。 */
function regexRaw(): fc.Arbitrary<string> {
  const atom = fc.tuple(fc.constantFrom('a', 'b', 'c', '.'), fc.boolean());
  return fc
    .tuple(textFrom('abc', 0, 6), fc.array(atom, { maxLength: 4 }))
    .chain(([s, atoms]) =>
      fc.constant(`${s}\n${atoms.map(([ch, star]) => (star ? `${ch}*` : ch)).join('')}`),
    );
}

/** 3 行入力の生成器（s3 は「正しい混ぜ方」「同じ長さの乱択」「任意長」の 3 通り）。 */
function interleaveRaw(): fc.Arbitrary<string> {
  return fc
    .tuple(
      textFrom('abc', 0, 4),
      textFrom('abc', 0, 4),
      fc.array(fc.boolean(), { maxLength: 8 }),
      fc.integer({ min: 0, max: 2 }),
      textFrom('abc', 0, 9),
    )
    .chain(([s1, s2, choices, variant, noise]) => {
      const target = s1.length + s2.length;
      let s3: string;
      if (variant === 0) {
        let i = 0;
        let j = 0;
        s3 = '';
        for (const takeFirst of choices) {
          if (i < s1.length && (takeFirst || j >= s2.length)) {
            s3 += s1[i];
            i += 1;
          } else if (j < s2.length) {
            s3 += s2[j];
            j += 1;
          }
        }
        s3 += s1.slice(i) + s2.slice(j);
      } else if (variant === 1) {
        s3 = (noise + 'c'.repeat(target)).slice(0, target);
      } else {
        s3 = noise;
      }
      return fc.constant([s1, s2, s3].join('\n'));
    });
}

export const dpBacktrackingG: PropertySpec[] = [
  {
    id: 'bitmask-dp-tsp',
    property: '全順列の総当たりによる最短周回距離と一致し、0 以上になる',
    raw: tspRaw(),
    check: ({ actual, args }) => {
      const dist = args[0] as number[][];
      const n = dist.length;
      const expected = tspBruteForce(dist);
      assertEqual(actual, expected, '最短周回距離');
      assertTrue(typeof actual === 'number' && actual >= 0, `負の距離: ${String(actual)}`);
      if (n === 2) {
        assertEqual(actual, dist[0][1] + dist[1][0], '2 都市は往復の和');
      }
    },
  },
  {
    id: 'digit-dp',
    property: '1〜n を走査した個数と一致し、0〜n の範囲に収まる',
    raw: mapToText(fc.integer({ min: 1, max: 9999 }), (n) => String(n)),
    check: ({ actual, raw }) => {
      const n = Number(raw.trim());
      const expected = countWithoutFourBrute(n);
      assertEqual(actual, expected, '4 を含まない数の個数');
      assertTrue(
        typeof actual === 'number' && actual >= 0 && actual <= n,
        `範囲外: ${String(actual)} (n=${n})`,
      );
      if (n >= 4) assertTrue((actual as number) < n, `n>=4 なのに ${String(actual)} 個（4 を含む数だけ減るはず）`);
    },
  },
  {
    id: 'meet-in-the-middle',
    property: '全部分集合の列挙による個数と一致し、0〜2^n に収まる',
    raw: mapToText(
      fc.tuple(fc.array(fc.integer({ min: -3, max: 3 }), { minLength: 1, maxLength: 9 }), fc.integer({ min: -6, max: 6 })),
      ([nums, target]) => `${nums.join(',')} | ${target}`,
    ),
    check: ({ actual, raw }) => {
      const [numsPart, targetPart] = raw.split('|');
      const nums = parseNumberList(numsPart);
      const target = Number(targetPart.trim());
      const expected = countSubsetSumBrute(nums, target);
      assertEqual(actual, expected, '和が target になる部分集合の個数');
      assertTrue(
        typeof actual === 'number' && actual >= 0 && actual <= 2 ** nums.length,
        `範囲外: ${String(actual)} (n=${nums.length})`,
      );
      if (target === 0) assertTrue(expected >= 1, 'target=0 なら空集合で必ず 1 通り以上');
    },
  },
  {
    id: 'tree-dp-mis',
    property: '選ぶ頂点集合の全列挙による最大重みと一致し、重み合計を超えない',
    raw: treeRaw(),
    check: ({ actual, raw }) => {
      const values = raw
        .split(',')
        .map((part) => part.trim())
        .map((part) => (part === 'null' ? null : Number(part)));
      const expected = misBruteForce(values);
      assertEqual(actual, expected, '最大独立集合の重み');
      const total = values.reduce<number>((sum, v) => sum + (v ?? 0), 0);
      assertTrue(
        typeof actual === 'number' && actual >= 0 && actual <= total,
        `範囲外: ${String(actual)} (合計 ${total})`,
      );
    },
  },
  {
    id: 'regular-expression-matching',
    property: '素朴な再帰バックトラックによる全体一致判定と一致する',
    raw: regexRaw(),
    check: ({ actual, raw }) => {
      const [s, p] = raw.split('\n').map((line) => line.trim());
      const expected = isMatchBrute(s, p);
      assertEqual(actual, expected, '一致判定');
      assertTrue(typeof actual === 'boolean', `真偽値でない: ${String(actual)}`);
      if (p === '') assertEqual(actual, s === '', '空パターンは空文字だけに一致');
      if (s === '') {
        // "*" 付きの要素だけなら 0 回で消せるので空文字に一致する。
        const residues = p.replace(/[a-z.]\*/g, '');
        if (residues === '') assertTrue(actual, `${p} は空文字に一致するはず`);
      }
    },
  },
  {
    id: 'interleaving-string',
    property: '全分岐の再帰による判定と一致し、長さ不一致や片方が空のときも整合する',
    raw: interleaveRaw(),
    check: ({ actual, raw }) => {
      const [s1, s2, s3] = raw.split('\n').map((line) => line.trim());
      const expected = isInterleaveBrute(s1, s2, s3);
      assertEqual(actual, expected, 'interleaving 判定');
      assertTrue(typeof actual === 'boolean', `真偽値でない: ${String(actual)}`);
      if (s1.length + s2.length !== s3.length) assertTrue(actual === false, '長さ不一致は false');
      if (s3 === s1 + s2) assertTrue(actual === true, 's1+s2 は必ず interleaving');
      if (s2 === '') assertEqual(actual, s1 === s3, 's2 が空なら s1 と s3 の比較');
    },
  },
  {
    id: 'burst-balloons',
    property: '割る順番の総当たりによる最大コインと一致し、値の合計以上になる',
    raw: mapToText(fc.array(fc.integer({ min: 1, max: 9 }), { minLength: 1, maxLength: 6 }), (nums) =>
      nums.join(','),
    ),
    check: ({ actual, raw }) => {
      const nums = parseNumberList(raw);
      const expected = maxCoinsBrute(nums);
      assertEqual(actual, expected, '最大コイン');
      const total = nums.reduce((sum, v) => sum + v, 0);
      assertTrue(
        typeof actual === 'number' && actual >= total,
        `合計 ${total} より小さい: ${String(actual)}`,
      );
    },
  },
];
