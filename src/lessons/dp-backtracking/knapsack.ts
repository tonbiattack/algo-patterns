import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function knapsack(weights: number[], values: number[], capacity: number): number {
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i];
    const v = values[i];
    for (let c = capacity; c >= w; c--) {
      dp[c] = Math.max(dp[c], dp[c - w] + v);
    }
  }
  return dp[capacity];
}

knapsack([2, 3, 4], [3, 4, 5], 6);`;

const CODE_PYTHON = `def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[capacity]


knapsack([2, 3, 4], [3, 4, 5], 6)`;

const CODE_GO = `func knapsack(weights, values []int, capacity int) int {
  dp := make([]int, capacity+1)
  for i, w := range weights {
    v := values[i]
    for c := capacity; c >= w; c-- {
      if dp[c-w]+v > dp[c] {
        dp[c] = dp[c-w] + v
      }
    }
  }
  return dp[capacity]
}

// 使用例: knapsack([]int{2, 3, 4}, []int{3, 4, 5}, 6) は 8 を返す`;

interface KnapsackInput {
  weights: number[];
  values: number[];
  capacity: number;
}

function parse(raw: string): KnapsackInput {
  const parts = raw.split('|');
  if (parts.length !== 3) {
    throw new InputError('入力は「重さ | 価値 | 容量」の形式です（例: 2, 3, 4 | 3, 4, 5 | 6）。');
  }
  const weights = parseNumberList(parts[0], { min: 1, max: 6, name: '重さ' });
  const values = parseNumberList(parts[1], { min: 1, max: 6, name: '価値' });
  const capacity = parseNumberList(parts[2], { name: '容量' })[0];
  if (weights.length !== values.length) {
    throw new InputError(`重さは ${weights.length} 個、価値は ${values.length} 個です。同じ個数にしてください。`);
  }
  if (weights.some((w) => w <= 0)) throw new InputError('重さは 1 以上にしてください。');
  if (values.some((v) => v < 0)) throw new InputError('価値は 0 以上にしてください。');
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
    throw new InputError('容量は 1〜20 の整数にしてください。');
  }
  return { weights, values, capacity };
}

export const knapsack: Lesson = {
  id: 'knapsack',
  plate: 30,
  title: '0-1 ナップサック',
  pattern: 'DP（容量）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各品物を高々 1 回だけ選ぶとき、容量を超えずに得られる価値の最大値を、容量ごとの表で求める。',
  tags: ['動的計画法', 'ナップサック', '1 次元 DP'],
  problem:
    '重さ w_i・価値 v_i の品物が n 個と、容量 W のナップサックがある。品物はそれぞれ 1 個までしか入れられない。重さの合計が W を超えないように選んだとき、価値の合計の最大値を求めよ。',
  inputSpec: '重さの列 | 価値の列 | 容量（例: 2, 3, 4 | 3, 4, 5 | 6）',
  outputSpec: '価値の合計の最大値',
  constraints: ['品物は 1〜6 個', '各品物は 0 回か 1 回だけ選べる', '容量は 1〜20'],
  applicability: [
    '各品物の選択が「入れる／入れない」の 2 択',
    '容量という 1 つの数値で状態を要約できる',
    '価値と重さが加法で合成できる',
  ],
  counterexamples: [
    '同じ品物を何個でも使える場合は、容量のループを昇順にする（個数無制限ナップサック）',
    '「ちょうど W にしたい」場合は、到達不能を −∞ などで表し、初期値を変える必要がある',
  ],
  insight:
    'dp[c] を「容量 c で得られる最大価値」とすると、品物 (w, v) を入れるかどうかは dp[c] と dp[c−w] + v の比較で決まる。容量を大きい方から更新すると、同じ品物を 2 回使う更新が起こらない。',
  pitfalls: [
    '容量を昇順に回すと、同じ品物を何度も使えてしまう（個数無制限の答えになる）',
    'dp[c−w] が「その品物を入れる前」の値であることが本質。降順更新はこれを保証する',
  ],
  complexity: { time: 'O(nW)', space: 'O(W)', note: '2 次元表にすると O(nW) の空間。' },
  bruteForce: {
    name: 'すべての部分集合を試す',
    time: 'O(2^n · n)',
    space: 'O(n)',
    description: '各品物を入れる／入れないで全通り試す。n が小さいうちは動くが、品物が増えると爆発する。',
  },
  defaultInput: '2, 3, 4 | 3, 4, 5 | 6',
  presets: [
    { label: '基本', input: '2, 3, 4 | 3, 4, 5 | 6' },
    { label: '1 品物', input: '2 | 3 | 4' },
    { label: '入らない', input: '5 | 9 | 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { weights, values, capacity } = parse(raw);
    const dp: number[] = new Array(capacity + 1).fill(0);
    const builder = new TraceBuilder();

    const frame = (noteIndex: number, itemIndex: number, c: number, filled: number) => ({
      arrays: [
        arr(dp, {
          label: 'dp（容量 → 最大価値）',
          pointers: c >= 0 ? [ptr(c, 'c')] : [],
          marks: dp.slice(0, filled + 1).map((_, i) => ({ index: i, tone: 'done' as const })),
        }),
      ],
      caption:
        itemIndex >= 0
          ? `品物 ${itemIndex + 1}: 重さ ${weights[itemIndex]}、価値 ${values[itemIndex]}`
          : filled > 0
            ? 'すべての品物を検討した後'
            : '初期状態',
      ...(noteIndex >= 0 ? {} : {}),
    });

    builder.push(2, 'dp を 0 で初期化する（何も入れない状態）', frame(-1, -1, -1, 0), {
      vars: vars(['容量', capacity]),
    });

    for (let i = 0; i < weights.length; i++) {
      const w = weights[i];
      const v = values[i];
      builder.push(3, `${i + 1} 個目の品物を検討する`, frame(-1, i, -1, capacity), {
        vars: vars(['i', i], ['w', w], ['v', v]),
      });
      builder.push(4, `重さ ${w}、価値 ${v} の品物`, frame(-1, i, -1, capacity), {
        vars: vars(['w', w, 'active'], ['v', v, 'active']),
      });

      for (let c = capacity; c >= w; c--) {
        const take = dp[c - w] + v;
        const keep = dp[c];
        const best = Math.max(keep, take);
        builder.push(6, `容量 ${c} を考える`, frame(-1, i, c, capacity), {
          vars: vars(['c', c, 'active'], ['dp[c]', keep], ['dp[c-w]+v', take]),
          detail: '同じ品物を二重に使わないよう、容量は大きい方から小さい方へ動かす。',
        });
        dp[c] = best;
        builder.push(7, `dp[${c}] = max(${keep}, ${take}) = ${best}`, frame(-1, i, c, capacity), {
          vars: vars(['dp[c]', best, best > keep ? 'done' : 'muted']),
          detail: best > keep ? '入れた方が価値が高いので更新する。' : '入れない方が良いので、そのままにする。',
        });
      }
    }

    builder.push(10, 'dp[容量] が答え', frame(-1, -1, capacity, capacity), {
      vars: vars(['答え', dp[capacity], 'done']),
    });
    return builder.done(String(dp[capacity]));
  },
  cases: [
    { label: '容量に満たない', input: '5 | 9 | 3', expect: '0' },
    { label: '1 品物だけ', input: '2 | 3 | 4', expect: '3' },
    { label: '基本', input: '2, 3, 4 | 3, 4, 5 | 6', expect: '8' },
    { label: 'ちょうど埋まる', input: '1, 2 | 2, 3 | 3', expect: '5' },
  ],
  related: ['climb-stairs'],
};
