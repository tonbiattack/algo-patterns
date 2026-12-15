import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, mapToText, parseNumberList, sortedNumbers } from '../helpers';

function parseInterval(text: string): [number, number] {
  const [start, end] = text.trim().split('-').map(Number);
  return [start, end];
}

function parseIntervals(text: string): Array<[number, number]> {
  const trimmed = text.trim();
  if (trimmed === '') return [];
  return trimmed.split(',').map((part) => parseInterval(part));
}

function insertInterval(
  intervals: Array<[number, number]>,
  next: [number, number],
): Array<[number, number]> {
  const sorted = [...intervals, next].sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const interval of sorted) {
    const last = merged[merged.length - 1];
    if (last && interval[0] <= last[1]) {
      last[1] = Math.max(last[1], interval[1]);
    } else {
      merged.push([...interval]);
    }
  }
  return merged;
}

function evaluateRpn(tokens: string[]): number {
  const stack: number[] = [];
  for (const token of tokens) {
    if (token === '+' || token === '-' || token === '*' || token === '/') {
      const b = stack.pop() as number;
      const a = stack.pop() as number;
      if (token === '+') stack.push(a + b);
      else if (token === '-') stack.push(a - b);
      else if (token === '*') stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else {
      stack.push(Number(token));
    }
  }
  return stack[0];
}

function minIntervals(
  intervals: Array<[number, number]>,
  queries: number[],
): number[] {
  return queries.map((query) => {
    let best = Infinity;
    for (const [start, end] of intervals) {
      if (start <= query && query <= end) best = Math.min(best, end - start + 1);
    }
    return Number.isFinite(best) ? best : -1;
  });
}

function carFleet(target: number, positions: number[], speeds: number[]): number {
  const cars = positions
    .map((position, i) => ({ position, speed: speeds[i] }))
    .sort((a, b) => b.position - a.position);
  let fleets = 0;
  let maxTime = -1;
  for (const car of cars) {
    const time = (target - car.position) / car.speed;
    if (time > maxTime) {
      fleets += 1;
      maxTime = time;
    }
  }
  return fleets;
}

const sortedIntervalPair = fc
  .array(
    fc
      .tuple(fc.integer({ min: 0, max: 8 }), fc.integer({ min: 0, max: 8 }))
      .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number]),
    { minLength: 1, maxLength: 4 },
  )
  .chain((raw) => {
    const sorted = [...raw].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const disjoint: Array<[number, number]> = [];
    for (const interval of sorted) {
      const last = disjoint[disjoint.length - 1];
      if (!last || interval[0] > last[1]) disjoint.push(interval);
    }
    return fc.constant(disjoint);
  });

const rpnTokens = fc
  .tuple(
    fc.tuple(fc.integer({ min: 1, max: 9 }), fc.integer({ min: 1, max: 9 }), fc.constantFrom('+', '-', '*', '/')),
    fc.tuple(fc.integer({ min: 1, max: 9 }), fc.constantFrom('+', '-', '*', '/'), fc.boolean()),
  )
  .chain(([[a, b, op1], [c, op2, wrap]]) => {
    const tokens = wrap
      ? [String(a), String(b), String(c), op2, op1]
      : [String(a), String(b), op1, String(c), op2];
    return fc.constant(tokens);
  });

const matrixInput = fc
  .tuple(
    fc.integer({ min: 1, max: 3 }),
    fc.integer({ min: 1, max: 3 }),
    fc.uniqueArray(fc.integer({ min: -20, max: 20 }), {
      minLength: 1,
      maxLength: 9,
    }),
    fc.integer({ min: -25, max: 25 }),
  )
  .chain(([rows, cols, values, target]) => {
    const pool = sortedNumbers(values);
    const need = rows * cols;
    const cells: number[] = [];
    for (let i = 0; i < need; i += 1) cells.push(pool[Math.min(i, pool.length - 1)] + (i >= pool.length ? i - pool.length + 1 : 0));
    // 厳密増加を保つ
    for (let i = 1; i < cells.length; i += 1) {
      if (cells[i] <= cells[i - 1]) cells[i] = cells[i - 1] + 1;
    }
    const matrix: number[][] = [];
    for (let r = 0; r < rows; r += 1) matrix.push(cells.slice(r * cols, (r + 1) * cols));
    const pick = target < cells[0] || target > cells[cells.length - 1] ? target : target;
    return fc.constant([matrix, pick] as [number[][], number]);
  });

export const searchStackD: PropertySpec[] = [
  {
    id: 'insert-interval',
    property: '新区間を挿入し、重なり・接触する区間を併合した列に一致する',
    raw: fc
      .tuple(
        sortedIntervalPair,
        fc.tuple(fc.integer({ min: 0, max: 8 }), fc.integer({ min: 0, max: 8 })),
      )
      .chain(([intervals, [a, b]]) => {
        const next: [number, number] = [Math.min(a, b), Math.max(a, b)];
        return fc.constant(
          `${intervals.map(([s, e]) => `${s}-${e}`).join(',')}\n${next[0]}-${next[1]}`,
        );
      }),
    check: ({ actual, raw }) => {
      const [first, second] = raw.split('\n');
      const intervals = parseIntervals(first);
      const next = parseInterval(second);
      assertEqual(actual, insertInterval(intervals, next), 'merged');
    },
  },
  {
    id: 'evaluate-reverse-polish-notation',
    property: '逆ポーランド記法をスタックで評価した値（除算は 0 方向切り捨て）に一致する',
    raw: mapToText(rpnTokens, (tokens) => tokens.join(', ')),
    check: ({ actual, raw }) => {
      const tokens = raw.split(',').map((token) => token.trim());
      assertEqual(actual, evaluateRpn(tokens), 'rpn');
    },
  },
  {
    id: 'find-minimum-in-rotated-sorted-array',
    property: '回転した昇順配列の最小値に一致する',
    raw: mapToText(
      fc
        .tuple(
          fc.uniqueArray(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 7 }),
          fc.integer({ min: 0, max: 6 }),
        )
        .chain(([values, rotation]) => {
          const sorted = sortedNumbers(values);
          const k = rotation % sorted.length;
          const rotated = [...sorted.slice(k), ...sorted.slice(0, k)];
          return fc.constant(rotated);
        }),
      (nums) => nums.join(', '),
    ),
    check: ({ actual, raw }) => {
      const nums = parseNumberList(raw);
      assertEqual(actual, Math.min(...nums), 'min');
    },
  },
  {
    id: 'minimum-interval-to-include-each-query',
    property: '各クエリを含む区間の最小長（なければ -1）の並びに一致する',
    raw: fc
      .tuple(
        fc.array(
          fc
            .tuple(fc.integer({ min: 0, max: 10 }), fc.integer({ min: 0, max: 10 }))
            .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number]),
          { minLength: 1, maxLength: 4 },
        ),
        fc.array(fc.integer({ min: 0, max: 10 }), { minLength: 1, maxLength: 4 }),
      )
      .chain(([intervals, queries]) => {
        const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
        return fc.constant(
          `${sorted.map(([s, e]) => `${s}-${e}`).join(',')}\n${queries.join(', ')}`,
        );
      }),
    check: ({ actual, raw }) => {
      const [first, second] = raw.split('\n');
      const intervals = parseIntervals(first);
      const queries = parseNumberList(second);
      assertEqual(actual, minIntervals(intervals, queries), 'lengths');
    },
  },
  {
    id: 'search-a-2d-matrix',
    property: '各行・各列が昇順の行列で target の有無に一致する',
    raw: mapToText(
      matrixInput,
      ([matrix, target]) => `${matrix.map((row) => row.join(' ')).join('; ')} | ${target}`,
    ),
    check: ({ actual, raw }) => {
      const [gridText, targetText] = raw.split(' | ');
      const matrix = gridText.split(';').map((row) => row.trim().split(/\s+/).map(Number));
      const target = Number(targetText);
      const found = matrix.some((row) => row.includes(target));
      assertEqual(actual, found, 'found');
    },
  },
  {
    id: 'car-fleet',
    property: '目的地に同じ時刻で着く車を 1 つの隊にまとめた隊数に一致する',
    raw: fc
      .tuple(
        fc.integer({ min: 2, max: 20 }),
        fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 5, maxLength: 5 }),
        fc.integer({ min: 1, max: 5 }),
      )
      .chain(([target, speeds, count]) => {
        const positions = Array.from({ length: count }, (_, i) => (i * 3 + target) % target)
          .filter((value, index, all) => all.indexOf(value) === index);
        return fc.constant(
          `${target} | ${positions.join(',')} | ${positions.map((_, i) => speeds[i]).join(',')}`,
        );
      }),
    check: ({ actual, raw }) => {
      const [targetText, positionsText, speedsText] = raw.split(' | ');
      const positions = positionsText.split(',').map(Number);
      const speeds = speedsText.split(',').map(Number);
      assertEqual(actual, carFleet(Number(targetText), positions, speeds), 'fleets');
    },
  },
  {
    id: 'meeting-rooms',
    property: '区間がすべて重ならないときだけ true に一致する',
    raw: mapToText(
      fc.array(
        fc
          .tuple(fc.integer({ min: 0, max: 10 }), fc.integer({ min: 0, max: 10 }))
          .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number]),
        { minLength: 1, maxLength: 5 },
      )
      .chain((intervals) => {
        const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
        return fc.constant(sorted.map(([s, e]) => `${s}-${e}`).join(','));
      }),
      (text) => text,
    ),
    check: ({ actual, raw }) => {
      const intervals = parseIntervals(raw);
      const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let ok = true;
      for (let i = 1; i < sorted.length; i += 1) {
        if (sorted[i][0] < sorted[i - 1][1]) ok = false;
      }
      assertEqual(actual, ok, 'available');
    },
  },
];
