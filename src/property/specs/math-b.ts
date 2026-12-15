import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, mapToText } from '../helpers';

const matrixArb = (minRows: number, maxRows: number, minCols: number, maxCols: number) =>
  fc
    .tuple(
      fc.integer({ min: minRows, max: maxRows }),
      fc.integer({ min: minCols, max: maxCols }),
    )
    .chain(([rows, cols]) =>
      fc.array(
        fc.array(fc.integer({ min: -9, max: 9 }), { minLength: cols, maxLength: cols }),
        { minLength: rows, maxLength: rows },
      ),
    );

function isHappy(n: number): boolean {
  const seen = new Set<number>();
  let value = n;
  while (value !== 1) {
    if (seen.has(value)) return false;
    seen.add(value);
    let next = 0;
    let x = value;
    while (x > 0) {
      const digit = x % 10;
      next += digit * digit;
      x = Math.floor(x / 10);
    }
    value = next;
  }
  return true;
}

export const mathB: PropertySpec[] = [
  {
    id: 'rotate-image',
    property: '時計回り 90 度回転の結果に一致する（in-place）',
    raw: mapToText(
      fc.integer({ min: 1, max: 4 }).chain((n) =>
        fc
          .array(
            fc.array(fc.integer({ min: -9, max: 9 }), { minLength: n, maxLength: n }),
            { minLength: n, maxLength: n },
          )
          .chain((grid) => fc.constant(grid)),
      ),
      (grid) => grid.map((row) => row.join(' ')).join(' / '),
    ),
    check: ({ actual, args }) => {
      const [grid] = args as [number[][]];
      const n = grid.length;
      const expected = Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => grid[n - 1 - c][r]),
      );
      assertEqual(actual, expected, 'rotated');
    },
  },
  {
    id: 'spiral-matrix',
    property: '外周から内側へ時計回りに全要素を 1 回ずつ並べる',
    raw: mapToText(matrixArb(1, 4, 1, 4), (grid) =>
      grid.map((row) => row.join(' ')).join('\n'),
    ),
    check: ({ actual, args }) => {
      const [grid] = args as [number[][]];
      const rows = grid.length;
      const cols = grid[0].length;
      const expected: number[] = [];
      let top = 0;
      let bottom = rows - 1;
      let left = 0;
      let right = cols - 1;
      while (top <= bottom && left <= right) {
        for (let c = left; c <= right; c += 1) expected.push(grid[top][c]);
        top += 1;
        for (let r = top; r <= bottom; r += 1) expected.push(grid[r][right]);
        right -= 1;
        if (top <= bottom) {
          for (let c = right; c >= left; c -= 1) expected.push(grid[bottom][c]);
          bottom -= 1;
        }
        if (left <= right) {
          for (let r = bottom; r >= top; r -= 1) expected.push(grid[r][left]);
          left += 1;
        }
      }
      assertEqual(actual, expected, 'spiral');
    },
  },
  {
    id: 'set-matrix-zeroes',
    property: '0 を含む行と列をすべて 0 にし、それ以外は保つ',
    raw: mapToText(
      fc
        .tuple(fc.integer({ min: 1, max: 3 }), fc.integer({ min: 1, max: 3 }))
        .chain(([rows, cols]) =>
          fc.array(
            fc.array(fc.integer({ min: 0, max: 4 }), { minLength: cols, maxLength: cols }),
            { minLength: rows, maxLength: rows },
          ),
        ),
      (grid) => grid.map((row) => row.join(' ')).join(' / '),
    ),
    check: ({ actual, args }) => {
      const [grid] = args as [number[][]];
      const zeroRows = new Set<number>();
      const zeroCols = new Set<number>();
      grid.forEach((row, r) =>
        row.forEach((value, c) => {
          if (value === 0) {
            zeroRows.add(r);
            zeroCols.add(c);
          }
        }),
      );
      const expected = grid.map((row, r) =>
        row.map((value, c) => (zeroRows.has(r) || zeroCols.has(c) ? 0 : value)),
      );
      assertEqual(actual, expected, 'zeroed');
    },
  },
  {
    id: 'happy-number',
    property: '桁の二乗和を繰り返して 1 に到達するかどうかと一致する',
    raw: mapToText(fc.integer({ min: 1, max: 200 }), (n) => String(n)),
    check: ({ actual, raw }) => {
      const n = Number(raw.trim());
      assertEqual(actual, isHappy(n), 'happy');
    },
  },
  {
    id: 'plus-one',
    property: '10 進数として 1 を足した桁列に一致する',
    raw: mapToText(
      fc
        .array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 6 })
        .filter((digits) => digits.length === 1 || digits[0] !== 0),
      (digits) => digits.join(', '),
    ),
    check: ({ actual, args }) => {
      const [digits] = args as [number[]];
      const expected = [...digits];
      let i = expected.length - 1;
      while (i >= 0 && expected[i] === 9) {
        expected[i] = 0;
        i -= 1;
      }
      if (i < 0) expected.unshift(1);
      else expected[i] += 1;
      assertEqual(actual, expected, 'plusOne');
    },
  },
  {
    id: 'multiply-strings',
    property: '2 数（文字列）の積を 10 進文字列で返す（先頭 0 なし）',
    raw: mapToText(
      fc.tuple(
        fc.integer({ min: 0, max: 9999 }),
        fc.integer({ min: 0, max: 9999 }),
      ),
      ([a, b]) => `${a}, ${b}`,
    ),
    check: ({ actual, args }) => {
      const [a, b] = args as [string, string];
      const expected = (BigInt(a || '0') * BigInt(b || '0')).toString();
      assertEqual(actual, expected, 'multiply');
    },
  },
  {
    id: 'detect-squares',
    property: '追加した点から数えた軸平行な正方形の数に一致する',
    raw: mapToText(
      fc
        .tuple(
          fc.array(
            fc.tuple(
              fc.integer({ min: 0, max: 1 }),
              fc.integer({ min: 0, max: 4 }),
              fc.integer({ min: 0, max: 4 }),
            ),
            { maxLength: 6 },
          ),
          fc.tuple(fc.integer({ min: 0, max: 4 }), fc.integer({ min: 0, max: 4 })),
        )
        .chain(([prefix, [x, y]]) => fc.constant([...prefix, [1, x, y] as const])),
      (ops) => ops.map(([kind, x, y]) => `${kind === 0 ? 'add' : 'count'} ${x} ${y}`).join('\n'),
    ),
    check: ({ actual, raw }) => {
      const count = new Map<string, number>();
      const key = (x: number, y: number) => `${x}:${y}`;
      const expected: number[] = [];
      for (const line of raw.split('\n')) {
        const [kind, xs, ys] = line.trim().split(/\s+/);
        const x = Number(xs);
        const y = Number(ys);
        if (kind === 'add') {
          count.set(key(x, y), (count.get(key(x, y)) ?? 0) + 1);
          continue;
        }
        let total = 0;
        for (let d = 1; d <= 4; d += 1) {
          for (const dx of [d, -d]) {
            for (const dy of [d, -d]) {
              const a = count.get(key(x + dx, y)) ?? 0;
              const b = count.get(key(x, y + dy)) ?? 0;
              const c = count.get(key(x + dx, y + dy)) ?? 0;
              total += a * b * c;
            }
          }
        }
        expected.push(total);
      }
      const actualNumbers = Array.isArray(actual)
        ? (actual as number[])
        : String(actual)
            .split(/\s+/)
            .filter(Boolean)
            .map(Number);
      assertEqual(actualNumbers, expected, 'squares');
    },
  },
];
