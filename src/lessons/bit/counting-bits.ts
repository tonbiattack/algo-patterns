import type { Lesson } from '../../engine/lesson';
import { arr, bits, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function countBits(n: number): number[] {
  const bits = new Array<number>(n + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    bits[i] = bits[i >> 1] + (i & 1);
  }

  return bits;
}`;

const CODE_PYTHON = `def count_bits(n: int) -> list[int]:
    bits = [0] * (n + 1)

    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)

    return bits`;

const CODE_GO = `func countBits(n int) []int {
  bits := make([]int, n+1)

  for i := 1; i <= n; i++ {
    bits[i] = bits[i>>1] + (i & 1)
  }

  return bits
}`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: '上限' });
  if (n < 0) throw new InputError('上限は 0 以上にしてください。');
  if (n > 15) throw new InputError('図で追えるように、上限は 15 以下にしてください。');
  return n;
}

function toBinary(value: number): (0 | 1)[] {
  return value
    .toString(2)
    .padStart(4, '0')
    .split('')
    .map((ch) => (ch === '1' ? 1 : 0));
}

export const countingBits: Lesson = {
  id: 'counting-bits',
  plate: 40,
  title: '1 の数を 2 進数から数え上げる',
  pattern: 'Bit DP — 半分に割って足す',
  category: 'bit',
  difficulty: 'intermediate',
  summary: 'i の 1 の数は「i を 1 ビット右にずらした数の 1 の数」＋「最下位ビット」。小さい方から順に埋める。',
  tags: ['ビット演算', '動的計画法', '最下位ビット'],
  problem:
    '整数 n が与えられる。0 以上 n 以下の各整数 i について、i を 2 進数で書いたときの 1 の個数を求め、配列として返せ。',
  inputSpec: '上限 n（0〜15 の整数）',
  outputSpec: '0 から n までの 1 の個数をカンマ区切りで',
  constraints: ['0 ≤ n ≤ 15', '0 も 2 進数で 0（1 の個数 0）として数える'],
  applicability: [
    'i のビット数が、i より小さい数（i >> 1）のビット数から導ける',
    '最下位ビットだけを別に足せばよい',
    '小さい方から順に埋めれば、参照先はすでに確定している',
  ],
  counterexamples: [
    '「ある範囲の 1 の数を毎回数える」なら、毎回ビットを走査しても O(n log n) で足りる。n が小さいなら DP は過剰',
    '2 進数だけでなく「3 進数の桁和」などを求めたいなら、シフトの代わりに割り算を使う別の漸化式になる',
    'ビットの位置ごとの個数（各桁に何個 1 があるか）を求めたいなら、この配列では足りない',
  ],
  insight:
    'i を 1 ビット右にずらすと、最下位ビットが落ちるだけで、残りのビットは変わらない。だから「bits[i >> 1]」に「i & 1」を足せば、i の 1 の数になる。',
  pitfalls: [
    'i >> 1 は i より必ず小さい。昇順に埋めれば参照先は計算済み',
    'i & 1 は最下位ビットだけを取り出す。i % 2 と同じだが、意図がビット演算であることを示せる',
    '0 のときは 0 を返す。配列の長さは n + 1',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各 i について定数回のビット演算と参照だけ。' },
  bruteForce: {
    name: '各数を 2 進数にして 1 を数える',
    time: 'O(n log n)',
    space: 'O(1)',
    description: '各 i でビットを順に走査する。n が小さいうちは十分速いが、参照を再利用していない。',
  },
  defaultInput: '5',
  presets: [
    { label: '0 だけ', input: '0' },
    { label: '8 まで', input: '8' },
    { label: '12 まで', input: '12' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    const counts: number[] = new Array(n + 1).fill(0);
    const builder = new TraceBuilder();

    const frame = (index: number, caption: string, source = -1) => ({
      arrays: [
        arr(counts, {
          label: 'bits（その数の 1 の個数）',
          pointers: index >= 0 ? [ptr(index, 'i')] : [],
          marks: counts
            .map((_, i) => ({
              index: i,
              tone: (i === source ? 'compare' : i === index ? 'active' : 'done') as 'compare' | 'active' | 'done',
            }))
            .filter((mark) => index >= 0 && mark.index <= index),
          subLabels: counts.map((_, i) => i.toString(2)),
        }),
      ],
      bits: bits(toBinary(index >= 0 ? index : 0), {
        label: 'i の 2 進数（左が上位）',
        valueLabel: index >= 0 ? `i = ${index}` : 'i = 0',
      }),
      caption,
    });

    builder.push(2, '0 から n までの入れ物を 0 で用意する', frame(-1, '初期化'), {
      vars: vars(['n', n], ['配列の長さ', n + 1]),
    });

    for (let i = 1; i <= n; i++) {
      builder.push(4, `i = ${i} を昇順に処理する`, frame(i, '参照先はすでに計算済み'), {
        vars: vars(['i', i]),
      });
      const half = i >> 1;
      const lowest = i & 1;
      counts[i] = counts[half] + lowest;
      builder.push(
        5,
        `bits[${half}] + (${i} & 1) = ${counts[half]} + ${lowest} = ${counts[i]}`,
        frame(i, `1 の個数は ${counts[i]}`, half),
        { vars: vars(['i >> 1', half], ['i & 1', lowest, 'compare'], ['bits[i]', counts[i], 'done']) },
      );
    }

    builder.push(8, '0 から n までの答えを返す', frame(-1, 'すべて埋まった'), {
      vars: vars(['答え', counts.join(', '), 'done']),
    });

    return builder.done(counts.join(', '));
  },
  cases: [
    { label: '0 だけ', input: '0', expect: '0' },
    { label: '5 まで', input: '5', expect: '0, 1, 1, 2, 1, 2' },
    { label: '8 まで', input: '8', expect: '0, 1, 1, 2, 1, 2, 2, 3, 1' },
    { label: '1 まで', input: '1', expect: '0, 1' },
    { label: '15 まで', input: '15', expect: '0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4' },
  ],
  related: ['single-number', 'bitmask-subsets'],
};
