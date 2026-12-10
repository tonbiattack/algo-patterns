/**
 * 愚直解と最適解を並べて再生するためのデータ。
 *
 * 2 つのトレースは同じ入力から作る。片方が早く終わっても、もう片方は
 * 最後のフレームを保ったまま止まる。ここでは「操作回数」を比較の指標にし、
 * 実行時間は使わない（環境依存で、教材の主張の根拠にならないため）。
 */
import { arr, mapOf, ptr, range, table, TraceBuilder, vars } from '../engine/kit';
import type { Frame } from '../engine/types';
import type { Trace } from '../engine/types';

export interface ComparisonSide {
  label: string;
  technique: string;
  complexity: string;
  /** 数えている操作 */
  metric: string;
  code: string;
  run: (raw: string) => Trace;
}

export interface ComparisonPreset {
  label: string;
  input: string;
  note: string;
}

export interface Comparison {
  id: string;
  title: string;
  problem: string;
  lessonIds: string[];
  /** 教材 id → 表示用の短いタイトル（教材レジストリ全体を読み込まないため） */
  lessonTitles: Record<string, string>;
  /** それぞれの手法が使える条件 */
  when: { left: string; right: string };
  /** 見落としやすい誤用 */
  misuse: string;
  /** 条件を変えると片方が壊れる例 */
  counterexample: string;
  presets: ComparisonPreset[];
  left: ComparisonSide;
  right: ComparisonSide;
  /** どちらを選ぶか（トレードオフ） */
  conclusion: string;
}

function numbersBefore(raw: string): number[] {
  const [head] = raw.split('|');
  return head
    .split(',')
    .map((token) => Number(token.trim()))
    .filter((value) => Number.isFinite(value));
}

function targetAfter(raw: string): number {
  const [, tail] = raw.split('|');
  return Number((tail ?? '').trim());
}

function arrayFrame(values: (number | string)[], active: number[], done: number[] = []): Frame {
  return {
    arrays: [
      arr(values, {
        label: 'nums',
        marks: [
          ...active.map((index) => ({ index, tone: 'active' as const })),
          ...done.map((index) => ({ index, tone: 'done' as const })),
        ],
      }),
    ],
  };
}

/* ---------------------------------------------------------------- 2 数の和 */

function twoPointerRun(raw: string): Trace {
  const nums = numbersBefore(raw);
  const target = targetAfter(raw);
  const t = new TraceBuilder();
  let lo = 0;
  let hi = nums.length - 1;
  let comparisons = 0;

  t.push(1, `整列済みの配列 ${nums.join(', ')} の両端から始める。`, arrayFrame(nums, [lo, hi]), {
    vars: vars(['lo', lo], ['hi', hi], ['比較', comparisons]),
  });

  while (lo < hi) {
    comparisons += 1;
    const sum = nums[lo] + nums[hi];
    t.push(3, `nums[${lo}] + nums[${hi}] = ${nums[lo]} + ${nums[hi]} = ${sum} を目標 ${target} と比べる。`, arrayFrame(nums, [lo, hi]), {
      vars: vars(['lo', lo], ['hi', hi], ['和', sum, sum === target ? 'done' : 'compare'], ['比較', comparisons]),
    });
    if (sum === target) {
      t.push(4, `ちょうど ${target} になった。位置 ${lo} と ${hi} が答え。`, arrayFrame(nums, [lo, hi], [lo, hi]), {
        vars: vars(['答え', `[${nums[lo]}, ${nums[hi]}]`, 'done'], ['比較', comparisons]),
      });
      return t.done(`[${lo}, ${hi}]`);
    }
    if (sum < target) {
      lo += 1;
      t.push(5, `${sum} < ${target}。もっと大きい和が要るので、左を 1 つ進める。`, arrayFrame(nums, [lo, hi]), {
        vars: vars(['lo', lo], ['hi', hi], ['比較', comparisons]),
      });
    } else {
      hi -= 1;
      t.push(6, `${sum} > ${target}。もっと小さい和が要るので、右を 1 つ戻す。`, arrayFrame(nums, [lo, hi]), {
        vars: vars(['lo', lo], ['hi', hi], ['比較', comparisons]),
      });
    }
  }

  t.push(7, '交差した。和が目標になる 2 要素は無い。', arrayFrame(nums, []), {
    vars: vars(['答え', '[]', 'warn'], ['比較', comparisons]),
  });
  return t.done('[]');
}

function hashRun(raw: string): Trace {
  const nums = numbersBefore(raw);
  const target = targetAfter(raw);
  const t = new TraceBuilder();
  const seen = new Map<number, number>();
  let lookups = 0;

  const frame = (active: number | null, done: number[] = []) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, 'i')],
        marks: [
          ...(active === null ? [] : [{ index: active, tone: 'active' as const }]),
          ...done.map((index) => ({ index, tone: 'done' as const })),
        ],
      }),
    ],
    maps: [mapOf([...seen.entries()], { label: 'seen — 値 → 位置' })],
  });

  t.push(1, '空の Map を用意する。値 → 位置 を記録する。', frame(null), { vars: vars(['参照', lookups]) });

  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    lookups += 1;
    t.push(3, `i = ${i}。必要となる補数は ${target} − ${nums[i]} = ${need}。Map を 1 回参照する。`, frame(i), {
      vars: vars(['i', i], ['need', need, 'compare'], ['参照', lookups]),
    });
    if (seen.has(need)) {
      const j = seen.get(need)!;
      t.push(5, `補数 ${need} は位置 ${j} にある。${need} + ${nums[i]} = ${target}。`, frame(i, [j, i]), {
        vars: vars(['i', i], ['need', need, 'done'], ['j', j, 'done'], ['参照', lookups]),
      });
      return t.done(`[${j}, ${i}]`);
    }
    seen.set(nums[i], i);
    t.push(6, `補数は無い。nums[${i}] = ${nums[i]} を位置 ${i} として記録する。`, frame(i), {
      vars: vars(['i', i], ['登録', `${nums[i]} → ${i}`], ['参照', lookups]),
    });
  }

  t.push(7, '最後まで見つからなかった。', frame(null), { vars: vars(['答え', '[]', 'warn'], ['参照', lookups]) });
  return t.done('[]');
}

/* ------------------------------------------- 重複なし最長部分文字列 */

function bruteLongestRun(raw: string): Trace {
  const chars = raw.trim().split('');
  const t = new TraceBuilder();
  let best = 0;
  let comparisons = 0;

  const frame = (from: number, to: number, bestRange: [number, number] | null) => ({
    arrays: [
      arr(chars, {
        label: 's',
        ranges: [
          ...(bestRange ? [range(bestRange[0], bestRange[1], '最長', 'done' as const)] : []),
          ...(to >= from ? [range(from, to, 'いまの窓')] : []),
        ],
      }),
    ],
  });

  for (let from = 0; from < chars.length; from += 1) {
    const seen = new Set<string>();
    for (let to = from; to < chars.length; to += 1) {
      comparisons += 1;
      if (seen.has(chars[to])) break;
      seen.add(chars[to]);
      if (to - from + 1 > best) best = to - from + 1;
      t.push(4, `開始 ${from}、終了 ${to} の部分文字列「${chars.slice(from, to + 1).join('')}」は重複なし。長さ ${to - from + 1}。`, frame(from, to, null), {
        vars: vars(['from', from], ['to', to], ['最長', best, 'done'], ['比較', comparisons]),
      });
    }
  }

  t.push(6, `すべての開始位置を試した。最長は ${best} 文字。`, frame(0, chars.length - 1, null), {
    vars: vars(['答え', best, 'done'], ['比較', comparisons]),
  });
  return t.done(String(best));
}

function windowLongestRun(raw: string): Trace {
  const chars = raw.trim().split('');
  const t = new TraceBuilder();
  const last = new Map<string, number>();
  let left = 0;
  let best = 0;
  let bestRange: [number, number] = [0, 0];
  let touched = 0;

  const frame = (right: number) => ({
    arrays: [
      arr(chars, {
        label: 's',
        ranges: [
          range(bestRange[0], bestRange[1], '最長', 'done' as const),
          ...(right >= left ? [range(left, right, 'いまの窓')] : []),
        ],
      }),
    ],
    maps: [mapOf([...last.entries()], { label: '最後に現れた位置' })],
  });

  t.push(1, '左右のポインタで窓を作る。窓の中は重複なしを保つ。', frame(0), {
    vars: vars(['left', left], ['最長', best]),
  });

  for (let right = 0; right < chars.length; right += 1) {
    touched += 1;
    const ch = chars[right];
    if (last.has(ch) && last.get(ch)! >= left) {
      left = last.get(ch)! + 1;
      t.push(4, `'${ch}' は位置 ${last.get(ch)} にあった。窓の左端を ${left} まで進める。`, frame(right), {
        vars: vars(['left', left], ['right', right], ['窓', chars.slice(left, right + 1).join('')]),
      });
    }
    last.set(ch, right);
    if (right - left + 1 > best) {
      best = right - left + 1;
      bestRange = [left, right];
    }
    t.push(5, `'${ch}' を位置 ${right} に更新。いまの窓は「${chars.slice(left, right + 1).join('')}」（長さ ${right - left + 1}）。`, frame(right), {
      vars: vars(['left', left], ['right', right], ['最長', best, 'done'], ['参照', touched]),
    });
  }

  t.push(6, `右端を 1 回ずつ動かしただけ。最長は ${best} 文字。`, frame(chars.length - 1), {
    vars: vars(['答え', best, 'done'], ['参照', touched]),
  });
  return t.done(String(best));
}

/* --------------------------------------------- 和が k の連続部分配列 */

function bruteSubarrayRun(raw: string): Trace {
  const nums = numbersBefore(raw);
  const target = targetAfter(raw);
  const t = new TraceBuilder();
  let count = 0;
  let sums = 0;

  t.push(1, `すべての開始位置と終了位置の組を試す。目標は ${target}。`, arrayFrame(nums, []), {
    vars: vars(['個数', count]),
  });

  for (let from = 0; from < nums.length; from += 1) {
    let sum = 0;
    for (let to = from; to < nums.length; to += 1) {
      sum += nums[to];
      sums += 1;
      const ok = sum === target;
      if (ok) count += 1;
      t.push(3, `区間 [${from}, ${to}] の和は ${sum}。${ok ? '目標と一致。' : '一致しない。'}`, {
        arrays: [
          arr(nums, {
            label: 'nums',
            ranges: [range(from, to, `和 ${sum}`, ok ? 'done' : 'active')],
          }),
        ],
      }, { vars: vars(['from', from], ['to', to], ['和', sum], ['個数', count, ok ? 'done' : 'compare'], ['加算', sums]) });
    }
  }

  t.push(4, `見つかった区間は ${count} 個。`, arrayFrame(nums, []), {
    vars: vars(['答え', count, 'done'], ['加算', sums]),
  });
  return t.done(String(count));
}

function prefixRun(raw: string): Trace {
  const nums = numbersBefore(raw);
  const target = targetAfter(raw);
  const t = new TraceBuilder();
  const seen = new Map<number, number>([[0, 1]]);
  let prefix = 0;
  let count = 0;
  let lookups = 0;

  const frame = (active: number | null) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, 'i')],
        marks: active === null ? [] : [{ index: active, tone: 'active' as const }],
      }),
    ],
    maps: [mapOf([...seen.entries()], { label: '累積和 → 出現回数' })],
  });

  t.push(1, '累積和を 1 回走査で作り、途中の累積和を Map に記録する。', frame(null), {
    vars: vars(['累積', prefix], ['個数', count]),
  });

  for (let i = 0; i < nums.length; i += 1) {
    prefix += nums[i];
    lookups += 1;
    const need = prefix - target;
    const found = seen.get(need) ?? 0;
    count += found;
    t.push(4, `累積和は ${prefix}。${prefix} − ${target} = ${need} が過去に出ていれば、その区間の和は ${target}。`, frame(i), {
      vars: vars(['i', i], ['累積', prefix], ['need', need, 'compare'], ['見つかった', found, found > 0 ? 'done' : 'muted'], ['参照', lookups]),
    });
    seen.set(prefix, (seen.get(prefix) ?? 0) + 1);
    t.push(5, `累積和 ${prefix} の出現回数を 1 増やす。`, frame(i), {
      vars: vars(['累積', prefix], ['個数', count, 'done'], ['参照', lookups]),
    });
  }

  t.push(6, `和が ${target} になる区間は ${count} 個。`, frame(null), {
    vars: vars(['答え', count, 'done'], ['参照', lookups]),
  });
  return t.done(String(count));
}

/* ------------------------------------------------------ BFS と DFS */

interface Grid {
  cells: string[][];
  start: [number, number];
  goal: [number, number];
}

function parseGrid(raw: string): Grid {
  const rows = raw
    .trim()
    .split(/[|\n]/)
    .map((row) => row.trim())
    .filter(Boolean);
  const cells = rows.map((row) => row.split(''));
  let start: [number, number] = [0, 0];
  let goal: [number, number] = [cells.length - 1, (cells[0]?.length ?? 1) - 1];
  cells.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell === 'S') start = [r, c];
      if (cell === 'E') goal = [r, c];
    }),
  );
  return { cells, start, goal };
}

function gridFrame(grid: Grid, visited: Set<string>, current: [number, number], extra: [number, number][] = []): Frame {
  const rows = grid.cells.map((row, r) =>
    row.map((cell, c) => {
      const key = `${r},${c}`;
      if (r === current[0] && c === current[1]) return '@';
      if (visited.has(key)) return '·';
      return cell;
    }),
  );
  return {
    arrays: rows.map((values, index) =>
      arr(values, {
        label: `行 ${index}`,
        marks: extra
          .filter(([r]) => r === index)
          .map(([, c]) => ({ index: c, tone: 'warn' as const })),
      }),
    ),
  };
}

function neighbours(grid: Grid, [r, c]: [number, number]): [number, number][] {
  return [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ].filter(([nr, nc]) => {
    const cell = grid.cells[nr]?.[nc];
    return cell !== undefined && cell !== '#';
  }) as [number, number][];
}

function bfsRun(raw: string): Trace {
  const grid = parseGrid(raw);
  const t = new TraceBuilder();
  const visited = new Set<string>();
  const queue: [number, number][] = [grid.start];
  const dist = new Map<string, number>([[grid.start.join(','), 0]]);
  let steps = 0;

  t.push(1, 'S から始め、近い順に 1 マスずつ広げる。', gridFrame(grid, visited, grid.start), {
    vars: vars(['待ち', queue.length], ['距離', 0]),
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    const key = current.join(',');
    visited.add(key);
    steps += 1;
    const distance = dist.get(key) ?? 0;
    if (key === grid.goal.join(',')) {
      t.push(5, `E に到達。最短距離は ${distance}。近い順に広げたので、これより短い経路はない。`, gridFrame(grid, visited, current), {
        vars: vars(['距離', distance, 'done'], ['訪問', steps]),
      });
      return t.done(`${distance} 手`);
    }
    for (const next of neighbours(grid, current)) {
      const nextKey = next.join(',');
      if (visited.has(nextKey) || dist.has(nextKey)) continue;
      dist.set(nextKey, distance + 1);
      queue.push(next);
    }
    t.push(4, `(${current[0]}, ${current[1]}) を訪問。距離 ${distance} の近傍を待ち行列に積む。`, gridFrame(grid, visited, current), {
      vars: vars(['距離', distance], ['待ち', queue.length], ['訪問', steps]),
    });
  }

  t.push(6, '到達できなかった。', gridFrame(grid, visited, grid.start), { vars: vars(['答え', '到達不能', 'warn'], ['訪問', steps]) });
  return t.done('到達不能');
}

function dfsRun(raw: string): Trace {
  const grid = parseGrid(raw);
  const t = new TraceBuilder();
  const visited = new Set<string>();
  const stack: { cell: [number, number]; depth: number; path: [number, number][] }[] = [
    { cell: grid.start, depth: 0, path: [grid.start] },
  ];
  let steps = 0;

  t.push(1, 'S から 1 本の道を最後まで進み、行き止まりで戻る。', gridFrame(grid, visited, grid.start), {
    vars: vars(['深さ', 0]),
  });

  while (stack.length > 0) {
    const { cell, depth, path } = stack.pop()!;
    const key = cell.join(',');
    if (visited.has(key)) continue;
    visited.add(key);
    steps += 1;
    if (key === grid.goal.join(',')) {
      t.push(6, `E に到達。見つけた経路は ${depth} 手。ただし最短とは限らない。`, gridFrame(grid, visited, cell, path), {
        vars: vars(['深さ', depth, 'done'], ['訪問', steps]),
      });
      return t.done(`${depth} 手`);
    }
    for (const next of neighbours(grid, cell)) {
      const nextKey = next.join(',');
      if (visited.has(nextKey)) continue;
      stack.push({ cell: next, depth: depth + 1, path: [...path, next] });
    }
    t.push(4, `(${cell[0]}, ${cell[1]}) を訪問。行ける先を積んで、戻る。`, gridFrame(grid, visited, cell), {
      vars: vars(['深さ', depth], ['訪問', steps]),
    });
  }

  t.push(7, '到達できなかった。', gridFrame(grid, visited, grid.start), { vars: vars(['答え', '到達不能', 'warn'], ['訪問', steps]) });
  return t.done('到達不能');
}

/* ------------------------------------------------------ 貪欲法と DP */

function bruteCoinsRun(raw: string): Trace {
  const [head, tail] = raw.split('|');
  const coins = (head ?? '').split(',').map(Number).filter(Number.isFinite).sort((a, b) => b - a);
  const amount = Number((tail ?? '').trim());
  const t = new TraceBuilder();
  const used: number[] = [];
  let rest = amount;

  t.push(1, `大きい硬貨から順に、入るだけ使う。目標は ${amount}。`, {
    arrays: [arr(coins, { label: 'coins（大きい順）', marks: used.map((coin) => ({ index: coins.indexOf(coin), tone: 'done' as const })) })],
  }, { vars: vars(['残り', rest]) });

  for (const coin of coins) {
    while (rest >= coin) {
      rest -= coin;
      used.push(coin);
      t.push(3, `${coin} を使う。残りは ${rest}。`, {
        arrays: [arr(coins, { label: 'coins', marks: used.map((value) => ({ index: coins.indexOf(value), tone: 'done' as const })) })],
      }, { vars: vars(['使った', used.join(' + '), 'done'], ['残り', rest]) });
    }
  }

  if (rest !== 0) {
    t.push(5, `残り ${rest} は作れない。`, { arrays: [arr(coins, { label: 'coins' })] }, { vars: vars(['答え', '作れない', 'warn']) });
    return t.done('作れない');
  }
  t.push(5, `合計 ${used.join(' + ')} = ${amount}。使った枚数は ${used.length} 枚。`, {
    arrays: [arr(coins, { label: 'coins', marks: used.map((value) => ({ index: coins.indexOf(value), tone: 'done' as const })) })],
  }, { vars: vars(['答え', `${used.length} 枚`, 'done'], ['内訳', used.join(' + ')]) });
  return t.done(`${used.length} 枚 (${used.join(' + ')})`);
}

function dpCoinsRun(raw: string): Trace {
  const [head, tail] = raw.split('|');
  const coins = (head ?? '').split(',').map(Number).filter(Number.isFinite);
  const amount = Number((tail ?? '').trim());
  const t = new TraceBuilder();
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  let transitions = 0;

  const tableFrame = (current: number) => ({
    table: table(
      [dp.map((value) => (value === Infinity ? null : value))],
      {
        rowLabels: ['dp[金額]'],
        colLabels: Array.from({ length: amount + 1 }, (_, i) => String(i)),
        marks: [{ row: 0, col: current, tone: 'active' as const }],
        indexBase: 0,
      },
    ),
  });

  t.push(1, 'dp[金額] = その金額を作る最小枚数。0 円は 0 枚。', tableFrame(0), {
    vars: vars(['dp[0]', 0]),
  });

  for (let value = 1; value <= amount; value += 1) {
    for (const coin of coins) {
      if (coin > value) continue;
      transitions += 1;
      if (dp[value - coin] + 1 < dp[value]) dp[value] = dp[value - coin] + 1;
    }
    t.push(4, `${value} 円の最小枚数を、各硬貨で「1 枚足す」候補と比べて決める。`, tableFrame(value), {
      vars: vars(['金額', value], ['dp', dp[value] === Infinity ? '∞' : dp[value], dp[value] === Infinity ? 'warn' : 'done'], ['遷移', transitions]),
    });
  }

  const answer = dp[amount] === Infinity ? '作れない' : `${dp[amount]} 枚`;
  t.push(6, `dp[${amount}] = ${answer}。すべての金額を 1 回ずつ見ただけ。`, tableFrame(amount), {
    vars: vars(['答え', answer, 'done'], ['遷移', transitions]),
  });
  return t.done(answer);
}

/* ------------------------------------------------ ヒープとソート */

function sortKthRun(raw: string): Trace {
  const nums = numbersBefore(raw);
  const k = targetAfter(raw);
  const t = new TraceBuilder();
  let comparisons = 0;
  const sorted = [...nums];

  t.push(1, `全要素を昇順に並べ、後ろから ${k} 番目を返す。`, arrayFrame(sorted, []), {
    vars: vars(['k', k]),
  });

  for (let i = 1; i < sorted.length; i += 1) {
    let j = i;
    while (j > 0 && sorted[j - 1] > sorted[j]) {
      comparisons += 1;
      [sorted[j - 1], sorted[j]] = [sorted[j], sorted[j - 1]];
      j -= 1;
    }
    comparisons += 1;
    t.push(3, `${i} 番目までを整列した。ここまで ${comparisons} 回の比較。`, arrayFrame(sorted, [i]), {
      vars: vars(['i', i], ['比較', comparisons]),
    });
  }

  const value = sorted[sorted.length - k];
  t.push(5, `${k} 番目に大きい値は ${value}。全要素を並べ替えてから選んだ。`, arrayFrame(sorted, [sorted.length - k], [sorted.length - k]), {
    vars: vars(['答え', value, 'done'], ['比較', comparisons]),
  });
  return t.done(String(value));
}

function heapKthRun(raw: string): Trace {
  const nums = numbersBefore(raw);
  const k = targetAfter(raw);
  const t = new TraceBuilder();
  const heap: number[] = [];
  let operations = 0;

  const frame = (active: number | null) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, 'i')],
        marks: active === null ? [] : [{ index: active, tone: 'active' as const }],
      }),
      arr(heap, { label: `最小ヒープ（サイズ ${heap.length} / 上限 ${k}）`, size: 'sm' }),
    ],
  });

  t.push(1, `サイズ ${k} の最小ヒープを保つ。根が「いまの k 番目」になる。`, frame(null), {
    vars: vars(['ヒープ', '空']),
  });

  for (let i = 0; i < nums.length; i += 1) {
    operations += 1;
    if (heap.length < k) {
      heap.push(nums[i]);
      heap.sort((a, b) => a - b);
      t.push(3, `${nums[i]} をヒープに入れる。まだ ${k} 個に満たない。`, frame(i), {
        vars: vars(['i', i], ['ヒープ', heap.join(', ') || '空'], ['操作', operations]),
      });
    } else if (nums[i] > heap[0]) {
      heap[0] = nums[i];
      heap.sort((a, b) => a - b);
      t.push(4, `${nums[i]} は根（${heap[0]}）より大きいので入れ替える。`, frame(i), {
        vars: vars(['i', i], ['ヒープ', heap.join(', ')], ['操作', operations]),
      });
    } else {
      t.push(4, `${nums[i]} は根以下。k 番目より小さいので捨てる。`, frame(i), {
        vars: vars(['i', i], ['ヒープ', heap.join(', ')], ['操作', operations]),
      });
    }
  }

  t.push(6, `走査が終わった。根 ${heap[0]} が ${k} 番目に大きい値。`, frame(null), {
    vars: vars(['答え', heap[0], 'done'], ['操作', operations]),
  });
  return t.done(String(heap[0]));
}

/* ------------------------------------------------------------ 一覧 */

export const COMPARISONS: Comparison[] = [
  {
    id: 'two-pointers-vs-hash',
    title: '2 ポインタ vs ハッシュマップ（整列済みの 2 数の和）',
    problem:
      '整列済みの整数列 nums と目標値 target が与えられる。和が target になる 2 つの位置を返す。',
    lessonIds: ['two-sum-sorted', 'two-sum'],
    lessonTitles: { 'two-sum-sorted': 'ソート済み配列の 2 数の和', 'two-sum': '2 数の和を 1 回の走査で見つける' },
    when: {
      left: '配列が昇順に整列済みで、返すものが位置である',
      right: '配列の順序を問わない（整列されていなくてよい）',
    },
    misuse: '2 ポインタは「整列済み」を暗黙の前提にしている。整列されていない配列に使うと、正しい組を取りこぼす。',
    counterexample: '反例: 7, 1, 11, 2 に目標 9。整列されていないので、2 ポインタは両端から詰めても 2 + 7 を見つけられない（ハッシュは見つける）。',
    presets: [
      { label: '基本（整列済み）', input: '1,2,4,7,11|9', note: '2 + 7 = 9。両端から詰めると 3 回の比較で当たる。' },
      { label: '反例（未整列）', input: '2,7,11,1|9', note: '2 ポインタは整列を前提とするため、この入力では答えを落とす。ハッシュは 2 + 7 を見つける。' },
      { label: '見つからない', input: '1,3,5|10', note: '交差して終了。' },
    ],
    left: {
      label: '2 ポインタ',
      technique: '両端から詰める',
      complexity: 'O(n) 時間 / O(1) 追加メモリ',
      metric: '比較回数',
      code: `let lo = 0, hi = nums.length - 1;
while (lo < hi) {
  const sum = nums[lo] + nums[hi];
  if (sum === target) return [lo, hi];
  if (sum < target) lo++;
  else hi--;
}
return [];`,
      run: twoPointerRun,
    },
    right: {
      label: 'ハッシュマップ',
      technique: '補数を覚える',
      complexity: 'O(n) 時間 / O(n) 追加メモリ',
      metric: '参照回数',
      code: `const seen = new Map<number, number>();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need)!, i];
  seen.set(nums[i], i);
}
return [];`,
      run: hashRun,
    },
    conclusion:
      '両方 O(n) で、速度だけなら大差ない。メモリを O(1) に抑えたいなら 2 ポインタ（ただし整列済みが条件）、入力を整列できない・順序を保ちたいならハッシュ。',
  },
  {
    id: 'sliding-window-vs-brute',
    title: 'スライディングウィンドウ vs 総当たり（重複なし最長部分文字列）',
    problem: '文字列 s が与えられる。同じ文字を含まない連続部分文字列のうち、最長の長さを返す。',
    lessonIds: ['longest-unique-substring'],
    lessonTitles: { 'longest-unique-substring': '重複のない最長部分文字列' },
    when: {
      left: '連続区間で、窓を広げたときの条件が単調に悪化する（重複が増えるだけ）',
      right: 'どんな入力でも確実に正しいが、O(n²) 以上かかる',
    },
    misuse: '「重複を消すために左端を 1 つずつ進める」実装は、同じ文字の位置を飛ばせないため O(n²) になりうる。',
    counterexample: '反例ではないが、負の数を含む「和」の窓では、広げても条件が単調に悪化しないため、この形の窓は使えない。',
    presets: [
      { label: '基本', input: 'abcabcbb', note: '最長は abc の 3 文字。' },
      { label: '同じ文字だけ', input: 'bbbbb', note: '窓は毎回 1 文字に縮む。' },
      { label: '全部異なる', input: 'abcdef', note: '窓がそのまま伸びる。' },
    ],
    left: {
      label: 'スライディングウィンドウ',
      technique: '右を伸ばし、重複したら左を飛ばす',
      complexity: 'O(n) 時間 / O(文字種) メモリ',
      metric: '参照回数',
      code: `const last = new Map<string, number>();
let left = 0, best = 0;
for (let right = 0; right < s.length; right++) {
  const ch = s[right];
  if (last.has(ch) && last.get(ch)! >= left) left = last.get(ch)! + 1;
  last.set(ch, right);
  best = Math.max(best, right - left + 1);
}`,
      run: windowLongestRun,
    },
    right: {
      label: '総当たり',
      technique: 'すべての開始位置から延ばす',
      complexity: 'O(n²) 時間 / O(文字種) メモリ',
      metric: '比較回数',
      code: `let best = 0;
for (let from = 0; from < s.length; from++) {
  const seen = new Set<string>();
  for (let to = from; to < s.length; to++) {
    if (seen.has(s[to])) break;
    seen.add(s[to]);
    best = Math.max(best, to - from + 1);
  }
}`,
      run: bruteLongestRun,
    },
    conclusion:
      '窓の条件が単調ならスライディングウィンドウが圧勝する。単調性が崩れる問題（負数を含む和など）では、総当たりか累積和に戻る。',
  },
  {
    id: 'prefix-sum-vs-brute',
    title: '累積和 + ハッシュ vs 総当たり（和が k の連続部分配列）',
    problem: '整数列 nums（負の数を許す）と整数 k が与えられる。和が k になる連続部分配列の個数を返す。',
    lessonIds: ['subarray-sum-k'],
    lessonTitles: { 'subarray-sum-k': '和が k になる連続部分配列の個数' },
    when: {
      left: '連続区間の和を、区間の数だけ数える必要がある',
      right: '入力が小さく、単純に書きたい',
    },
    misuse: '累積和を使っても、毎回 Map を作り直すと O(n²)。1 回の走査で「途中の累積和」を記録する。',
    counterexample: '負の数があると、スライディングウィンドウの「広げる／縮める」では個数を数えられない（累積和なら数えられる）。',
    presets: [
      { label: '基本', input: '1,1,1|2', note: '区間 [0,1] と [1,2] の 2 個。' },
      { label: '負の数を含む', input: '1,-1,1|1', note: '窓では扱いにくいが、累積和なら数えられる。' },
      { label: '0 を含む', input: '0,0|0', note: '空でない区間 3 個。' },
    ],
    left: {
      label: '累積和 + ハッシュ',
      technique: 'prefix[i] − prefix[j] = k を数える',
      complexity: 'O(n) 時間 / O(n) メモリ',
      metric: '参照回数',
      code: `const seen = new Map([[0, 1]]);
let prefix = 0, count = 0;
for (const value of nums) {
  prefix += value;
  count += seen.get(prefix - k) ?? 0;
  seen.set(prefix, (seen.get(prefix) ?? 0) + 1);
}`,
      run: prefixRun,
    },
    right: {
      label: '総当たり',
      technique: 'すべての区間の和を足す',
      complexity: 'O(n²)〜O(n³) 時間 / O(1) メモリ',
      metric: '加算回数',
      code: `let count = 0;
for (let from = 0; from < nums.length; from++) {
  let sum = 0;
  for (let to = from; to < nums.length; to++) {
    sum += nums[to];
    if (sum === k) count++;
  }
}`,
      run: bruteSubarrayRun,
    },
    conclusion:
      '負の数を含むなら、窓ではなく累積和。区間の数を数える問題では、累積和を Map に貯める形がほぼ定石。',
  },
  {
    id: 'bfs-vs-dfs',
    title: 'BFS vs DFS（グリッドの最短経路）',
    problem: 'グリッドに S（始点）と E（終点）、#（壁）がある。上下左右に 1 マスずつ動けるとき、S から E までの最短手数を求める。',
    lessonIds: ['multi-source-bfs', 'iterative-dfs'],
    lessonTitles: { 'multi-source-bfs': '多始点 BFS', 'iterative-dfs': '明示スタックによる DFS' },
    when: {
      left: '辺の重みが同じで、最短手数や到達可否を求める',
      right: '経路の存在だけを知りたい、または全探索・連結成分の列挙をしたい',
    },
    misuse: 'DFS で最初に見つけた経路を「最短」と報告すること。DFS の経路は最短とは限らない。',
    counterexample: '反例: このグリッドでは DFS が遠回りの経路を先に見つけ、BFS より大きい手数を返す。',
    presets: [
      { label: '基本', input: 'S..|.#.|..E', note: 'BFS は 4 手。DFS は進み方によっては遠回りになる。' },
      { label: '壁が多い', input: 'S.#|.#.|..E', note: '到達できるかどうかの判定にも使える。' },
      { label: '到達不能', input: 'S#.|..#|..E', note: 'BFS・DFS とも「到達不能」を返す。' },
    ],
    left: {
      label: 'BFS',
      technique: '近い順に広げる',
      complexity: 'O(V + E) 時間 / O(V) メモリ',
      metric: '訪問マス数',
      code: `const queue = [start];
const dist = new Map([[start, 0]]);
while (queue.length) {
  const cell = queue.shift();
  for (const next of neighbours(cell)) {
    if (dist.has(next)) continue;
    dist.set(next, dist.get(cell) + 1);
    queue.push(next);
  }
}`,
      run: bfsRun,
    },
    right: {
      label: 'DFS',
      technique: '1 本の道を最後まで進む',
      complexity: 'O(V + E) 時間 / O(V) メモリ',
      metric: '訪問マス数',
      code: `const stack = [start];
while (stack.length) {
  const cell = stack.pop();
  if (visited.has(cell)) continue;
  visited.add(cell);
  for (const next of neighbours(cell)) stack.push(next);
}`,
      run: dfsRun,
    },
    conclusion:
      '最短手数が欲しいなら BFS。経路の存在・連結成分・全列挙なら DFS でよい。同じ「探索」でも目的が違う。',
  },
  {
    id: 'greedy-vs-dp',
    title: '貪欲法 vs 動的計画法（硬貨の枚数）',
    problem: '硬貨の種類と金額が与えられる。その金額をちょうど作るのに必要な最小の枚数を返す。',
    lessonIds: ['coin-change'],
    lessonTitles: { 'coin-change': '少ない枚数で金額を作る' },
    when: {
      left: '硬貨の体系が「大きい順に取るのが常に最適」になっている（例: 1, 5, 10, 25）',
      right: '硬貨の体系に穴がある、または最小性を保証したい',
    },
    misuse: '「大きい硬貨から取る」を証明なしに使うこと。硬貨の種類が変わると最適解を外す。',
    counterexample: '反例: 硬貨 1,3,4 で 6 円。貪欲は 4+1+1 の 3 枚、最適は 3+3 の 2 枚。',
    presets: [
      { label: '基本（貪欲が最適）', input: '1,5,10,25|30', note: '25+5 の 2 枚。この体系では貪欲が最適。' },
      { label: '反例（貪欲が外す）', input: '1,3,4|6', note: '貪欲は 3 枚、DP は 2 枚。' },
      { label: '作れない', input: '3,5|1', note: 'どちらも「作れない」。' },
    ],
    left: {
      label: '貪欲法',
      technique: '大きい硬貨から入るだけ使う',
      complexity: 'O(硬貨の種類) 時間 / O(1) メモリ',
      metric: '使った枚数',
      code: `let rest = amount;
for (const coin of [...coins].sort((a, b) => b - a)) {
  while (rest >= coin) rest -= coin;
}
return rest === 0;`,
      run: bruteCoinsRun,
    },
    right: {
      label: 'DP',
      technique: '金額ごとの最小枚数を表にする',
      complexity: 'O(金額 × 硬貨の種類) 時間 / O(金額) メモリ',
      metric: '遷移回数',
      code: `const dp = new Array(amount + 1).fill(Infinity);
dp[0] = 0;
for (let value = 1; value <= amount; value++) {
  for (const coin of coins) {
    if (coin <= value) dp[value] = Math.min(dp[value], dp[value - coin] + 1);
  }
}`,
      run: dpCoinsRun,
    },
    conclusion:
      '貪欲は速いが、正しさは硬貨の体系に依存する。最小性を保証したいなら DP。まず「貪欲で最適になる条件」を確認する。',
  },
  {
    id: 'heap-vs-sort',
    title: 'ヒープ vs ソート（k 番目に大きい値）',
    problem: '整数列 nums と整数 k が与えられる。k 番目に大きい値を返す。',
    lessonIds: ['kth-largest-element-in-a-stream', 'quickselect-kth'],
    lessonTitles: { 'kth-largest-element-in-a-stream': 'Kth Largest Element in a Stream', 'quickselect-kth': 'クイックセレクトで k 番目' },
    when: {
      left: '上位 k 件だけ欲しく、k が小さい。ストリームのように要素が増え続ける',
      right: '全要素を並べ替える必要がある、または 1 回だけの問い合わせで k が大きい',
    },
    misuse: 'k が n に近いのにヒープを使うと、ソートとほぼ同じ手間になる。k と n の関係を見る。',
    counterexample: 'k = n のとき、ヒープは全要素を保持するので、ソートに対する利点（メモリ O(k)）が消える。',
    presets: [
      { label: '基本', input: '3,2,1,5,6,4|2', note: '2 番目に大きい値は 5。' },
      { label: 'k = n', input: '4,1,3|3', note: '結局すべて保持するので、ソートと大差ない。' },
      { label: '重複あり', input: '3,3,3,1|2', note: '同じ値も順位に数える。' },
    ],
    left: {
      label: 'ヒープ',
      technique: 'サイズ k の最小ヒープを保つ',
      complexity: 'O(n log k) 時間 / O(k) メモリ',
      metric: '要素の操作回数',
      code: `const heap: number[] = [];
for (const value of nums) {
  if (heap.length < k) heap.push(value);
  else if (value > heap[0]) heap[0] = value;
  heap.sort((a, b) => a - b);
}
return heap[0];`,
      run: heapKthRun,
    },
    right: {
      label: 'ソート',
      technique: '全部並べ替えて後ろから選ぶ',
      complexity: 'O(n log n) 時間 / O(n) メモリ',
      metric: '比較回数',
      code: `const sorted = [...nums].sort((a, b) => a - b);
return sorted[sorted.length - k];`,
      run: sortKthRun,
    },
    conclusion:
      'k が小さく、要素が増え続けるならヒープ。1 回だけ・k が大きいならソート。どちらも O(n log n) だが、保持するメモリが違う。',
  },
];

export const COMPARISON_BY_ID = new Map(COMPARISONS.map((item) => [item.id, item]));
