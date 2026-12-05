import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const answer = new Array<number>(n).fill(1);

  for (let i = 1; i < n; i++) {
    answer[i] = answer[i - 1] * nums[i - 1];
  }

  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    answer[i] *= suffix;
    suffix *= nums[i];
  }

  return answer;
}`;

const CODE_PYTHON = `def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    answer = [1] * n

    for i in range(1, n):
        answer[i] = answer[i - 1] * nums[i - 1]

    suffix = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= suffix
        suffix *= nums[i]

    return answer`;

const CODE_GO = `func productExceptSelf(nums []int) []int {
  n := len(nums)
  answer := make([]int, n)
  for i := range answer {
    answer[i] = 1
  }

  for i := 1; i < n; i++ {
    answer[i] = answer[i-1] * nums[i-1]
  }

  suffix := 1
  for i := n - 1; i >= 0; i-- {
    answer[i] *= suffix
    suffix *= nums[i]
  }

  return answer
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: '配列', min: 1, max: 8 });
  if (nums.some((value) => value < -9 || value > 9)) {
    throw new InputError('各要素は -9 〜 9 の整数にしてください。');
  }
  return nums;
}

export const productExceptSelf: Lesson = {
  id: 'product-except-self',
  plate: 35,
  title: '自分以外の積を配列で返す',
  pattern: 'Prefix / Suffix — 前後の積',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '各位置について「左側全部の積」と「右側全部の積」を掛ける。割り算を使わず、2 回の走査で求める。',
  tags: ['累積積', '前処理', '除算なし'],
  problem:
    '整数配列 nums が与えられる。各 i について、nums[i] 以外のすべての要素の積を求めた配列 answer を返せ。割り算は使えない。0 が含まれていても正しく動く必要がある。',
  inputSpec: 'カンマ区切りの整数（1〜8 個、各 -9〜9）',
  outputSpec: '各位置の「自分以外の積」をカンマ区切りで',
  constraints: ['1 ≤ 要素数 ≤ 8', '各要素は -9〜9', '割り算は使わない', '0 を含んでもよい'],
  applicability: [
    '各位置の答えが「左側の集計」と「右側の集計」の合成で書ける',
    '割り算が使えない、または 0 の扱いで破綻する',
    '前処理を 2 回走らせれば O(n) に収まる',
  ],
  counterexamples: [
    '「自分を含めた積」を求めて割る方法は、0 が 1 つあるとその位置以外が 0 になり破綻する',
    '隣接要素だけの積など、左右の集計で表せない関係には使えない',
  ],
  insight:
    'answer[i] は「i より左の積」×「i より右の積」。左の積は前から、右の積は後ろから 1 回ずつ走査すれば求まる。右側は変数 1 つで済むので、追加の配列は要らない。',
  pitfalls: [
    '左の積を入れるとき、answer[i] には answer[i−1] を使う。nums[i−1] を掛け忘れると 1 つずれる',
    '右の走査では「掛けてから suffix を更新する」順序を守る。逆にすると自分自身を掛けてしまう',
    '要素が 1 個のときは、左も右も空の積なので 1 を返す',
  ],
  complexity: { time: 'O(n)', space: 'O(1)（出力を除く）', note: 'answer を出力に使うため、作業領域は suffix の 1 つだけ。' },
  bruteForce: {
    name: '各位置で残りを掛け直す',
    time: 'O(n²)',
    space: 'O(1)',
    description: '各 i について n−1 個を掛けると、同じ積を何度も計算することになる。',
  },
  defaultInput: '1, 2, 3, 4',
  presets: [
    { label: '0 を含む', input: '0, 1, 2' },
    { label: '負数を含む', input: '-1, 1, 0, -3, 3' },
    { label: '要素 1 個', input: '5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const n = nums.length;
    const answer: number[] = new Array(n).fill(1);
    const builder = new TraceBuilder();

    const marksOf = (index: number, doneFrom: number, doneTo: number) => [
      ...(index >= 0 && index < n ? [{ index, tone: 'active' as const }] : []),
      ...Array.from({ length: Math.max(0, doneTo - doneFrom + 1) }, (_, k) => ({
        index: doneFrom + k,
        tone: 'done' as const,
      })),
    ];

    const frame = (index: number, doneFrom: number, doneTo: number, caption: string) => ({
      arrays: [
        arr(answer, {
          label: 'answer（自分以外の積）',
          pointers: index >= 0 && index < n ? [ptr(index, 'i')] : [],
          marks: marksOf(index, doneFrom, doneTo),
        }),
        arr(nums, { label: 'nums', size: 'sm' as const }),
      ],
      caption,
    });

    builder.push(2, `要素数は ${n}`, frame(-1, n, n - 1, '入力の確認'), {
      vars: vars(['n', n]),
    });
    builder.push(3, 'answer をすべて 1 で初期化する', frame(-1, n, n - 1, '左の積を入れる準備'), {
      vars: vars(['answer', `[${answer.join(', ')}]`]),
    });

    for (let i = 1; i < n; i++) {
      builder.push(5, `i = ${i} に進む`, frame(i, n, n - 1, '左側の積を順に作る'), {
        vars: vars(['i', i]),
      });
      answer[i] = answer[i - 1] * nums[i - 1];
      builder.push(
        6,
        `answer[${i}] = answer[${i - 1}] × nums[${i - 1}] = ${answer[i]}`,
        frame(i, n, n - 1, `左側 ${i + 1} 個の積が入った`),
        { vars: vars(['answer[i]', answer[i], 'active']) },
      );
    }

    builder.push(9, 'suffix を 1 から始める', frame(-1, n, n - 1, '右の積を掛けていく'), {
      vars: vars(['suffix', 1]),
    });

    let suffix = 1;
    for (let i = n - 1; i >= 0; i--) {
      builder.push(10, `i = ${i} に戻る`, frame(i, i + 1, n - 1, '右側の積を掛ける'), {
        vars: vars(['i', i], ['suffix', suffix]),
      });
      answer[i] *= suffix;
      builder.push(11, `answer[${i}] ×= suffix ${suffix} → ${answer[i]}`, frame(i, i, n - 1, '左右の積がそろった'), {
        vars: vars(['answer[i]', answer[i], 'done']),
      });
      suffix *= nums[i];
      builder.push(12, 'suffix に nums[i] を掛けて、さらに左へ', frame(i, i, n - 1, '右側の積を広げる'), {
        vars: vars(['suffix', suffix]),
      });
    }

    builder.push(15, 'answer を返す', frame(-1, 0, n - 1, 'すべての位置が確定'), {
      vars: vars(['answer', answer.join(', '), 'done']),
    });

    return builder.done(answer.join(', '));
  },
  cases: [
    { label: '基本', input: '1, 2, 3, 4', expect: '24, 12, 8, 6' },
    { label: '0 を含む', input: '0, 1, 2', expect: '2, 0, 0' },
    { label: '0 と負数', input: '-1, 1, 0, -3, 3', expect: '0, 0, 9, 0, 0' },
    { label: '要素 1 個', input: '5', expect: '1' },
    { label: '要素 2 個', input: '2, 3', expect: '3, 2' },
  ],
  related: ['two-sum', 'range-sum-query'],
};
