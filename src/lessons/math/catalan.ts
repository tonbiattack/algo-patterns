import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function catalan(n: number): number {
  const dp: number[] = new Array(n + 1).fill(0);
  dp[0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      dp[i] += dp[j] * dp[i - 1 - j];
    }
  }
  return dp[n];
}`;

const CODE_PYTHON = `def catalan(n: int) -> int:
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        for j in range(i):
            dp[i] += dp[j] * dp[i - 1 - j]
    return dp[n]`;

const CODE_GO = `func catalan(n int) int {
  dp := make([]int, n+1)
  dp[0] = 1
  for i := 1; i <= n; i++ {
    for j := 0; j < i; j++ {
      dp[i] += dp[j] * dp[i-1-j]
    }
  }
  return dp[n]
}`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 0) throw new InputError('n は 0 以上にしてください。');
  if (n > 12) throw new InputError('図で追えるように、n は 12 以下にしてください。');
  return n;
}

export const catalan: Lesson = {
  id: 'catalan',
  plate: 93,
  title: 'カタラン数',
  pattern: 'DP — 分割して掛け合わせる',
  category: 'math',
  difficulty: 'intermediate',
  summary: '「左部分」と「右部分」に分ける分割をすべて足し合わせて、n 番目のカタラン数を求める。',
  tags: ['数学', 'カタラン数', '動的計画法', '組合せ'],
  problem:
    '整数 n が与えられる。n 番目のカタラン数 C(n) を求めよ。C(n) は、n 組の括弧の正しい並べ方の数や、n+1 個の葉を持つ二分木の形の数などに現れる。',
  inputSpec: 'n（0〜12 の整数）',
  outputSpec: 'n 番目のカタラン数 C(n)',
  constraints: ['0 ≤ n ≤ 12', 'C(0) = 1 と定義する', '答えは 32bit 整数に収まる範囲（n<=12 なら安全）'],
  applicability: [
    '構造を「根（または最初の区切り）」で左右に分割できる',
    '左右の部分が互いに独立で、同じ種類の小問題になる',
    '分割位置をすべて試して和を取る形になる',
  ],
  counterexamples: [
    '左右の部分が独立でない制約（例: 共有資源）があると積の分解が成り立たない',
    '分割の境界が一意に決まらない問題では、この単純な和の形にならない',
    'n が大きいと C(n) は急速に増える。mod を取る・大整数が必要になる場合がある',
  ],
  insight:
    '最初の括弧の組で列を (A)B と分けると、A と B はそれぞれ正しい括弧列。A に j 組、B に i-1-j 組あるとすると dp[i] = Σ dp[j] * dp[i-1-j]。これがカタラン数の畳み込み。',
  pitfalls: [
    'C(0)=1 を忘れるとすべて 0 になる（空の構造が 1 通り）',
    '添字は i-1-j。j と合わせて合計 i-1 になる点を取り違えやすい',
    '値は急増する（C(12)=208012）。n を大きくしすぎない',
  ],
  complexity: { time: 'O(n^2)', space: 'O(n)', note: '二重ループで各分割を 1 回ずつ見る。' },
  bruteForce: {
    name: '正しい括弧列をすべて列挙して数える',
    time: 'O(C(n) * n)',
    space: 'O(n)',
    description: '列挙自体がカタラン数ぶん必要。数だけ欲しいなら DP が速い。',
  },
  defaultInput: '5',
  presets: [
    { label: '基本', input: '5' },
    { label: '0', input: '0' },
    { label: '8', input: '8' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    const dp: number[] = new Array(n + 1).fill(0);
    dp[0] = 1;
    const builder = new TraceBuilder();

    const frame = (i: number, caption: string) => ({
      arrays: [
        arr(dp, {
          label: 'dp（C(0)〜C(n)）',
          pointers: i >= 0 ? [ptr(i, 'i')] : [],
          marks: dp
            .map((_, k) => ({ index: k, tone: (k < i ? 'done' : k === i ? 'active' : 'muted') as 'done' | 'active' | 'muted' }))
            .filter((m) => (i >= 0 ? m.index <= i : m.index === 0)),
          indexBase: 0 as const,
        }),
      ],
      caption,
    });

    builder.push(2, 'dp を 0 で初期化する', frame(-1, '初期化'), {
      vars: vars(['n', n]),
    });
    builder.push(3, 'C(0) = 1（空の構造は 1 通り）', frame(0, '基底'), {
      vars: vars(['dp[0]', 1, 'done']),
    });

    for (let i = 1; i <= n; i++) {
      builder.push(4, `C(${i}) を分割の和で求める`, frame(i, `i=${i}`), {
        vars: vars(['i', i]),
      });
      for (let j = 0; j < i; j++) {
        const before = dp[i];
        dp[i] += dp[j] * dp[i - 1 - j];
        builder.push(6, `dp[${i}] += dp[${j}] * dp[${i - 1 - j}] (${before} + ${dp[j]}*${dp[i - 1 - j]} = ${dp[i]})`, frame(i, `分割 j=${j}`), {
          vars: vars(['j', j], ['dp[j]', dp[j], 'compare'], ['dp[i-1-j]', dp[i - 1 - j], 'compare'], ['dp[i]', dp[i], 'active']),
          detail: `左に ${j} 個、右に ${i - 1 - j} 個を割り当てる。`,
        });
      }
      builder.push(4, `C(${i}) = ${dp[i]} が確定`, frame(i, `C(${i}) 確定`), {
        vars: vars(['dp[i]', dp[i], 'done']),
      });
    }

    builder.push(9, `答えは C(${n}) = ${dp[n]}`, frame(n, '完了'), {
      vars: vars(['答え', dp[n], 'done']),
    });
    return builder.done(String(dp[n]));
  },
  cases: [
    { label: '0', input: '0', expect: '1' },
    { label: '1', input: '1', expect: '1' },
    { label: '5', input: '5', expect: '42' },
    { label: '8', input: '8', expect: '1430' },
  ],
  related: ['ncr-mod', 'unique-paths'],
};


