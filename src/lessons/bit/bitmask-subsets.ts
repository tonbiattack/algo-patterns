import type { Lesson } from '../../engine/lesson';
import { arr, bits, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function subsets(nums: number[]): number[][] {
  const n = nums.length;
  const result: number[][] = [];
  for (let mask = 0; mask < (1 << n); mask++) {
    const subset: number[] = [];
    for (let i = 0; i < n; i++) {
      if ((mask >> i) & 1) {
        subset.push(nums[i]);
      }
    }
    result.push(subset);
  }
  return result;
}

subsets([1, 2, 3]);`;

const CODE_PYTHON = `def subsets(nums):
    n = len(nums)
    result = []
    for mask in range(1 << n):
        subset = []
        for i in range(n):
            if (mask >> i) & 1:
                subset.append(nums[i])
        result.append(subset)
    return result


subsets([1, 2, 3])`;

const CODE_GO = `func subsets(nums []int) [][]int {
  n := len(nums)
  result := [][]int{}
  for mask := 0; mask < (1 << n); mask++ {
    subset := []int{}
    for i := 0; i < n; i++ {
      if (mask>>i)&1 == 1 {
        subset = append(subset, nums[i])
      }
    }
    result = append(result, subset)
  }
  return result
}

// 使用例: subsets([]int{1, 2, 3}) は 8 通りの部分集合を返す`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 4, name: '数列' });
  if (nums.some((v) => !Number.isInteger(v) || v < 1 || v > 9)) {
    throw new InputError('各値は 1〜9 の整数にしてください。');
  }
  if (new Set(nums).size !== nums.length) {
    throw new InputError('値が重複しています。部分集合を区別するため、重複の無い値にしてください。');
  }
  return nums;
}

function toBits(value: number, n: number): (0 | 1)[] {
  return Array.from({ length: n }, (_, i) => (((value >> (n - 1 - i)) & 1) as 0 | 1));
}

function subsetText(nums: number[], mask: number): string {
  return `[${nums.filter((_, i) => (mask >> i) & 1).join(', ')}]`;
}

export const bitmaskSubsets: Lesson = {
  id: 'bitmask-subsets',
  plate: 34,
  title: 'ビットマスクで部分集合',
  pattern: 'ビット全探索',
  category: 'bit',
  difficulty: 'intermediate',
  summary: 'n 個の要素の選び方を 0〜2ⁿ−1 の整数 1 つで表し、各ビットを見て部分集合を列挙する。',
  tags: ['ビット演算', '全探索', '部分集合'],
  problem:
    '重複の無い整数が n 個与えられる。すべての部分集合（空集合を含む）を列挙せよ。部分集合の順序と、各部分集合内の要素の順序は、元の配列の順序に従うものとする。',
  inputSpec: '数列（1〜4 個、各値 1〜9・重複なし）',
  outputSpec: 'すべての部分集合（例: [] [1] [2] [1, 2]）',
  constraints: ['1 ≤ n ≤ 4', '値は重複しない', '空集合も 1 つの部分集合'],
  applicability: [
    'n が小さく（20 前後まで）、2ⁿ 通りを全部試せる',
    '選ぶ／選ばないの 2 択を整数のビットに対応させられる',
    'マスクのビット演算で「i 番目を選んだか」を取り出せる',
  ],
  counterexamples: [
    'n が 20 を超えると 2ⁿ は現実的でない（探索の順序や枝刈りが必要）',
    '同じ値が重複する場合、同じ部分集合が複数回現れるため、集合で重複除去するか、先にソートして重複を飛ばす',
  ],
  insight:
    '要素 i を選ぶかどうかは 2 通り。n 個の独立した 2 択は n ビットの整数で表現できる。mask の i ビット目が 1 なら要素 i を選ぶ、と決めれば、0 から 2ⁿ−1 まで数えるだけで全部分集合を 1 回ずつ列挙できる。',
  pitfalls: [
    '1 << n は n が 31 以上で符号の都合により壊れる（本図版の範囲では問題なし）',
    'mask のビット順と配列の添字順を取り違えると、表示される部分集合の順序が変わる',
    '空集合（mask = 0）を忘れがち',
  ],
  complexity: { time: 'O(2ⁿ · n)', space: 'O(2ⁿ · n)', note: '出力自体が 2ⁿ 個あるため、これ未満にはならない。' },
  bruteForce: {
    name: '再帰で選ぶ／選ばない',
    time: 'O(n·2ⁿ)（出力のコピーを含む）',
    space: 'O(n)（再帰の深さ。出力を除く）',
    description: '各要素で再帰を 2 分岐する。同じ列挙を再帰で書いた形で、ビット演算版はその反復形。',
  },
  defaultInput: '1, 2, 3',
  presets: [
    { label: '1 個', input: '1' },
    { label: '2 個', input: '1, 2' },
    { label: '3 個', input: '1, 2, 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    const n = nums.length;
    const total = 1 << n;
    const builder = new TraceBuilder();
    const found: string[] = [];

    const frame = (mask: number, comparing: number, caption: string) => ({
      bits: bits(toBits(mask, n), {
        label: `mask のビット（左が上位、右端が nums[0] = ${nums[0]}）`,
        valueLabel: `mask = ${mask}（0b${mask.toString(2).padStart(n, '0')}）`,
      }),
      arrays: [
        arr(nums, {
          label: 'nums',
          marks: nums.map((_, i) => ({
            index: i,
            tone: (mask >> i) & 1 ? ('done' as const) : ('muted' as const),
          })),
          pointers: comparing >= 0 ? [{ index: comparing, label: 'i', tone: 'active' as const }] : [],
        }),
      ],
      caption,
    });

    builder.push(2, `要素数は ${n}、部分集合は 2^${n} = ${total} 通り`, frame(0, -1, '空集合から始める'), {
      vars: vars(['n', n], ['通り数', total]),
    });

    for (let mask = 0; mask < total; mask++) {
      builder.push(4, `mask = ${mask}（0b${mask.toString(2).padStart(n, '0')}）の部分集合を作る`, frame(mask, -1, `これから ${subsetText(nums, mask)} を作る`), {
        vars: vars(['mask', mask, 'active'], ['2進', mask.toString(2).padStart(n, '0')]),
      });
      const subset: number[] = [];
      for (let i = 0; i < n; i++) {
        builder.push(6, `${i} ビット目を取り出す`, frame(mask, i, '右にシフトして、いちばん下のビットを見る'), {
          vars: vars(['i', i], ['(mask >> i) & 1', (mask >> i) & 1, (mask >> i) & 1 ? 'done' : 'muted']),
        });
        if ((mask >> i) & 1) {
          subset.push(nums[i]);
          builder.push(8, `1 なので nums[${i}] = ${nums[i]} を選ぶ`, frame(mask, i, `部分集合は [${subset.join(', ')}]`), {
            vars: vars(['選んだ', nums[i], 'done']),
          });
        }
      }
      found.push(`[${subset.join(', ')}]`);
    }

    builder.push(13, `${total} 通りの部分集合を列挙できた`, frame(total - 1, -1, found.join(' ')), {
      vars: vars(['列挙した数', total, 'done']),
    });
    return builder.done(found.join(' '));
  },
  cases: [
    { label: '1 個', input: '1', expect: '[] [1]' },
    { label: '2 個', input: '1, 2', expect: '[] [1] [2] [1, 2]' },
    { label: '3 個', input: '1, 2, 3', expect: '[] [1] [2] [1, 2] [3] [1, 3] [2, 3] [1, 2, 3]' },
    { label: '1 要素', input: '9', expect: '[] [9]' },
  ],
  related: ['single-number', 'subsets'],
};
