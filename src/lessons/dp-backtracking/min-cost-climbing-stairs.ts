import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function minCostClimbingStairs(cost: number[]): number {
  const n = cost.length;
  let prev2 = 0;
  let prev1 = 0;

  for (let i = 0; i < n; i++) {
    const pay = cost[i] + Math.min(prev1, prev2);
    const next2 = prev1;
    const next1 = pay;
    prev2 = next2;
    prev1 = next1;
  }

  return Math.min(prev1, prev2);
}`;

const CODE_PYTHON = `def min_cost_climbing_stairs(cost: list[int]) -> int:
    n = len(cost)
    prev2 = 0
    prev1 = 0

    for i in range(n):
        pay = cost[i] + min(prev1, prev2)
        next2 = prev1
        next1 = pay
        prev2 = next2
        prev1 = next1

    return min(prev1, prev2)`;

const CODE_GO = `func minCostClimbingStairs(cost []int) int {
    n := len(cost)
    prev2, prev1 := 0, 0

    for i := 0; i < n; i++ {
        pay := cost[i] + min(prev1, prev2)
        next2 := prev1
        next1 := pay
        prev2 = next2
        prev1 = next1
    }

    return min(prev1, prev2)
}

func min(a, b int) int {
    if a < b {
        return a
    }
    return b
}`;

function parse(raw: string): number[] {
  const cost = parseNumberList(raw, { name: 'コスト', min: 0, max: 999 });
  if (cost.length < 2) throw new InputError('段は 2 段以上にしてください。');
  if (cost.length > 10) throw new InputError('図で追えるように、段は 10 段以下にしてください。');
  return cost;
}

export const minCostClimbingStairs: Lesson = {
  id: 'min-cost-climbing-stairs',
  plate: 159,
  title: '階段の最小コスト',
  pattern: '1次元 DP',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '各段に到達して踏む最小コストを前の 2 段から決める。最後は頂上に 1 歩で出られる段を選ぶ。',
  tags: ['動的計画法', '最小化', '状態の圧縮'],
  problem:
    '各段にコストが書かれた階段がある。段 i を踏むと cost[i] を払う。1 段または 2 段ずつ登れて、最初は 0 段目か 1 段目から始められる。頂上（最後の段の次）に到達する最小コストを求めよ。',
  inputSpec: '各段のコスト（カンマ区切り、0〜999、2〜10 段）',
  outputSpec: '頂上に到達する最小コスト',
  constraints: ['2 ≤ cost.length ≤ 10', '0 ≤ cost[i] ≤ 999', '1 回に 1 段または 2 段進める'],
  applicability: [
    '今の位置へ来る方法が「1 つ前」と「2 つ前」だけに絞れる',
    '各段での最適解が、その前の最適解だけで決まる（最適部分構造）',
    '答えに必要なのは直前 2 つの値だけで、全配列を残さなくてよい',
  ],
  counterexamples: [
    '3 段ジャンプなど遷移が増えると、保持する状態も増える',
    '踏んだ段の並びそのものを復元したいなら、値だけでなく経路情報が必要',
    'コストが負になると「踏まない方が得る」状況が出て、問題設定の確認が要る',
  ],
  insight:
    '段 i に立つには i-1 か i-2 から来るしかない。だから「i を踏んだときの最小コスト」は cost[i] + min(dp[i-1], dp[i-2])。頂上は最後の段またはその 1 つ前から 1 歩で出られるので、最後の 2 つの最小を返す。',
  pitfalls: [
    '答えは最後の段の値ではなく、min(最後, 最後の1つ前)。頂上は段の外にある',
    'prev2/prev1 の更新順を間違えると前の値を失う。新しい値を計算してからずらす',
    '開始位置が 0 段目か 1 段目のどちらでもよいので、初期値は両方 0',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '配列を持たず、直前 2 段の最小コストだけを保持する。' },
  bruteForce: {
    name: '全ての登り方を列挙',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各段で 1 段/2 段の分岐を全部試す。同じ段への到達コストを何度も計算する。',
  },
  defaultInput: '10, 15, 20',
  presets: [
    { label: '基本', input: '10, 15, 20' },
    { label: '長め', input: '1, 100, 1, 1, 1, 100, 1, 1, 100, 1' },
    { label: '2 段', input: '5, 1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const cost = parse(raw);
    const builder = new TraceBuilder();
    let prev2 = 0;
    let prev1 = 0;

    const frame = (index: number, caption: string) => ({
      arrays: [
        arr(cost, {
          label: 'cost（各段のコスト）',
          pointers: index >= 0 ? [ptr(index, 'i')] : [],
          marks: cost
            .map((_, i) => ({
              index: i,
              tone: (i === index ? 'active' : 'muted') as 'active' | 'muted',
            }))
            .filter((mark) => index >= 0 && mark.index <= index),
        }),
      ],
      caption,
    });

    builder.push(2, '0 段目・1 段目からはコスト 0 で始められる', frame(-1, '初期状態'), {
      vars: vars(['prev2', 0], ['prev1', 0]),
    });
    builder.push(3, '直前 2 段分の最小コストを持つ', frame(-1, '直前 2 つを用意'), {
      vars: vars(['prev2', 0], ['prev1', 0]),
    });

    cost.forEach((value, i) => {
      builder.push(6, `段 ${i}（コスト ${value}）を踏む場合を考える`, frame(i, 'この段に来る最小コストを計算'), {
        vars: vars(['i', i], ['cost[i]', value]),
      });

      const fromPrev2 = prev2;
      const fromPrev1 = prev1;
      const bestBefore = Math.min(fromPrev1, fromPrev2);
      const pay = value + bestBefore;

      builder.push(
        6,
        `1 つ前 ${fromPrev1} / 2 つ前 ${fromPrev2} の小さい方 ${bestBefore} に ${value} を足す`,
        frame(i, `段 ${i} 到達コストは ${pay}`),
        { vars: vars(['prev1', fromPrev1], ['prev2', fromPrev2], ['pay', pay, 'compare']) },
      );

      const next2 = prev1;
      const next1 = pay;
      builder.push(9, 'prev2 を prev1 にずらす', frame(i, '状態を 1 つ進める'), {
        vars: vars(['prev2', next2]),
      });
      builder.push(10, `prev1 を ${next1} に更新する`, frame(i, `段 ${i} までの結果を反映`), {
        vars: vars(['prev1', next1, 'active'], ['pay', pay, 'done']),
      });

      prev2 = next2;
      prev1 = next1;
    });

    const ans = Math.min(prev1, prev2);
    builder.push(14, `頂上へは最後の 2 段から出られる。min(${prev1}, ${prev2}) = ${ans}`, frame(-1, '頂上に到達'), {
      vars: vars(['prev1', prev1], ['prev2', prev2], ['答え', ans, 'done']),
    });

    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: '10, 15, 20', expect: '15' },
    { label: '長め', input: '1, 100, 1, 1, 1, 100, 1, 1, 100, 1', expect: '6' },
    { label: '2 段', input: '5, 1', expect: '1' },
    { label: 'ゼロあり', input: '0, 0, 1, 1', expect: '1' },
  ],
  related: ['climb-stairs', 'house-robber'],
};
