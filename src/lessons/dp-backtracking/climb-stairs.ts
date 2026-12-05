import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev2 = 1; // dp[1]
  let prev1 = 2; // dp[2]
  for (let i = 3; i <= n; i++) {
    const current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }
  return prev1;
}

climbStairs(5);`;

const CODE_PYTHON = `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    prev2, prev1 = 1, 2  # dp[1], dp[2]
    for i in range(3, n + 1):
        current = prev1 + prev2
        prev2 = prev1
        prev1 = current
    return prev1


climb_stairs(5)`;

const CODE_GO = `func climbStairs(n int) int {
  if n <= 2 {
    return n
  }
  prev2, prev1 := 1, 2 // dp[1], dp[2]
  for i := 3; i <= n; i++ {
    current := prev1 + prev2
    prev2 = prev1
    prev1 = current
  }
  return prev1
}

// 使用例: climbStairs(5) は 8 を返す`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: '段数' });
  if (n < 1) throw new InputError('段数は 1 以上にしてください。');
  if (n > 15) throw new InputError('図で追えるように、段数は 15 以下にしてください。');
  return n;
}

export const climbStairs: Lesson = {
  id: 'climb-stairs',
  plate: 29,
  title: '階段の上り方',
  pattern: 'DP（1 次元）',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '1 段か 2 段で上るとき、n 段目までの上り方の場合の数を、直前 2 つの値から積み上げる。',
  tags: ['動的計画法', '漸化式', '1 次元 DP'],
  problem:
    '階段が n 段ある。1 回の移動で 1 段または 2 段だけ上れるとき、頂上まで上る移動の並びは何通りあるか。同じ段数の上り方でも、1 段ずつ上がる順序が違えば別の並びとして数える。',
  inputSpec: '段数 n（1〜15 の整数）',
  outputSpec: '上り方の場合の数',
  constraints: ['1 ≤ n ≤ 15', '移動は 1 段か 2 段のみ', '順序が違えば別の上り方として数える'],
  applicability: [
    '「最後の一手」で場合分けできる（最後が 1 段か 2 段か）',
    '同じ部分問題の答えを何度も使う',
    '状態が「何段目か」だけで決まる',
  ],
  counterexamples: [
    '1 回に 1・2・3 段と選べる場合は、直前 3 つの和になり、漸化式が変わる',
    '「隣り合う段を続けて上れない」などの制約が付くと、段数だけでは状態を表せない',
  ],
  insight:
    'n 段目への最後の一手は、n−1 段目から 1 段上がるか、n−2 段目から 2 段上がるかのどちらか。この 2 つは重ならないので、場合の数は dp[n−1] + dp[n−2] になる。',
  pitfalls: [
    'dp[0] を 1 とするか 0 とするかで、n = 1 の扱いが変わる。本図版は dp[1] = 1、dp[2] = 2 から始める',
    '場合の数は急速に増える。n が大きいときは剰余を取る問題が多い',
  ],
  complexity: { time: 'O(n)', space: 'O(1)（直前 2 つだけ保持）', note: '表を残す実装なら空間 O(n)。' },
  bruteForce: {
    name: 'すべての上り方を列挙',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各段で 1 段・2 段の 2 分岐をたどると、同じ部分木を何度も数え直すことになる。',
  },
  defaultInput: '5',
  presets: [
    { label: '1 段', input: '1' },
    { label: '5 段', input: '5' },
    { label: '10 段', input: '10' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    const dp: number[] = new Array(n + 1).fill(0);
    dp[1] = 1;
    if (n >= 2) dp[2] = 2;

    const frame = (index: number, filled: number) => ({
      arrays: [
        arr(dp, {
          label: 'dp（段数 → 上り方の場合の数）',
          pointers: [ptr(index, 'i')],
          marks: dp.slice(0, filled + 1).map((_, i) => ({ index: i, tone: 'done' as const })),
          indexBase: 0 as const,
        }),
      ],
      caption: index > 0 ? `dp[${index}] を確定させたところ` : '初期状態',
    });

    const builder = new TraceBuilder();
    builder.push(
      2,
      'n が 2 以下なら、上り方はその段数と同じ',
      frame(1, n >= 1 ? 1 : 0),
      { vars: vars(['n', n]) },
    );

    if (n >= 2) {
      builder.push(3, 'dp[1] = 1（1 段だけ上がる）', frame(1, 1), { vars: vars(['dp[1]', 1, 'done']) });
      builder.push(4, 'dp[2] = 2（1+1 か 2）', frame(2, 2), {
        vars: vars(['dp[2]', 2, 'done']),
      });
    }

    let prev2 = 1;
    let prev1 = n >= 2 ? 2 : 1;

    for (let i = 3; i <= n; i++) {
      builder.push(5, `${i} 段目を考える`, frame(i - 1, i - 1), {
        vars: vars(['i', i], ['dp[i-1]', prev1], ['dp[i-2]', prev2]),
        detail: `直前の 2 つの値 ${prev1} と ${prev2} を使う。`,
      });
      const current = prev1 + prev2;
      dp[i] = current;
      builder.push(6, `dp[${i}] = ${prev1} + ${prev2} = ${current}`, frame(i, i), {
        vars: vars(['current', current, 'active']),
        detail: '最後の一手が 1 段か 2 段かで場合分けした和。',
      });
      builder.push(7, `dp[${i - 2}] はもう使わないので、prev2 を prev1 に置き換える`, frame(i, i), {
        vars: vars(['prev2', prev1], ['prev1', current]),
      });
      prev2 = prev1;
      prev1 = current;
      builder.push(8, 'prev1 を今の値に更新し、次の段へ', frame(i, i), {
        vars: vars(['prev1', current, 'done']),
      });
    }

    builder.push(10, '最後に残った prev1 が答え', frame(n, n), {
      vars: vars(['答え', prev1, 'done']),
    });

    return builder.done(String(prev1));
  },
  cases: [
    { label: '1 段', input: '1', expect: '1' },
    { label: '2 段', input: '2', expect: '2' },
    { label: '3 段', input: '3', expect: '3' },
    { label: '5 段', input: '5', expect: '8' },
    { label: '10 段', input: '10', expect: '89' },
  ],
  related: ['knapsack'],
};
