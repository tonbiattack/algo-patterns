import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function rob(nums: number[]): number {
  let prev2 = 0;
  let prev1 = 0;

  for (const value of nums) {
    const current = Math.max(prev1, prev2 + value);
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}`;

const CODE_PYTHON = `def rob(nums: list[int]) -> int:
    prev2 = 0
    prev1 = 0

    for value in nums:
        current = max(prev1, prev2 + value)
        prev2 = prev1
        prev1 = current

    return prev1`;

const CODE_GO = `func rob(nums []int) int {
  prev2, prev1 := 0, 0

  for _, value := range nums {
    current := max(prev1, prev2+value)
    prev2 = prev1
    prev1 = current
  }

  return prev1
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: '金額', min: 0, max: 999 });
  if (nums.length > 8) throw new InputError('図で追えるように、家は 8 軒以下にしてください。');
  return nums;
}

export const houseRobber: Lesson = {
  id: 'house-robber',
  plate: 39,
  title: '隣り合う家を選ばずに稼ぐ',
  pattern: 'DP — 直前 2 つの状態',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '各時点で「その家を選ぶ / 選ばない」の大きい方を残す。直前 2 つの値だけで足りる。',
  tags: ['動的計画法', '最大化', '状態の圧縮'],
  problem:
    '一列に並んだ家があり、それぞれに金額が書かれている。隣り合う家を両方選ぶことはできない。このとき、選んだ家の金額の合計の最大値を求めよ。',
  inputSpec: '家ごとの金額（カンマ区切り、0〜999、1〜8 軒）',
  outputSpec: '合計の最大値',
  constraints: ['1 ≤ 家の数 ≤ 8', '各金額は 0〜999', '隣り合う家を同時に選べない', '選ばない家があってよい'],
  applicability: [
    '各要素を「選ぶ / 選ばない」で場合分けでき、選んだ場合の制約が直前 1 つにだけ及ぶ',
    '直前の状態だけを持ち回れば十分（それより前は使わない）',
    '最大化でも最小化でも同じ形で書ける',
  ],
  counterexamples: [
    '「3 軒以上あけて選ぶ」など制約が広がると、直前 2 つでは足りない',
    '家が円環状に並ぶと、最初と最後が隣り合うので、単純な 1 本道の漸化式では解けない',
    '選んだ家の番号も復元したいなら、最大値だけを保持する実装では足りない',
  ],
  insight:
    '家 i を見ているとき、選べるのは「i を選ばない = i−1 までの最大」か「i を選ぶ = i−2 までの最大 + 金額 i」の大きい方。i−1 の答えと i−2 の答えだけあれば決まる。',
  pitfalls: [
    'i を選ぶときに足すのは i−2 までの最大。i−1 を足すと隣を選んでしまう',
    '更新の順序を間違えると prev2 が上書きされる。current を計算してから prev2 / prev1 をずらす',
    '家が 1 軒だけのときも、ループ 1 回で prev1 に答えが入る',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '配列を残さず、直前 2 つの値だけを保持する。' },
  bruteForce: {
    name: '選ぶ / 選ばないの全列挙',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '各分岐で同じ「残りの家の最大」を何度も計算する。n が増えると組合せが倍々になる。',
  },
  defaultInput: '2, 7, 9, 3, 1',
  presets: [
    { label: '交互に大きい', input: '1, 3, 1, 3, 100' },
    { label: '2 軒', input: '1, 2' },
    { label: '1 軒', input: '5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const builder = new TraceBuilder();
    let prev2 = 0;
    let prev1 = 0;

    const frame = (index: number, caption: string) => ({
      arrays: [
        arr(nums, {
          label: 'nums（家ごとの金額）',
          pointers: index >= 0 ? [ptr(index, 'i')] : [],
          marks: nums
            .map((_, i) => ({
              index: i,
              tone: (i === index ? 'active' : 'done') as 'active' | 'done',
            }))
            .filter((mark) => index >= 0 && mark.index <= index),
        }),
      ],
      caption,
    });

    builder.push(2, '1 軒前までで選べる最大は 0 から始める', frame(-1, '初期状態'), {
      vars: vars(['prev2', 0], ['prev1', 0]),
    });
    builder.push(3, 'さらに前の状態も 0', frame(-1, '直前 2 つを用意'), {
      vars: vars(['prev2', 0], ['prev1', 0]),
    });

    nums.forEach((value, i) => {
      builder.push(5, `${i + 1} 軒目（金額 ${value}）を見る`, frame(i, '選ぶか選ばないかを比べる'), {
        vars: vars(['value', value]),
      });

      const take = prev2 + value;
      const skip = prev1;
      const current = Math.max(skip, take);

      builder.push(
        6,
        `選ばない ${skip} と、選ぶ ${prev2} + ${value} = ${take} を比べる`,
        frame(i, take >= skip ? '選ぶ方が大きい' : '選ばない方が大きい'),
        { vars: vars(['選ばない', skip], ['選ぶ', take, 'compare']) },
      );
      builder.push(7, 'prev2 を prev1 へずらす', frame(i, '状態を 1 つ進める'), {
        vars: vars(['prev2', prev1]),
      });
      builder.push(8, `prev1 を ${current} にする`, frame(i, `ここまでの最大は ${current}`), {
        vars: vars(['prev1', current, 'done'], ['current', current, 'active']),
      });

      prev2 = prev1;
      prev1 = current;
    });

    builder.push(11, `最後の prev1 = ${prev1} が答え`, frame(-1, '全軒を見終わった'), {
      vars: vars(['答え', prev1, 'done']),
    });

    return builder.done(String(prev1));
  },
  cases: [
    { label: '基本', input: '2, 7, 9, 3, 1', expect: '12' },
    { label: '小刻み', input: '1, 2, 3, 1', expect: '4' },
    { label: '2 と 2', input: '2, 1, 1, 2', expect: '4' },
    { label: '1 軒', input: '5', expect: '5' },
    { label: '大きい 1 軒', input: '1, 3, 1, 3, 100', expect: '103' },
  ],
  related: ['climb-stairs', 'knapsack'],
};
