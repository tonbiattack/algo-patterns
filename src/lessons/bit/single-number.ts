import type { Lesson } from '../../engine/lesson';
import { arr, bits, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function singleNumber(nums: number[]): number {
  let acc = 0;
  for (const num of nums) {
    acc ^= num;
  }
  return acc;
}

singleNumber([4, 1, 2, 1, 2]);`;

const CODE_PYTHON = `def single_number(nums):
    acc = 0
    for num in nums:
        acc ^= num
    return acc


single_number([4, 1, 2, 1, 2])`;

const CODE_GO = `func singleNumber(nums []int) int {
  acc := 0
  for _, num := range nums {
    acc ^= num
  }
  return acc
}

// 使用例: singleNumber([]int{4, 1, 2, 1, 2}) は 4 を返す`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 10, name: '数列' });
  if (nums.some((v) => !Number.isInteger(v) || v < 0 || v > 63)) {
    throw new InputError('各値は 0〜63 の整数にしてください（図では 6 ビットで表示します）。');
  }
  const counts = new Map<number, number>();
  for (const v of nums) counts.set(v, (counts.get(v) ?? 0) + 1);
  const singles = [...counts.values()].filter((c) => c === 1).length;
  const others = [...counts.values()].filter((c) => c !== 1 && c !== 2);
  if (singles !== 1 || others.length > 0) {
    throw new InputError(
      '「1 つだけ 1 回、残りはすべて 2 回」現れる数列にしてください（例: 4, 1, 2, 1, 2）。',
    );
  }
  return nums;
}

function toBits(value: number): (0 | 1)[] {
  return Array.from({ length: 6 }, (_, i) => (((value >> (5 - i)) & 1) as 0 | 1));
}

function pad(value: number): string {
  return value.toString(2).padStart(6, '0');
}

export const singleNumber: Lesson = {
  id: 'single-number',
  plate: 33,
  title: 'ただ 1 つの数',
  pattern: 'XOR',
  category: 'bit',
  difficulty: 'basic',
  summary: 'すべての数を XOR で畳むと、2 回出た数は打ち消し合い、1 回だけ出た数が残る。',
  tags: ['ビット演算', 'XOR', '試行回数'],
  problem:
    '整数の配列がある。1 つの値だけが 1 回現れ、それ以外の値はすべて 2 回ずつ現れる。1 回だけ現れる値を見つけよ。追加のメモリをほとんど使わず、1 回の走査で求めたい。',
  inputSpec: '数列（1〜10 個、各値 0〜63）',
  outputSpec: '1 回だけ現れる値',
  constraints: ['1 つだけ奇数回（1 回）現れる', '他はすべて 2 回現れる', '追加メモリは定数個まで'],
  applicability: [
    '同じ値を偶数回取り消したい',
    '順序に依存せず、可換・結合的な畳み込みで解ける',
    '出現回数の偶奇だけが問題になる',
  ],
  counterexamples: [
    '2 つとも奇数回現れる場合は XOR では 1 つに絞れない（ビットごとに分ける工夫が要る）',
    '「3 回ずつ」現れる場合は XOR では消えない（ビットごとの剰余を数える）',
  ],
  insight:
    'XOR は同じ値をもう一度かけると元に戻る（a ^ a = 0、a ^ 0 = a）。順序を入れ替えても結果は変わらないので、全部を畳めば偶数回の値が消え、奇数回の値だけが残る。',
  pitfalls: [
    'XOR は繰り上がりの無い足し算。桁ごとに独立して考える',
    '「2 回ずつ」という前提が崩れると答えが変わる。入力の検証が重要',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: 'Map で数えると O(n) 空間。XOR は定数空間。' },
  bruteForce: {
    name: '出現回数を Map で数える',
    time: 'O(n)',
    space: 'O(n)',
    description: '値ごとの回数を数え、1 回のものを探す。時間は同じだが、値の種類だけメモリを使う。',
  },
  defaultInput: '4, 1, 2, 1, 2',
  presets: [
    { label: '基本', input: '4, 1, 2, 1, 2' },
    { label: '1 個だけ', input: '7' },
    { label: '大きめ', input: '5, 5, 9' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    let acc = 0;
    const builder = new TraceBuilder();

    const frame = (index: number, caption: string) => ({
      bits: bits(toBits(acc), { label: 'acc のビット（上位 → 下位）', valueLabel: `acc = ${acc}（0b${pad(acc)}）` }),
      arrays: [arr(nums, { label: 'nums', pointers: index >= 0 ? [ptr(index, 'i')] : [] })],
      caption,
    });

    builder.push(2, 'acc を 0 で初期化', frame(-1, 'XOR の単位元は 0'), {
      vars: vars(['acc', 0]),
    });

    nums.forEach((num, index) => {
      builder.push(3, `${index + 1} 個目 ${num} を取り出す`, frame(index, `nums[${index}] = ${num}`), {
        vars: vars(['i', index], ['num', num, 'active']),
      });
      const before = acc;
      acc ^= num;
      builder.push(4, `acc = ${before} XOR ${num} = ${acc}（0b${pad(acc)}）`, frame(index, 'ビットごとに、違えば 1・同じなら 0'), {
        vars: vars(['acc', acc, 'done'], ['変化したビット', pad(before ^ acc)]),
        detail: '同じ値をもう一度 XOR すると 0 に戻る。順序は結果に影響しない。',
      });
    });

    builder.push(6, '残った acc が 1 回だけ現れた値', frame(-1, '偶数回の値はすべて打ち消された'), {
      vars: vars(['答え', acc, 'done']),
    });
    return builder.done(String(acc));
  },
  cases: [
    { label: '1 個だけ', input: '7', expect: '7' },
    { label: '小さい', input: '2, 2, 1', expect: '1' },
    { label: '基本', input: '4, 1, 2, 1, 2', expect: '4' },
    { label: '0 が残る', input: '0, 5, 5', expect: '0' },
  ],
  related: ['bitmask-subsets'],
};
