import type { Lesson } from '../../engine/lesson';
import { bits, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function getSum(a: number, b: number): number {
  let carry = 0;
  while (b !== 0) {
    carry = (a & b) << 1;
    a = a ^ b;
    b = carry;
  }
  return a;
}

getSum(5, 3);`;

const CODE_PYTHON = `def get_sum(a: int, b: int) -> int:
    mask = 0xFFFFFFFF
    max_int = 0x7FFFFFFF
    while b != 0:
        carry = ((a & b) << 1) & mask
        a = (a ^ b) & mask
        b = carry
    return a if a <= max_int else ~(a ^ mask)


get_sum(5, 3)`;

const CODE_GO = `func getSum(a int, b int) int {
  for b != 0 {
    carry := (a & b) << 1
    a = a ^ b
    b = carry
  }
  return a
}

// 使用例: getSum(5, 3) は 8 を返す`;

function parse(raw: string): { a: number; b: number } {
  const nums = parseNumberList(raw, { min: 2, max: 2, name: '入力' });
  const [a, b] = nums;
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    throw new InputError('a と b は整数で入力してください。');
  }
  if (a < -50 || a > 50 || b < -50 || b > 50) {
    throw new InputError('図で追えるように、a と b は -50〜50 の整数にしてください。');
  }
  return { a, b };
}

function toBits8(value: number): (0 | 1)[] {
  const v = value & 0xff;
  return Array.from({ length: 8 }, (_, i) => (((v >> (7 - i)) & 1) as 0 | 1));
}

function fmt8(value: number): string {
  const v = value & 0xff;
  return `${value} [0b${v.toString(2).padStart(8, '0')}]`;
}

export const sumOfTwoIntegers: Lesson = {
  id: 'sum-of-two-integers',
  plate: 193,
  title: '2 整数の和（加算器）',
  pattern: 'ビット演算 — XOR と繰り上がり',
  category: 'bit',
  difficulty: 'intermediate',
  summary: 'XOR で繰り上がりのない和を作り、AND を左シフトした繰り上がりを b に回して、繰り上がりがなくなるまで繰り返す。',
  tags: ['ビット演算', 'XOR', 'AND', '加算器'],
  problem:
    '2 つの整数 a, b が与えられる。+ と - を使わずに a + b を計算して返せ。桁上がりはビット演算の繰り返しで処理する。',
  inputSpec: 'カンマ区切りの 2 整数 a, b（-50〜50）',
  outputSpec: 'a + b の結果',
  constraints: ['-50 ≤ a, b ≤ 50', '+ と - 演算子は使わない（ビット演算で計算する）'],
  applicability: [
    '加算を「桁ごとの和（XOR）」と「繰り上がり（AND<<1）」に分解できる',
    '繰り上がりが 0 になるまで反復すれば確定する',
    '論理回路の半加算器・全加算器の考え方そのもの',
  ],
  counterexamples: [
    '言語によっては負数のビット表現（2 の補数）と整数幅の扱いに注意が必要（Python は任意精度なのでマスクが要る）',
    '浮動小数点の加算にはこの方法は使えない',
  ],
  insight:
    'a ^ b は繰り上がりを無視した各桁の和。a & b は両方 1 の桁で繰り上がりが発生する場所で、それを左に 1 つずらすと次の桁への繰り上がりになる。繰り上がり b が 0 になれば、XOR の結果が最終的な和になる。',
  pitfalls: [
    'a と b を同時に更新する。先に carry を計算してから a, b を更新する',
    'b が 0 になった時点で終了。繰り上がりが消えるまでループは続く',
    'JavaScript のビット演算は 32 ビット整数に変換されるので、この範囲では安全に動く',
  ],
  complexity: { time: 'O(1)', space: 'O(1)', note: '32 ビット整数なら繰り上がり伝播は最大 32 回で収束する。' },
  bruteForce: {
    name: 'インクリメント/デクリメントで数える',
    time: 'O(|b|)',
    space: 'O(1)',
    description: 'b が正なら a を b 回 +1、負なら -1 する。+/- を使うので本問題の制約には反するが、発想としては単純。',
  },
  defaultInput: '5, 3',
  presets: [
    { label: '基本 (5, 3)', input: '5, 3' },
    { label: '繰り上がりなし (2, 1)', input: '2, 1' },
    { label: '負数 (-4, -5)', input: '-4, -5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { a: initA, b: initB } = parse(raw);
    let a = initA | 0;
    let b = initB | 0;
    let carry = 0;
    const builder = new TraceBuilder();

    const frame = (caption: string) => ({
      bits: bits(toBits8(a), {
        label: 'a のビット（下位 8 ビット表示）',
        valueLabel: `a = ${fmt8(a)}`,
      }),
      caption,
    });

    builder.push(2, 'carry を 0 で初期化する', frame('加算を始める'), {
      vars: vars(['a', a], ['b', b], ['carry', 0]),
    });

    let iter = 0;
    // Compute fully but emit at most a few detailed iterations to keep trace 8-20 steps.
    const maxEmit = 3;
    let emitted = 0;
    let summarized = false;
    while (b !== 0) {
      iter++;
      const show = emitted < maxEmit;

      if (show) {
        builder.push(3, `b = ${b} は 0 ではないので繰り返す（${iter} 回目）`, frame('繰り上がりが残っている'), {
          vars: vars(['a', a, 'active'], ['b', b, 'active']),
        });
      }

      carry = ((a & b) << 1) | 0;
      if (show) {
        builder.push(4, `carry = (a & b) << 1 = ${carry}`, frame('両方 1 の桁が繰り上がる'), {
          vars: vars(['a & b', (a & b) | 0], ['carry', carry, 'compare']),
          detail: 'AND で繰り上がりが発生する桁を見つけ、左に 1 つずらす。',
        });
      }

      const nextA = (a ^ b) | 0;
      if (show) {
        builder.push(5, `a = a ^ b = ${a} ^ ${b} = ${nextA}`, frame('繰り上がり無しの和を作る'), {
          vars: vars(['a(新)', nextA, 'done'], ['b(旧)', b]),
          detail: 'XOR は同じ桁が違うと 1、同じだと 0。繰り上がりを無視した足し算。',
        });
      }
      a = nextA;

      b = carry;
      if (show) {
        builder.push(6, `b = carry = ${b}（次のループで繰り上がりを足す）`, frame(b === 0 ? '繰り上がりがなくなった' : 'まだ繰り上がりが残る'), {
          vars: vars(['a', a], ['b', b, b === 0 ? 'done' : 'active']),
        });
        emitted++;
      } else if (!summarized) {
        builder.push(3, `（同じ計算を繰り返して繰り上がりを伝播する）`, frame('繰り上がりを左へ伝播中'), {
          vars: vars(['a(途中)', a], ['b(途中)', b, 'active'], ['反復回数', iter]),
          detail: '負数は 2 の補数表現で上位ビットが 1 のため、繰り上がりが伝播して収束まで回数がかかることがある。',
        });
        summarized = true;
      }

      if (iter > 64) break; // safety for 32-bit
    }

    builder.push(8, `b が 0 になったので a = ${a} が答え`, frame('加算完了'), {
      vars: vars(['答え', a, 'done']),
      detail: `${initA} + ${initB} = ${a}`,
    });

    return builder.done(String(a));
  },
  cases: [
    { label: '基本 (5, 3)', input: '5, 3', expect: '8' },
    { label: '繰り上がりなし (2, 1)', input: '2, 1', expect: '3' },
    { label: '負数 (-4, -5)', input: '-4, -5', expect: '-9' },
    { label: 'ゼロ (0, 0)', input: '0, 0', expect: '0' },
  ],
  related: ['single-number', 'number-of-1-bits'],
};
