import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function findTargetSumWays(nums: number[], target: number): number {
  // dp[和 + offset] = その和を作る符号の付け方の数
  const total = nums.reduce((a, b) => a + b, 0);
  if (Math.abs(target) > total) return 0;
  const offset = total;
  const size = 2 * total + 1;
  let dp = new Array(size).fill(0);
  dp[offset] = 1; // まだ何も選ばない式は和 0 が 1 通り
  for (const n of nums) {
    const next = new Array(size).fill(0);
    for (let s = 0; s < size; s++) {
      if (dp[s] === 0) continue;
      // 各和から +n と -n の 2 通りへ配る
      if (s + n < size) next[s + n] += dp[s];
      if (s - n >= 0) next[s - n] += dp[s];
    }
    dp = next;
  }
  return dp[offset + target];
}`;

function run(raw: string): Trace {
  const lines = raw.trim().split(/\r?\n/);
  const nums = parseNumberList(lines[0] ?? '', { min: 0, max: 10, name: '数値' });
  const target = parseInteger(lines[1] ?? '0', { min: -50, max: 50, name: '目標値' });
  const total = nums.reduce((a, b) => a + b, 0);
  const offset = total;
  const size = 2 * total + 1;
  let dp = new Array(size).fill(0);
  dp[offset] = 1;
  const t = new TraceBuilder();

  const frame = (current: number | null = null) => ({
    arrays: [arr(nums, { label: 'nums', marks: nums.map((_, i) => ({ index: i, tone: i === current ? ('active' as const) : ('muted' as const) })) })],
    table: table([dp.map((v) => v.toString())], {
      label: 'dp（和 → 式の数。和 0 は中央）',
      rowLabels: ['式の数'],
      marks: dp.map((v, i) => ({ row: 0, col: i, tone: v > 0 ? ('active' as const) : ('muted' as const) })),
    }),
  });

  t.push(3, `nums の合計は ${total}。和の範囲は -${total}〜${total} なので、配列を ${size} 個用意して中央を和 0 にする。`, frame(), {
    vars: vars(['total', total], ['offset', offset]),
  });
  t.push(4, `目標 ${target} の絶対値が合計 ${total} を超えるなら、どんな符号でも作れない。`, frame(), {
    vars: vars(['|target|', Math.abs(target)], ['total', total]),
  });
  if (Math.abs(target) > total) return t.done('0');
  t.push(8, `何も選ばない式（和 0）は 1 通り。dp[${offset}] = 1。`, frame(), {
    vars: vars(['dp[offset]', 1]),
  });

  for (let idx = 0; idx < nums.length; idx++) {
    const n = nums[idx];
    const next = new Array(size).fill(0);
    t.push(10, `${idx} 番目の ${n} を +${n} か -${n} のどちらかに付ける。`, frame(idx), {
      vars: vars(['n', n]),
    });
    for (let s = 0; s < size; s++) {
      if (dp[s] === 0) continue;
      if (s + n < size) next[s + n] += dp[s];
      if (s - n >= 0) next[s - n] += dp[s];
    }
    t.push(16, `${n} の符号を決め終えた。和ごとの場合の数を next に移した。`, {
      arrays: [arr(nums, { label: 'nums', marks: nums.map((_, i) => ({ index: i, tone: i <= idx ? ('done' as const) : ('muted' as const) })) })],
      table: table([next.map((v) => v.toString())], {
        label: 'dp（和 → 式の数。和 0 は中央）',
        rowLabels: ['式の数'],
        marks: next.map((v, i) => ({ row: 0, col: i, tone: v > 0 ? ('active' as const) : ('muted' as const) })),
      }),
    }, { vars: vars(['n', n]) });
    dp = next;
  }

  t.push(20, `すべての符号を決め終えた。和 ${target} を作る式は ${dp[offset + target]} 通り。`, frame(), {
    vars: vars(['dp[offset+target]', dp[offset + target]]),
  });
  return t.done(String(dp[offset + target]));
}

export const targetSum: Lesson = {
  id: 'target-sum',
  plate: 196,
  title: 'Target Sum',
  pattern: '0/1 部分和 DP（符号の付け方）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各数に + か - を付けて目標値を作る方法の数を、和ごとの場合の数を持つ DP で数える。',
  tags: ['動的計画法', '部分和', '符号', '数え上げ'],
  problem:
    '整数の配列 nums と目標値 target が与えられる。各要素の前に + か - を付けて式を作るとき、式の値が target になる付け方の数を求めよ。\n\n入力は 1 行目に nums（カンマ区切り）、2 行目に target。出力は付け方の数。',
  inputSpec: '1 行目: nums をカンマ区切り。2 行目: target。例:\n1,1,1,1,1\n3',
  outputSpec: 'target を作る符号の付け方の数を返す。例: 5',
  constraints: ['要素数は 1〜12', '各要素は 0〜10', 'target は -50〜50'],
  applicability: [
    '各要素を「選ぶ / 選ばない」「+ / -」の 2 択で組み合わせたい。',
    '和の取りうる範囲が小さいので、和を状態にした DP が使える。',
    '数え上げなので、最大値ではなく場合の数を足し合わせる。',
  ],
  counterexamples: [
    '要素の値が大きく和の範囲が広い場合は、和をキーにした Map や 2 次元 DP を使う。',
    '同じ値を何個でも使える（重複可）なら、部分和 DP の更新順が逆になる。',
  ],
  insight:
    '「+n と -n の 2 通りへ配る」を要素ごとに繰り返す。和の範囲は -total〜total なので、配列の index を total だけずらして和 0 を中央に置く。dp[s] は和 s を作る式の数。各要素について next[s+n] += dp[s] と next[s-n] += dp[s] を行い、最後に dp[offset+target] を返す。',
  pitfalls: [
    '和が負になる index をそのまま使って範囲外になる（offset でずらす）。',
    '同じ要素を 2 回使ってしまう（要素ごとに next を作り、dp を置き換える）。',
    '最大値問題と混同して Math.max で更新してしまう（数え上げなので加算）。',
  ],
  complexity: { time: 'O(n × total)', space: 'O(total)', note: 'n は要素数、total は nums の合計。和の範囲 2×total+1 を各要素で走査する。' },
  bruteForce: {
    name: 'すべての符号の組み合わせ',
    time: 'O(2ⁿ × n)',
    space: 'O(n)',
    description: '各要素に + / - を割り当てる 2ⁿ 通りの式をすべて作り、target と一致する数を数える。n が小さいときだけ現実的。',
  },
  defaultInput: '1,1,1,1,1\n3',
  presets: [
    { label: '基本', input: '1,1,1,1,1\n3' },
    { label: '1 要素・一致', input: '1\n1' },
    { label: '1 要素・不一致', input: '1\n2' },
    { label: '0 が並ぶ', input: '0,0,0,0,0\n0' },
  ],
  code: { ts: CODE_TS, python: `def find_target_sum_ways(nums, target):
    total = sum(nums)
    if abs(target) > total:
        return 0
    offset = total
    dp = [0] * (2 * total + 1)
    dp[offset] = 1
    for n in nums:
        next_dp = [0] * (2 * total + 1)
        for s in range(2 * total + 1):
            if dp[s] == 0:
                continue
            if s + n < len(next_dp):
                next_dp[s + n] += dp[s]
            if s - n >= 0:
                next_dp[s - n] += dp[s]
        dp = next_dp
    return dp[offset + target]`, go: `func findTargetSumWays(nums []int, target int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    if abs(target) > total {
        return 0
    }
    offset := total
    size := 2*total + 1
    dp := make([]int, size)
    dp[offset] = 1
    for _, n := range nums {
        next := make([]int, size)
        for s := 0; s < size; s++ {
            if dp[s] == 0 {
                continue
            }
            if s+n < size {
                next[s+n] += dp[s]
            }
            if s-n >= 0 {
                next[s-n] += dp[s]
            }
        }
        dp = next
    }
    return dp[offset+target]
}

func abs(x int) int {
    if x < 0 {
        return -x
    }
    return x
}` },
  run,
  cases: [
    { label: '基本', input: '1,1,1,1,1\n3', expect: '5' },
    { label: '1 要素・一致', input: '1\n1', expect: '1' },
    { label: '1 要素・不一致', input: '1\n2', expect: '0' },
    { label: '0 が並ぶ（2⁵ 通り）', input: '0,0,0,0,0\n0', expect: '32' },
  ],
  related: ['partition-equal-subset', 'coin-change', 'combination-sum'],
};
