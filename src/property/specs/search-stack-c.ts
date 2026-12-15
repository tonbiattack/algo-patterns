import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, sortedNumbers } from '../helpers';

const MODE = 'ABCD';

function medianOf(a: number[], b: number[]): number {
  const merged = [...a, ...b].sort((x, y) => x - y);
  const n = merged.length;
  if (n % 2 === 1) return merged[(n - 1) / 2];
  return (merged[n / 2 - 1] + merged[n / 2]) / 2;
}

function lastStone(nums: number[]): number {
  const pile = [...nums];
  while (pile.length > 1) {
    pile.sort((x, y) => y - x);
    const first = pile.shift() as number;
    const second = pile.shift() as number;
    if (first !== second) pile.push(first - second);
  }
  return pile.length === 0 ? 0 : pile[0];
}

function leastInterval(tasks: string[], n: number): number {
  const freq = new Map<string, number>();
  for (const task of tasks) freq.set(task, (freq.get(task) ?? 0) + 1);
  const counts = [...freq.values()];
  const maxFreq = Math.max(...counts);
  const numMax = counts.filter((count) => count === maxFreq).length;
  return Math.max(tasks.length, (maxFreq - 1) * (n + 1) + numMax);
}

function kthValues(raw: string): number[] {
  const parts = raw.split('|').map((part) => part.trim());
  const k = Number(parts[0]);
  const initial = parts[1] === '-' || parts[1] === '' ? [] : parts[1].split(',').map(Number);
  const values = [...initial];
  const result: number[] = [];
  for (const op of parts.slice(2)) {
    const match = /^add\s+(-?\d+)$/.exec(op);
    if (!match) continue;
    values.push(Number(match[1]));
    values.sort((a, b) => b - a);
    result.push(values[k - 1]);
  }
  return result;
}

function dailyTemperatures(nums: number[]): number[] {
  return nums.map((value, i) => {
    for (let j = i + 1; j < nums.length; j += 1) {
      if (nums[j] > value) return j - i;
    }
    return 0;
  });
}

export const searchStackC: PropertySpec[] = [
  {
    id: 'median-of-two-sorted-arrays',
    property: '2 つの昇順配列をマージした中央値に一致する',
    raw: mapToText(
      fc
        .tuple(
          fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 5 }),
          fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 5 }),
        )
        .chain(([a, b]) => fc.constant([sortedNumbers(a), sortedNumbers(b)] as [number[], number[]])),
      ([a, b]) => `${a.join(', ')} | ${b.join(', ')}`,
    ),
    check: ({ actual, args }) => {
      const [a, b] = args as [number[], number[]];
      assertEqual(actual, medianOf(a, b), 'median');
    },
  },
  {
    id: 'last-stone-weight',
    property: '最大 2 個を削って差を戻す操作列の結果に一致する',
    raw: mapToText(
      fc.array(fc.integer({ min: 1, max: 12 }), { minLength: 1, maxLength: 6 }),
      (nums) => nums.join(', '),
    ),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      assertEqual(actual, lastStone(nums), 'lastStone');
    },
  },
  {
    id: 'task-scheduler',
    property: '最頻タスク数から求まる最短間隔に一致する',
    raw: mapToText(
      fc
        .tuple(
          fc.array(fc.constantFrom(...MODE.split('')), { minLength: 1, maxLength: 8 }),
          fc.integer({ min: 0, max: 3 }),
        )
        .chain(([tasks, n]) => fc.constant([tasks, n] as [string[], number])),
      ([tasks, n]) => `${tasks.join(',')} | ${n}`,
    ),
    check: ({ actual, args }) => {
      const [tasks, n] = args as [string[], number];
      assertEqual(actual, leastInterval(tasks, n), 'interval');
    },
  },
  {
    id: 'kth-largest-element-in-a-stream',
    property: '追加ごとの k 番目に大きい値の並びに一致する',
    raw: fc
      .tuple(
        fc.integer({ min: 1, max: 3 }),
        fc.array(fc.integer({ min: -10, max: 10 }), { maxLength: 4 }),
        fc.array(fc.integer({ min: -10, max: 10 }), { minLength: 1, maxLength: 4 }),
      )
      .chain(([k, initial, adds]) => {
        const safe = initial.length >= k ? initial : [...initial, ...Array.from({ length: k - initial.length }, () => 0)];
        return fc.constant(`${k} | ${safe.join(',')} | ${adds.map((v) => `add ${v}`).join(' | ')}`);
      }),
    check: ({ actual, raw }) => {
      const expected = kthValues(raw);
      const actualValues = Array.isArray(actual)
        ? (actual as number[])
        : String(actual)
            .split(/[,\s]+/)
            .filter(Boolean)
            .map(Number);
      assertEqual(actualValues, expected, 'kth');
    },
  },
  {
    id: 'k-closest-points-to-origin',
    property: 'k 個で原点に最も近く、同距離の境界以外は選び方が一意な距離集合に一致する',
    raw: mapToText(
      fc
        .tuple(
          fc.uniqueArray(
            fc.tuple(fc.integer({ min: -4, max: 4 }), fc.integer({ min: -4, max: 4 })),
            { minLength: 1, maxLength: 5 },
          ),
          fc.integer({ min: 1, max: 5 }),
        )
        .chain(([points, k]) => fc.constant([points, Math.min(k, points.length)] as const)),
      ([points, k]) =>
        `${points.map(([x, y]) => `(${x},${y})`).join(',')} | ${k}`,
    ),
    check: ({ actual, args }) => {
      const [points, k] = args as [Array<[number, number]>, number];
      const chosen = actual as Array<[number, number]>;
      assertTrue(Array.isArray(chosen) && chosen.length === k, 'k 個でない');
      const dist2 = ([x, y]: [number, number]) => x * x + y * y;
      const pool = points.map((p) => dist2(p)).sort((a, b) => a - b);
      const chosenDists = chosen.map((p) => dist2(p)).sort((a, b) => a - b);
      for (const p of chosen) {
        assertTrue(
          points.some(([x, y]) => x === p[0] && y === p[1]),
          `入力にない点: ${p}`,
        );
      }
      for (let i = 0; i < k; i += 1) {
        assertTrue(chosenDists[i] === pool[i], `距離の選び方が最小でない: ${chosenDists} vs ${pool}`);
      }
    },
  },
  {
    id: 'design-twitter',
    property: '各ユーザーのフィードが自分とフォロー先のツイートを新しい順に最大 10 件返す',
    raw: mapToText(
      fc
        .tuple(
          fc.array(
            fc.tuple(
              fc.integer({ min: 0, max: 2 }),
              fc.integer({ min: 1, max: 3 }),
              fc.integer({ min: 1, max: 20 }),
            ),
            { minLength: 1, maxLength: 6 },
          ),
          fc.tuple(fc.integer({ min: 1, max: 3 }), fc.integer({ min: 1, max: 3 })),
        )
        .chain(([ops, [a, b]]) => {
          const lines = ops.map(([kind, x, y]) => {
            if (kind === 0) return `post ${x} ${y}`;
            if (kind === 1) return `follow ${x} ${y}`;
            return `unfollow ${x} ${y}`;
          });
          lines.push(`getNewsFeed ${a}`, `getNewsFeed ${b}`);
          return fc.constant(lines.join('\n'));
        }),
      (text) => text,
    ),
    check: ({ actual, raw }) => {
      type Tweet = { time: number; id: number; user: number };
      const posts: Tweet[] = [];
      const follows = new Map<number, Set<number>>();
      const ensure = (u: number) => {
        if (!follows.has(u)) follows.set(u, new Set([u]));
      };
      let time = 0;
      const expected: number[][] = [];
      for (const line of raw.split('\n')) {
        const [cmd, xs, ys] = line.trim().split(/\s+/);
        if (cmd === 'post') {
          const user = Number(xs);
          ensure(user);
          posts.push({ time: time++, id: Number(ys), user });
        } else if (cmd === 'follow') {
          const a = Number(xs);
          const b = Number(ys);
          ensure(a);
          follows.get(a)?.add(b);
        } else if (cmd === 'unfollow') {
          const a = Number(xs);
          const b = Number(ys);
          ensure(a);
          if (a !== b) follows.get(a)?.delete(b);
        } else if (cmd === 'getNewsFeed') {
          const user = Number(xs);
          ensure(user);
          const followees = follows.get(user) as Set<number>;
          const feed = posts
            .filter((post) => followees.has(post.user))
            .sort((p, q) => q.time - p.time)
            .slice(0, 10)
            .map((post) => post.id);
          expected.push(feed);
        }
      }
      const actualFeeds = String(actual)
        .split('|')
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => JSON.parse(part) as number[]);
      assertEqual(actualFeeds, expected, 'feeds');
    },
  },
  {
    id: 'time-based-key-value-store',
    property: 'get が指定時刻以前で最新の set の値を返す（なければ空文字）',
    raw: mapToText(
      fc
        .tuple(
          fc.array(
            fc.tuple(
              fc.integer({ min: 0, max: 1 }),
              fc.constantFrom('a', 'b'),
              fc.constantFrom('x', 'y'),
              fc.integer({ min: 1, max: 5 }),
            ),
            { minLength: 1, maxLength: 8 },
          ),
          fc.tuple(fc.constantFrom('a', 'b'), fc.integer({ min: 1, max: 8 })),
        )
        .chain(([ops, [key, ts]]) => {
          let time = 0;
          const lines: string[] = [];
          for (const [kind, k, v, t] of ops) {
            time += t;
            if (kind === 0) lines.push(`set ${k} ${v} ${time}`);
            else lines.push(`get ${k} ${time}`);
          }
          lines.push(`get ${key} ${ts}`);
          return fc.constant(lines.join('\n'));
        }),
      (text) => text,
    ),
    check: ({ actual, raw }) => {
      const store = new Map<string, Array<[number, string]>>();
      const expected: string[] = [];
      for (const line of raw.split('\n')) {
        const parts = line.trim().split(/\s+/);
        if (parts[0] === 'set') {
          const time = Number(parts[3]);
          const list = store.get(parts[1]) ?? [];
          list.push([time, parts[2]]);
          store.set(parts[1], list);
        } else if (parts[0] === 'get') {
          const time = Number(parts[2]);
          const list = store.get(parts[1]) ?? [];
          let value = '';
          for (const [t, v] of list) {
            if (t <= time) value = v;
          }
          expected.push(value);
        }
      }
      const actualValues = String(actual)
        .split(',')
        .map((part) => part.trim().replace(/^"|"$/g, ''));
      assertEqual(actualValues, expected, 'values');
    },
  },
  {
    id: 'daily-temperatures',
    property: '各日について次に高い気温の日までの日数（なければ 0）に一致する',
    raw: mapToText(
      fc.array(fc.integer({ min: 30, max: 50 }), { minLength: 1, maxLength: 8 }),
      (nums) => nums.join(', '),
    ),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      assertEqual(actual, dailyTemperatures(nums), 'temps');
    },
  },
];
