import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';

const CODE_TS = `function coinChange(coins: number[], amount: number): number {
  const dp = new Array<number>(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a && dp[a - coin] + 1 < dp[a]) {
        dp[a] = dp[a - coin] + 1;
      }
    }
  }

  return dp[amount] === Infinity ? -1 : dp[amount];
}`;

const CODE_PYTHON = `def coin_change(coins: list[int], amount: int) -> int:
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0

    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a and dp[a - coin] + 1 < dp[a]:
                dp[a] = dp[a - coin] + 1

    return -1 if dp[amount] == float("inf") else dp[amount]`;

const CODE_GO = `func coinChange(coins []int, amount int) int {
  dp := make([]int, amount+1)
  for i := 1; i <= amount; i++ {
    dp[i] = math.MaxInt
  }

  for a := 1; a <= amount; a++ {
    for _, coin := range coins {
      if coin <= a && dp[a-coin] != math.MaxInt && dp[a-coin]+1 < dp[a] {
        dp[a] = dp[a-coin] + 1
      }
    }
  }

  if dp[amount] == math.MaxInt {
    return -1
  }
  return dp[amount]
}`;

function parse(raw: string): { coins: number[]; amount: number } {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('「硬貨 | 金額」の形で入力してください。例: 1, 2, 5 | 11');
  }
  const coins = parseNumberList(parts[0], { name: '硬貨', min: 1, max: 5 });
  if (coins.some((coin) => coin <= 0)) {
    throw new InputError('硬貨は 1 以上にしてください。');
  }
  const amount = parseInteger(parts[1], { name: '金額' });
  if (amount < 0) throw new InputError('金額は 0 以上にしてください。');
  if (amount > 20) throw new InputError('図で追えるように、金額は 20 以下にしてください。');
  return { coins, amount };
}

const fmt = (value: number) => (value === Infinity ? '∞' : String(value));

export const coinChange: Lesson = {
  id: 'coin-change',
  plate: 38,
  title: '少ない枚数で金額を作る',
  pattern: 'DP（1 次元）— 最小枚数',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '金額 a を作る最小枚数を、a より小さい金額の答えから求める。最後に使う硬貨で場合分けする。',
  tags: ['動的計画法', '最小化', 'コイン問題'],
  problem:
    '硬貨の種類 coins と金額 amount が与えられる。硬貨を何枚か使ってちょうど amount を作るとき、使う枚数の最小値を求めよ。作れない場合は -1 を返す。同じ硬貨は何度使ってもよい。',
  inputSpec: '硬貨の種類（カンマ区切り）| 金額（例: 1, 2, 5 | 11）',
  outputSpec: '最小の枚数。作れなければ -1',
  constraints: ['硬貨は 1〜5 種類、各 1〜20', '金額は 0〜20', '硬貨は何度使ってもよい', 'ちょうど金額を作る'],
  applicability: [
    '「最後に使う硬貨」で場合分けでき、残りの金額が同じ形の問題になる',
    '最小値（または最大値）を積み上げる構造になっている',
    '同じ金額の答えを何度も使う',
  ],
  counterexamples: [
    '硬貨を 1 枚ずつしか使えないなら、0-1 ナップサックと同じく「金額の降順」で更新する必要がある',
    '「作り方の場合の数」を数えるなら、和を取る漸化式になり、最小値の漸化式とは別物になる',
    '硬貨に負の値があると、同じ金額を回り続けるのでこの漸化式は使えない',
  ],
  insight:
    '金額 a の最後の 1 枚を硬貨 c とすると、残りは a−c を最小枚数で作る問題になる。すべての c について「dp[a−c] + 1」を比べ、最小のものを dp[a] にすればよい。',
  pitfalls: [
    'dp[a−c] が ∞ のとき、+1 してしまうと「作れない金額」を有限の枚数と誤認する。比較の前に ∞ かどうかを見る（本図版は ∞+1 が ∞ より小さくならないので安全）',
    '金額 0 は 0 枚で作れる。dp[0] = 0 を忘れると、すべての金額が作れなくなる',
    '硬貨のループを外側にすると「順序つきの場合の数」を数えてしまう。最小枚数ならどちらの順序でも同じだが、意味を取り違えない',
  ],
  complexity: { time: 'O(amount × 硬貨の種類)', space: 'O(amount)', note: '金額 20・硬貨 5 種類なら 100 回の比較。' },
  bruteForce: {
    name: 'すべての硬貨の組合せを試す',
    time: 'O(種類^枚数)',
    space: 'O(枚数)',
    description: '同じ金額に到達する組合せを何度も数え直す。枚数の上限が無いので探索木は深くなる。',
  },
  defaultInput: '1, 2, 5 | 11',
  presets: [
    { label: '作れない', input: '2 | 3' },
    { label: '金額 0', input: '1 | 0' },
    { label: '5 と 2', input: '2, 5 | 11' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { coins, amount } = parse(raw);
    const dp: number[] = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;

    const builder = new TraceBuilder();

    const frame = (index: number, caption: string, compareIndex = -1) => ({
      arrays: [
        arr(
          dp.map((value) => fmt(value)),
          {
            label: 'dp（金額 → 最小枚数）',
            pointers: index >= 0 ? [ptr(index, 'a')] : [],
            marks: dp
              .map((_, i) => ({
                index: i,
                tone: (i === compareIndex
                  ? 'compare'
                  : i === index
                    ? 'active'
                    : 'done') as 'compare' | 'active' | 'done',
              }))
              .filter((mark) => index >= 0 && mark.index <= index),
            subLabels: dp.map((_, i) => `${i}`),
          },
        ),
        arr(coins, { label: 'coins', size: 'sm' as const }),
      ],
      caption,
    });

    builder.push(2, 'すべての金額を「作れない」= ∞ で初期化する', frame(-1, '初期化'), {
      vars: vars(['dp.length', amount + 1]),
    });
    builder.push(3, '金額 0 は 0 枚で作れる', frame(0, 'ここが漸化式の土台'), {
      vars: vars(['dp[0]', 0, 'done']),
    });

    for (let a = 1; a <= amount; a++) {
      builder.push(5, `金額 ${a} を考える`, frame(a, `${a} を作る最小枚数を求める`), {
        vars: vars(['a', a]),
      });

      for (const coin of coins) {
        if (coin > a) {
          builder.push(6, `硬貨 ${coin} は金額 ${a} より大きいので使えない`, frame(a, '候補から外れる'), {
            vars: vars(['coin', coin, 'muted']),
          });
          continue;
        }

        const rest = dp[a - coin];
        builder.push(6, `硬貨 ${coin} を使う場合を試す`, frame(a, `残り ${a - coin} の答えを見る`, a - coin), {
          vars: vars(['coin', coin], ['a - coin', a - coin]),
        });
        builder.push(7, `dp[${a - coin}] + 1 = ${fmt(rest)} + 1 と dp[${a}] = ${fmt(dp[a])} を比べる`, frame(a, 'より少ない枚数になるか', a - coin), {
          vars: vars(['候補', rest === Infinity ? '∞' : rest + 1, 'compare'], ['今', fmt(dp[a])]),
        });

        if (rest !== Infinity && rest + 1 < dp[a]) {
          dp[a] = rest + 1;
          builder.push(8, `dp[${a}] を ${dp[a]} に更新`, frame(a, `${a} の最小枚数が決まった`, a - coin), {
            vars: vars(['dp[a]', dp[a], 'done']),
          });
        }
      }
    }

    const answer = dp[amount] === Infinity ? -1 : dp[amount];
    builder.push(13, answer === -1 ? '∞ のままなので作れない' : `dp[${amount}] = ${answer} 枚が最小`, frame(amount, '答え'), {
      vars: vars(['答え', answer, answer === -1 ? 'warn' : 'done']),
    });

    return builder.done(String(answer));
  },
  cases: [
    { label: '基本', input: '1, 2, 5 | 11', expect: '3' },
    { label: '作れない', input: '2 | 3', expect: '-1' },
    { label: '金額 0', input: '1 | 0', expect: '0' },
    { label: '5 と 2', input: '2, 5 | 11', expect: '4' },
    { label: '5 だけ', input: '5 | 3', expect: '-1' },
  ],
  related: ['knapsack', 'climb-stairs'],
};

