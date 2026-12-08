import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function reverse(x: number): number {
  let result = 0;
  let n = x;
  while (n !== 0) {
    const digit = n % 10 | 0;
    n = (n / 10) | 0;
    if (result > 214748364 || result < -214748364) return 0;
    result = result * 10 + digit;
  }
  return result;
}

reverse(123);`;

const CODE_PYTHON = `def reverse(x: int) -> int:
    result = 0
    sign = -1 if x < 0 else 1
    n = abs(x)
    while n != 0:
        digit = n % 10
        n //= 10
        if result > 214748364:
            return 0
        result = result * 10 + digit
    result *= sign
    if result < -2**31 or result > 2**31 - 1:
        return 0
    return result


reverse(123)`;

const CODE_GO = `func reverse(x int) int {
  result := 0
  n := x
  for n != 0 {
    digit := n % 10
    n = n / 10
    if result > 214748364 || result < -214748364 {
      return 0
    }
    result = result*10 + digit
  }
  return result
}

// 使用例: reverse(123) は 321 を返す`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'x' });
  if (n < -2147483648 || n > 2147483647) {
    throw new InputError('x は 32 ビット符号付き整数の範囲（-2147483648〜2147483647）にしてください。');
  }
  return n;
}

const INT_MAX = 2147483647;
const INT_MIN = -2147483648;
const LIMIT = 214748364; // floor(INT_MAX/10)

export const reverseInteger: Lesson = {
  id: 'reverse-integer',
  plate: 194,
  title: '整数の反転',
  pattern: '桁取り出し — %10 と /10',
  category: 'bit',
  difficulty: 'intermediate',
  summary: '整数の末尾桁を %10 で取り出して result に積み上げる。32 ビット範囲を超えるなら 0 を返す。',
  tags: ['整数', 'オーバーフロー', '桁操作'],
  problem:
    '32 ビット符号付き整数 x が与えられる。x の桁を反転した整数を返せ。反転後の値が 32 ビット符号付き整数の範囲 [-2^31, 2^31 - 1] を超える場合は 0 を返せ。',
  inputSpec: '32 ビット符号付き整数 x',
  outputSpec: '桁を反転した整数（オーバーフロー時は 0）',
  constraints: ['-2^31 ≤ x ≤ 2^31 - 1', '反転結果も 32 ビット符号付き整数の範囲に収まること（超えるなら 0）'],
  applicability: [
    '整数の末尾桁を % 10 で取り出し、/ 10 で捨てる操作を繰り返せる',
    '結果を積み上げる途中でオーバーフローを事前に検出したい',
    '符号はそのまま保ち、桁だけを反転する',
  ],
  counterexamples: [
    '文字列として反転すると符号や先頭の 0 の扱いが別途必要になる（整数演算の方が素直）',
    '64 ビットを超える大きな整数では、言語の整数型にも注意が必要',
  ],
  insight:
    'x % 10 で末尾桁が取れ、x / 10 で末尾桁を落とせる。result = result * 10 + digit で逆順に積み上がる。result が 214748364 を超える（または下回る）時点で次の桁を足すと 32 ビットから溢れるので 0 を返す。',
  pitfalls: [
    'オーバーフロー判定は「積み上げた後」ではなく「積み上げる前」に行う',
    '負数の % の挙動は言語で異なる（JavaScript/Go は符号付き、Python は非負）。教材では JS の挙動に合わせる',
    'x = -2147483648 のような端の値も正しく扱う',
  ],
  complexity: { time: 'O(d)', space: 'O(1)', note: 'd は桁数（最大 10 桁）。各桁を 1 回ずつ処理する。' },
  bruteForce: {
    name: '文字列反転 + 変換',
    time: 'O(d)',
    space: 'O(d)',
    description: '文字列にして反転し、数値に戻して範囲チェックする。実装は簡単だが文字列操作が入る。',
  },
  defaultInput: '123',
  presets: [
    { label: '基本 (123)', input: '123' },
    { label: '負数 (-123)', input: '-123' },
    { label: '末尾ゼロ (120)', input: '120' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const x = parse(raw);
    let result = 0;
    let n = x;
    const builder = new TraceBuilder();

    const frame = (caption: string) => ({
      arrays: [
        arr(String(Math.abs(n)).split('').map((c) => Number(c)), {
          label: 'n の残り桁（絶対値）',
        }),
      ],
      caption,
    });

    builder.push(2, 'result を 0 で初期化する', frame('反転結果を積み上げる'), {
      vars: vars(['x', x], ['result', 0], ['n', n]),
    });

    builder.push(3, `n = ${x} から桁を取り出していく`, frame('末尾から 1 桁ずつ処理する'), {
      vars: vars(['n', n]),
    });

    let guard = 0;
    while (n !== 0) {
      if (guard++ > 20) break;
      const digit = n % 10 | 0;
      const nextN = (n / 10) | 0;

      builder.push(5, `末尾桁 digit = ${n} % 10 = ${digit}`, frame(`${Math.abs(digit)} を取り出した`), {
        vars: vars(['n', n, 'active'], ['digit', digit, 'active'], ['result', result]),
      });

      builder.push(6, `n を 10 で割って末尾を捨てる: n = ${nextN}`, frame('次の桁へ進む準備'), {
        vars: vars(['n', nextN], ['digit', digit]),
      });
      n = nextN;

      if (result > LIMIT || result < -LIMIT) {
        builder.push(7, `result = ${result} は範囲外になるので 0 を返す`, frame('32 ビット符号付き整数からオーバーフロー'), {
          vars: vars(['result', result, 'warn'], ['答え', 0, 'done']),
          detail: `result * 10 + digit が [-2^31, 2^31-1] = [${INT_MIN}, ${INT_MAX}] を超える。`,
        });
        return builder.done('0');
      }

      const nextResult = result * 10 + digit;
      builder.push(9, `result = ${result} * 10 + (${digit}) = ${nextResult}`, frame('反転結果に桁を積む'), {
        vars: vars(['result', nextResult, 'done'], ['digit', digit]),
        detail: '末尾から取った桁を先頭側に積み上げると反転になる。',
      });
      result = nextResult;
    }

    // final overflow check for completeness (result already within range here by construction)
    if (result < INT_MIN || result > INT_MAX) {
      builder.push(7, `反転結果 ${result} は 32 ビット範囲外なので 0 を返す`, frame('オーバーフロー'), {
        vars: vars(['答え', 0, 'done']),
      });
      return builder.done('0');
    }

    builder.push(11, `すべての桁を処理した。答えは ${result}`, frame('反転完了'), {
      vars: vars(['答え', result, 'done']),
    });

    return builder.done(String(result));
  },
  cases: [
    { label: '基本 (123)', input: '123', expect: '321' },
    { label: '負数 (-123)', input: '-123', expect: '-321' },
    { label: '末尾ゼロ (120)', input: '120', expect: '21' },
    { label: 'オーバーフロー (1534236469)', input: '1534236469', expect: '0' },
  ],
  related: ['reverse-bits', 'number-of-1-bits'],
};
