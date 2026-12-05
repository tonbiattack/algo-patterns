import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function lis(nums: number[]): number {
  const n = nums.length;
  const dp = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) {
        dp[i] = Math.max(dp[i], dp[j] + 1);
      }
    }
  }
  return Math.max(...dp);
}

lis([10, 9, 2, 5, 3, 7, 101, 18]);`;

const CODE_PYTHON = `def lis(nums):
    n = len(nums)
    dp = [1] * n
    for i in range(1, n):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)


lis([10, 9, 2, 5, 3, 7, 101, 18])`;

const CODE_GO = `func lis(nums []int) int {
  n := len(nums)
  dp := make([]int, n)
  for i := range dp {
    dp[i] = 1
  }
  for i := 1; i < n; i++ {
    for j := 0; j < i; j++ {
      if nums[j] < nums[i] && dp[j]+1 > dp[i] {
        dp[i] = dp[j] + 1
      }
    }
  }
  best := 0
  for _, v := range dp {
    if v > best {
      best = v
    }
  }
  return best
}

// 使用例: lis([]int{10, 9, 2, 5, 3, 7, 101, 18}) は 4 を返す`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 10, name: '数列' });
  if (nums.some((v) => v < -999 || v > 999)) {
    throw new InputError('各値は −999〜999 にしてください。');
  }
  return nums;
}

export const lis: Lesson = {
  id: 'lis',
  plate: 32,
  title: '最長増加部分列',
  pattern: 'DP（部分列）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各位置で終わる増加部分列の長さを、それより前の位置の値と比べて伸ばしていく。',
  tags: ['動的計画法', 'LIS', '部分列'],
  problem:
    '整数の数列が与えられる。要素を順序を保ったまま選び、値が狭義単調増加になるようにしたとき、選べる要素数の最大値を求めよ。要素は連続していなくてよい。',
  inputSpec: '数列（1〜10 個、各値 −999〜999）',
  outputSpec: '最長増加部分列の長さ',
  constraints: ['1 ≤ 要素数 ≤ 10', '狭義単調増加（同じ値は不可）', '選ぶ位置は前から順に進む'],
  applicability: [
    '各位置で終わる最良の長さを定義できる',
    '前の位置の答えから今の位置の答えが決まる',
    '後ろから見れば「その位置から始まる」形でも同じ',
  ],
  counterexamples: [
    '「連続した増加区間」を求めるなら、途切れた時点で 1 に戻す別の問題になる',
    '等しい値を許す（広義単調増加）なら比較を <= にする',
  ],
  insight:
    'dp[i] を「i 番目で終わる最長増加部分列の長さ」とすると、dp[i] は nums[i] より小さい nums[j]（j < i）の dp[j] に 1 を足した最大値。i を増やしながら、それまでの答えを使い回せる。',
  pitfalls: [
    'dp[i] は「i までで最長」ではなく「i で終わる最長」。最大値は最後に dp 全体から取る',
    '狭義と広義の比較を混同する',
    'O(n log n) の貪欲＋二分探索は別解法。本図版の O(n²) は考え方の土台',
  ],
  complexity: { time: 'O(n²)', space: 'O(n)', note: '二分探索を使うと O(n log n) になる。' },
  bruteForce: {
    name: 'すべての部分列を試す',
    time: 'O(2^n · n)',
    space: 'O(n)',
    description: '各部分列を取り出して増加しているか調べる。n が小さいうちだけ現実的。',
  },
  defaultInput: '10, 9, 2, 5, 3, 7, 101, 18',
  presets: [
    { label: '基本', input: '10, 9, 2, 5, 3, 7, 101, 18' },
    { label: '増加', input: '1, 2, 3, 4' },
    { label: '減少', input: '4, 3, 2, 1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const n = nums.length;
    const dp: number[] = new Array(n).fill(1);
    const builder = new TraceBuilder();

    const frame = (i: number, j: number) => ({
      arrays: [
        arr(nums, {
          label: 'nums',
          pointers: j >= 0 ? [ptr(j, 'j'), ptr(i, 'i')] : [ptr(i, 'i')],
          marks: dp.map((_, index) => ({
            index,
            tone: index === i ? ('active' as const) : index < i ? ('done' as const) : ('muted' as const),
          })),
        }),
        arr(dp, {
          label: 'dp（その位置で終わる最長の長さ）',
          pointers: j >= 0 ? [ptr(j, 'j'), ptr(i, 'i')] : [ptr(i, 'i')],
          marks: dp.map((_, index) => ({
            index,
            tone: index === i ? ('active' as const) : index < i ? ('done' as const) : ('muted' as const),
          })),
        }),
      ],
      caption: `nums[${i}] = ${nums[i]} を伸ばせるか調べている`,
    });

    builder.push(2, `数列の長さは ${n}`, frame(0, -1), { vars: vars(['n', n]) });
    builder.push(3, 'dp をすべて 1 で初期化（自分 1 個だけの部分列）', frame(0, -1), {
      vars: vars(['dp[0]', 1]),
    });

    for (let i = 1; i < n; i++) {
      builder.push(4, `${i} 番目 nums[${i}] = ${nums[i]} を終点にする`, frame(i, -1), {
        vars: vars(['i', i], ['nums[i]', nums[i], 'active']),
      });
      for (let j = 0; j < i; j++) {
        builder.push(5, `手前の ${j} 番目 nums[${j}] = ${nums[j]} と比べる`, frame(i, j), {
          vars: vars(['j', j], ['nums[j]', nums[j]]),
        });
        if (nums[j] < nums[i]) {
          const before = dp[i];
          dp[i] = Math.max(dp[i], dp[j] + 1);
          builder.push(7, `nums[${j}] < nums[${i}] なので dp[${i}] = max(${before}, dp[${j}] + 1) = ${dp[i]}`, frame(i, j), {
            vars: vars(['dp[j]', dp[j]], ['dp[i]', dp[i], dp[i] > before ? 'done' : 'muted']),
            detail: dp[i] > before ? 'より長い部分列が作れたので更新する。' : 'この経路では伸びないので、そのまま。',
          });
        } else {
          builder.push(6, `nums[${j}] ≥ nums[${i}] なので、この j からは伸ばせない`, frame(i, j), {
            vars: vars(['判定', '伸ばせない', 'warn']),
          });
        }
      }
    }

    const answer = Math.max(...dp);
    builder.push(11, 'dp の最大値が答え', frame(n - 1, -1), {
      vars: vars(['答え', answer, 'done']),
    });
    return builder.done(String(answer));
  },
  cases: [
    { label: '1 個', input: '5', expect: '1' },
    { label: '減少', input: '4, 3, 2, 1', expect: '1' },
    { label: '増加', input: '1, 2, 3, 4', expect: '4' },
    { label: '基本', input: '10, 9, 2, 5, 3, 7, 101, 18', expect: '4' },
  ],
  related: ['lcs', 'binary-search-answer'],
};
