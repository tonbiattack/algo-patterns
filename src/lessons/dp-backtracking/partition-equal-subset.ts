import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function canPartition(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp: boolean[] = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      if (dp[s - num]) dp[s] = true;
    }
  }
  return dp[target];
}`;

const CODE_PYTHON = `def can_partition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 != 0:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for num in nums:
        for s in range(target, num - 1, -1):
            if dp[s - num]:
                dp[s] = True
    return dp[target]`;

const CODE_GO = `func canPartition(nums []int) bool {
  total := 0
  for _, v := range nums {
    total += v
  }
  if total%2 != 0 {
    return false
  }
  target := total / 2
  dp := make([]bool, target+1)
  dp[0] = true
  for _, num := range nums {
    for s := target; s >= num; s-- {
      if dp[s-num] {
        dp[s] = true
      }
    }
  }
  return dp[target]
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: 'nums', min: 1, max: 8 });
  for (const n of nums) {
    if (!Number.isInteger(n)) throw new InputError('nums は整数で入力してください。');
    if (n <= 0) throw new InputError('nums の各値は 1 以上にしてください。');
    if (n > 20) throw new InputError('図で追えるように、各値は 20 以下にしてください。');
  }
  const total = nums.reduce((a, b) => a + b, 0);
  if (total > 40) throw new InputError('図で追えるように、合計は 40 以下にしてください。');
  return nums;
}

export const partitionEqualSubset: Lesson = {
  id: 'partition-equal-subset',
  plate: 97,
  title: '部分集合の等分割',
  pattern: '0-1 ナップサック DP（到達可能性）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '合計が奇数なら不可能。偶数なら半分の和を作れるかを、0-1 DP で後ろから更新して判定する。',
  tags: ['動的計画法', '0-1ナップサック', '部分集合', '到達可能性'],
  problem:
    '正の整数の配列 nums が与えられる。すべての要素を 2 つの部分集合に分けて、それぞれの合計を等しくできるかどうかを判定せよ。',
  inputSpec: '数列（カンマ区切り）（例: 1, 5, 11, 5）',
  outputSpec: '等分割できるなら true、できなければ false',
  constraints: ['1 ≤ nums.length ≤ 8（図示のため）', '1 ≤ nums[i] ≤ 20', '合計 ≤ 40', '各要素は 1 回だけ使える'],
  applicability: [
    '「ちょうど半分の和を作れるか」という部分和判定に落ちる',
    '各要素を使う/使わないの 0-1 選択になる',
    '同じ和の到達可否を再利用できる',
  ],
  counterexamples: [
    '合計が奇数なら即座に不可能（2 等分できない）',
    '要素を何度も使えるなら 0-1 ではなく無制限ナップサックになる',
    '分割の個数や具体的な分け方が必要なら別の保持が要る',
  ],
  insight:
    '目標は total/2。dp[s] を「和 s が作れるか」とすると、数 num を見るとき dp[s-num] が真なら dp[s] も真。1 回しか使えないので s は大きい方から更新する。',
  pitfalls: [
    's を小さい方から回すと同じ num を何度も使ってしまう',
    'dp[0]=true を忘れると何も選ばない状態が表現できない',
    'total が奇数の早期リターンを忘れない',
  ],
  complexity: { time: 'O(n * S)', space: 'O(S)', note: 'n は要素数、S は total/2。' },
  bruteForce: {
    name: '全部分集合を列挙',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各要素を入れる/入れないで全探索すると指数通りになる。',
  },
  defaultInput: '1, 5, 11, 5',
  presets: [
    { label: '基本（可能）', input: '1, 5, 11, 5' },
    { label: '不可能', input: '1, 2, 3, 5' },
    { label: '境界（1 要素）', input: '2, 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const builder = new TraceBuilder();
    const total = nums.reduce((a, b) => a + b, 0);
    const frame = (dp: boolean[], caption: string, activeS: number) => ({
      arrays: [
        arr(nums, { label: 'nums', size: 'sm' as const }),
        arr(dp.map((v) => (v ? 'T' : 'F')), {
          label: 'dp（和 s が作れるか）',
          pointers: activeS >= 0 ? [ptr(activeS, 's')] : [],
          marks: dp.map((v, i) => ({ index: i, tone: v ? 'done' : 'muted' as const })),
          indexBase: 0 as const,
        }),
      ],
      caption,
    });

    builder.push(1, `合計は ${total}`, frame([true], '合計', -1), {
      vars: vars(['total', total]),
    });

    if (total % 2 !== 0) {
      builder.push(2, '合計が奇数なので等分割は不可能', frame([true], '奇数', -1), {
        vars: vars(['答え', 'false', 'warn']),
      });
      return builder.done('false');
    }

    const target = total / 2;
    const dp: boolean[] = new Array(target + 1).fill(false);
    builder.push(4, `target = ${target}。dp を用意する`, frame(dp, '初期化', -1), {
      vars: vars(['target', target]),
    });
    dp[0] = true;
    builder.push(5, '和 0 は何も選ばなければ作れるので dp[0] = true', frame(dp, '基底', 0), {
      vars: vars(['dp[0]', 'true', 'done']),
    });

    for (const num of nums) {
      builder.push(6, `数 ${num} を使うか考える（後ろから更新）`, frame(dp, `num=${num}`, -1), {
        vars: vars(['num', num]),
      });
      for (let s = target; s >= num; s--) {
        const before = dp[s];
        if (dp[s - num]) {
          dp[s] = true;
          builder.push(8, `dp[${s - num}] が真なので dp[${s}] = true（${s - num}+${num}）`, frame(dp, `s=${s}`, s), {
            vars: vars(['s', s], ['s-num', s - num], ['dp[s]', 'true', 'done']),
          });
        } else {
          builder.push(8, `dp[${s - num}] は偽なので dp[${s}] は ${before ? 'そのまま真' : '偽のまま'}`, frame(dp, `s=${s}`, s), {
            vars: vars(['s', s], ['s-num', s - num]),
          });
        }
      }
    }

    const ans = dp[target];
    builder.push(12, `答えは dp[${target}] = ${ans}`, frame(dp, '完了', target), {
      vars: vars(['答え', String(ans), ans ? 'done' : 'warn']),
    });
    return builder.done(String(ans));
  },
  cases: [
    { label: '基本（可能）', input: '1, 5, 11, 5', expect: 'true' },
    { label: '不可能', input: '1, 2, 3, 5', expect: 'false' },
    { label: '境界（2要素）', input: '2, 2', expect: 'true' },
    { label: '奇数合計', input: '1, 2, 3', expect: 'true' },
  ],
  related: ['coin-change', 'knapsack'],
};
