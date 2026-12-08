import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { coins: number[]; amount: number } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new InputError('1行目に硬貨の金額（カンマ区切り）、2行目に目標金額を入力してください。');
  }
  const coins = parseNumberList(lines[0], { min: 1, max: 6, name: '硬貨' });
  for (const c of coins) {
    if (c < 1 || c > 20) throw new InputError('硬貨の金額は 1〜20 の整数にしてください。');
  }
  if (!/^-?\d+$/.test(lines[1])) throw new InputError('目標金額は整数で入力してください。');
  const amount = parseInteger(lines[1], { min: 0, max: 15, name: '目標金額' });
  return { coins, amount };
}

function run(raw: string): Trace {
  const { coins, amount } = parse(raw);
  const t = new TraceBuilder();
  const dp: number[] = new Array(amount + 1).fill(0);

  t.push(
    1,
    '関数 change(amount, coins) を開始する。組合せの通り数を数える。',
    {
      arrays: [
        arr(coins, { label: 'coins' }),
        arr(dp, { label: 'dp (初期)', indexBase: 0 }),
      ],
    },
    { vars: vars(['coins', coins.length], ['amount', amount]) },
  );

  t.push(
    2,
    `dp を長さ ${amount + 1} で 0 初期化する。dp[a] = 金額 a を作る通り数。`,
    {
      arrays: [
        arr(coins, { label: 'coins' }),
        arr(dp, { label: 'dp (通り数)', indexBase: 0 }),
      ],
    },
    { vars: vars(['amount', amount]) },
  );

  dp[0] = 1;
  t.push(
    3,
    '金額 0 を作る方法は「何も選ばない」の 1 通り。dp[0] = 1。',
    {
      arrays: [
        arr(coins, { label: 'coins' }),
        arr(dp, { label: 'dp (通り数)', indexBase: 0, marks: [{ index: 0, tone: 'done' }] }),
      ],
    },
    { vars: vars(['dp[0]', 1, 'done']) },
  );

  t.push(
    5,
    '遷移: dp[a] += dp[a - coin]。硬貨を外側ループにするので順序の重複は起きない。',
    {
      arrays: [
        arr(coins, { label: 'coins' }),
        arr(dp, { label: 'dp', indexBase: 0 }),
      ],
    },
    { vars: vars(['式', 'dp[a]+=dp[a-coin]']) },
  );

  for (let ci = 0; ci < coins.length; ci++) {
    const coin = coins[ci];
    t.push(
      4,
      `硬貨 ${coin} を使う組合せを数える（小さい金額から進む）。`,
      {
        arrays: [
          arr(coins, {
            label: 'coins',
            marks: [{ index: ci, tone: 'active' }],
          }),
          arr(dp, { label: 'dp (処理前)', indexBase: 0 }),
        ],
      },
      { vars: vars(['coin', coin, 'active'], ['amount', amount]) },
    );

    const changed: number[] = [];
    for (let a = coin; a <= amount; a++) {
      const before = dp[a];
      dp[a] = dp[a] + dp[a - coin];
      if (dp[a] !== before) changed.push(a);
    }

    t.push(
      6,
      `硬貨 ${coin} の反映後。更新された金額: ${changed.length > 0 ? changed.join(', ') : 'なし'}。`,
      {
        arrays: [
          arr(coins, {
            label: 'coins',
            marks: [{ index: ci, tone: 'done' }],
          }),
          arr(dp, {
            label: 'dp (処理後)',
            indexBase: 0,
            marks: changed.map((a) => ({ index: a, tone: 'active' as const })),
          }),
        ],
      },
      {
        vars: vars(['coin', coin, 'done'], ['dp[amount]', dp[amount]]),
        detail:
          changed.length > 0
            ? changed.map((a) => `dp[${a}] に ${dp[a - coin]} 通りを加算`).join('。')
            : 'この硬貨で新しく作れる金額はなかった。',
      },
    );
  }

  t.push(
    8,
    'すべての硬貨の処理が終わった。dp テーブルが完成している。',
    {
      arrays: [
        arr(coins, { label: 'coins' }),
        arr(dp, { label: 'dp (完成)', indexBase: 0 }),
      ],
    },
    { vars: vars(['amount', amount]) },
  );

  t.push(
    9,
    `答えは dp[${amount}] = ${dp[amount]} 通り。`,
    {
      arrays: [
        arr(coins, { label: 'coins', marks: coins.map((_, i) => ({ index: i, tone: 'done' as const })) }),
        arr(dp, {
          label: 'dp (最終)',
          indexBase: 0,
          marks: [{ index: amount, tone: 'done' }],
        }),
      ],
    },
    { vars: vars(['答え', dp[amount], 'done']) },
  );

  return t.done(String(dp[amount]));
}

const codeTs = `function change(amount: number, coins: number[]): number {
  const dp: number[] = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) {
      dp[a] = dp[a] + dp[a - coin];
    }
  }
  return dp[amount];
}`;

const codePython = `def change(amount, coins):
    dp = [0] * (amount + 1)
    dp[0] = 1
    for coin in coins:
        for a in range(coin, amount + 1):
            dp[a] = dp[a] + dp[a - coin]
    return dp[amount]`;

const codeGo = `func change(amount int, coins []int) int {
    dp := make([]int, amount+1)
    dp[0] = 1
    for _, coin := range coins {
        for a := coin; a <= amount; a++ {
            dp[a] = dp[a] + dp[a-coin]
        }
    }
    return dp[amount]
}`;

export const coinChangeIi: Lesson = {
  id: 'coin-change-ii',
  plate: 185,
  title: 'Coin Change II',
  pattern: '1次元DP（組合せ数え上げ）',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary:
    '硬貨を何枚でも使って目標金額を作る「通り数」を求める。硬貨ごとに dp を更新すると、順序の違いを重複カウントしない。',
  tags: ['動的計画法', '組合せ', 'コイン'],
  problem:
    '硬貨の金額の配列 coins と整数 amount が与えられる。各硬貨は何枚でも使える。合計が amount になる硬貨の組合せは何通りあるか求めよ。組合せは順序を区別しない（[1,2] と [2,1] は同じ）。\n\n入力は 1 行目に硬貨（カンマ区切り）、2 行目に目標金額。',
  inputSpec:
    '1行目: 硬貨の金額をカンマ区切り（例: 1, 2, 5）。2行目: 目標金額（例: 5）。',
  outputSpec: '作れる通り数を整数で返す。作れなければ 0。',
  constraints: ['1 <= coins.length <= 6', '1 <= coins[i] <= 20', '0 <= amount <= 15'],
  applicability: [
    '順序を区別しない組合せの数を数えたいとき。',
    '同じ要素を何度も使える（無限供給）数え上げDP。',
  ],
  counterexamples: [
    '順序を区別する並べ方の数なら、ループ順を逆（amount 外側・coin 内側）にする別問題になる。',
    '最小枚数を求めるなら Coin Change I（最小化DP）になる。',
  ],
  insight:
    'dp[a] を「金額 a を作る通り数」とする。硬貨 coin を固定して a を coin から amount へ進めると、dp[a] += dp[a-coin] で「coin を1枚足す」場合を足し込める。硬貨を外側ループに置くことで、同じ組合せを別順序で二重に数えない。',
  pitfalls: [
    'amount を外側、coin を内側にすると順列を数えてしまう（順序重複）。',
    'dp[0] = 1 を忘れると、ちょうど coin だけで作る場合が数えられない。',
    'a を coin から増やす（小さい方から）必要がある。無限供給の1次元DPだから。',
  ],
  complexity: { time: 'O(n * amount)', space: 'O(amount)', note: 'n は硬貨の種類数。' },
  bruteForce: {
    name: '再帰で全組合せを列挙',
    time: 'O(指数的)',
    space: 'O(amount)',
    description: '各硬貨を何枚使うか全探索すると枝が爆発する。DPで重なる部分問題を再利用する。',
  },
  defaultInput: '1, 2, 5\n5',
  presets: [
    { label: '基本', input: '1, 2, 5\n5' },
    { label: '作れない', input: '2\n3' },
    { label: '金額0', input: '1, 2\n0' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: '1, 2, 5\n5', expect: '4' },
    { label: '作れない', input: '2\n3', expect: '0' },
    { label: '金額0', input: '1, 2\n0', expect: '1' },
    { label: '1種類', input: '3\n9', expect: '1' },
  ],
  related: ['coin-change', 'knapsack', 'climb-stairs'],
};
