import type { Lesson } from '../../engine/lesson';
import { arr, bits, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function missingNumber(nums: number[]): number {
  let missing = nums.length;
  for (let i = 0; i < nums.length; i++) {
    missing ^= i ^ nums[i];
  }
  return missing;
}

missingNumber([3, 0, 1]);`;

const CODE_PYTHON = `def missing_number(nums: list[int]) -> int:
    missing = len(nums)
    for i, num in enumerate(nums):
        missing ^= i ^ num
    return missing


missing_number([3, 0, 1])`;

const CODE_GO = `func missingNumber(nums []int) int {
  missing := len(nums)
  for i, num := range nums {
    missing ^= i ^ num
  }
  return missing
}

// 使用例: missingNumber([]int{3, 0, 1}) は 2 を返す`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 16, name: '数列' });
  if (nums.some((v) => !Number.isInteger(v) || v < 0 || v > 16)) {
    throw new InputError('各値は 0〜16 の整数にしてください。');
  }
  const n = nums.length;
  const seen = new Set<number>();
  for (const v of nums) {
    if (v < 0 || v > n) {
      throw new InputError(`各値は 0〜${n} の範囲にしてください（0 から ${n} のうち 1 つ欠けた配列）。`);
    }
    if (seen.has(v)) {
      throw new InputError('値が重複しています。0 から n のうち 1 つだけ欠けた配列にしてください。');
    }
    seen.add(v);
  }
  // exactly one missing from 0..n
  let missingCount = 0;
  for (let v = 0; v <= n; v++) {
    if (!seen.has(v)) missingCount++;
  }
  if (missingCount !== 1) {
    throw new InputError('0 から n のうち 1 つだけ欠けた配列にしてください（例: 3, 0, 1）。');
  }
  return nums;
}

function toBits(value: number): (0 | 1)[] {
  return Array.from({ length: 5 }, (_, i) => (((value >> (4 - i)) & 1) as 0 | 1));
}

function bin(value: number): string {
  return value.toString(2).padStart(5, '0');
}

export const missingNumber: Lesson = {
  id: 'missing-number',
  plate: 192,
  title: '欠けている数',
  pattern: 'XOR — 添字と値を打ち消す',
  category: 'bit',
  difficulty: 'basic',
  summary: '0 から n までの添字と配列の値をすべて XOR すると、対になる数は消え、欠けている数だけが残る。',
  tags: ['ビット演算', 'XOR', '配列'],
  problem:
    '0 から n までの n + 1 個の数のうち、1 つだけが欠けた長さ n の配列 nums が与えられる。欠けている数を求めよ。',
  inputSpec: '数列（カンマ区切り、0 から n のうち 1 つ欠けた配列）',
  outputSpec: '欠けている数',
  constraints: ['n = nums.length', '0 ≤ nums[i] ≤ n', 'nums の値はすべて重複しない'],
  applicability: [
    '0..n の全体と配列の値を対にして打ち消したい',
    'XOR の「同じ値は消える（a ^ a = 0）」性質を使える',
    '追加メモリを定数個に抑えたい',
  ],
  counterexamples: [
    '欠けている数が 2 つ以上ある場合は XOR だけでは 1 つに絞れない',
    '範囲が 0..n ではなく飛び飛びの値なら、この組み方は使えない',
  ],
  insight:
    'missing を n で初期化し、各 i について i と nums[i] を XOR する。0..n の数は「添字側」か「値側」のどちらかで必ず 2 回現れ、欠けている数だけが 1 回だけ現れる。XOR すると対は消えて欠けた数が残る。',
  pitfalls: [
    'missing の初期値を n にするのを忘れると、n が欠けているケースで誤る',
    '合計和（n*(n+1)/2 - sum）でも解けるが、オーバーフローに注意が必要。XOR は桁ごとの演算で安全',
    '添字 i と値 nums[i] の両方を XOR する点がポイント',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '配列を 1 回走査し、変数は定数個だけ。' },
  bruteForce: {
    name: '存在チェックを毎回行う',
    time: 'O(n^2)',
    space: 'O(1)',
    description: '0 から n までの各値が配列にあるか線形探索する。簡単だが二重ループになる。',
  },
  defaultInput: '3, 0, 1',
  presets: [
    { label: '基本 (3,0,1)', input: '3, 0, 1' },
    { label: '0 が欠ける', input: '1, 2, 3' },
    { label: '末尾が欠ける', input: '0, 1, 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const nums = parse(raw);
    let missing = nums.length;
    const builder = new TraceBuilder();

    const frame = (index: number, caption: string) => ({
      bits: bits(toBits(missing), {
        label: 'missing のビット',
        valueLabel: `missing = ${missing}（0b${bin(missing)}）`,
      }),
      arrays: [arr(nums, { label: 'nums', pointers: index >= 0 ? [ptr(index, 'i')] : [] })],
      caption,
    });

    builder.push(2, `missing を n = ${nums.length} で初期化する`, frame(-1, 'n も候補に含めるため最初に入れておく'), {
      vars: vars(['n', nums.length], ['missing', missing]),
      detail: '0..n のうち n は添字として現れないので、最初に missing に入れておく。',
    });

    for (let i = 0; i < nums.length; i++) {
      const num = nums[i];
      builder.push(3, `i = ${i}, nums[${i}] = ${num} を見る`, frame(i, `添字 ${i} と値 ${num} を XOR する`), {
        vars: vars(['i', i, 'active'], ['nums[i]', num, 'active'], ['missing(前)', missing]),
      });

      const before = missing;
      missing ^= i ^ num;
      builder.push(4, `missing = ${before} ^ ${i} ^ ${num} = ${missing}`, frame(i, '同じ数は打ち消し合い、欠けた数だけが残る'), {
        vars: vars(['i ^ nums[i]', i ^ num], ['missing', missing, 'done']),
        detail: 'XOR は同じ値を2回かけると 0 になる。対になった数は消える。',
      });
    }

    builder.push(6, `残った missing = ${missing} が欠けている数`, frame(-1, '対にならなかった数が答え'), {
      vars: vars(['答え', missing, 'done']),
    });

    return builder.done(String(missing));
  },
  cases: [
    { label: '基本 (3,0,1)', input: '3, 0, 1', expect: '2' },
    { label: '0 が欠ける', input: '1, 2, 3', expect: '0' },
    { label: '末尾が欠ける', input: '0, 1', expect: '2' },
    { label: '1 つだけ [0]', input: '1', expect: '0' },
  ],
  related: ['single-number', 'number-of-1-bits'],
};
