import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function modPow(base: number, exp: number, mod: number): number {
  let result = 1 % mod;
  let cur = base % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) {
      result = (result * cur) % mod;
    }
    cur = (cur * cur) % mod;
    e = Math.floor(e / 2);
  }
  return result;
}`;

const CODE_PYTHON = `def mod_pow(base: int, exp: int, mod: int) -> int:
    result = 1 % mod
    cur = base % mod
    e = exp
    while e > 0:
        if e % 2 == 1:
            result = (result * cur) % mod
        cur = (cur * cur) % mod
        e //= 2
    return result`;

const CODE_GO = `func modPow(base int, exp int, mod int) int {
  result := 1 % mod
  cur := base % mod
  e := exp
  for e > 0 {
    if e%2 == 1 {
      result = (result * cur) % mod
    }
    cur = (cur * cur) % mod
    e = e / 2
  }
  return result
}`;

function parse(raw: string): { base: number; exp: number; mod: number } {
  const parts = raw.split(',').map((p) => p.trim());
  if (parts.length !== 3) {
    throw new InputError('「底, 指数, 法」の形で入力してください。例: 3, 13, 7');
  }
  const base = parseInteger(parts[0], { name: '底' });
  const exp = parseInteger(parts[1], { name: '指数' });
  const mod = parseInteger(parts[2], { name: '法' });
  if (base < 0) throw new InputError('底は 0 以上にしてください。');
  if (exp < 0) throw new InputError('指数は 0 以上にしてください。');
  if (mod <= 0) throw new InputError('法は 1 以上にしてください。');
  if (base > 1000000 || exp > 1000000 || mod > 1000000) {
    throw new InputError('図で追えるように、各値は 1000000 以下にしてください。');
  }
  return { base, exp, mod };
}

export const fastPower: Lesson = {
  id: 'fast-power',
  plate: 91,
  title: '繰り返し二乗法',
  pattern: 'Exponentiation by Squaring — 指数を半分にする',
  category: 'math',
  difficulty: 'intermediate',
  summary: '指数を 2 進数で見て、底を二乗しながら必要な項だけ掛ける。mod 付き累乗を高速に求める。',
  tags: ['数学', '累乗', '繰り返し二乗法', 'mod'],
  problem:
    '整数 base, exp, mod が与えられる。base の exp 乗を mod で割った余りを求めよ。exp が大きくても、指数を半分にしながら計算すること。',
  inputSpec: '底, 指数, 法（カンマ区切り。例: 3, 13, 7）',
  outputSpec: '(base^exp) mod mod の値',
  constraints: ['0 ≤ base ≤ 10^6', '0 ≤ exp ≤ 10^6', '1 ≤ mod ≤ 10^6', '途中計算も mod を取りオーバーフローを防ぐ'],
  applicability: [
    '大きな指数の累乗を求めたい（素数判定、逆元、行列累乗の土台）',
    '掛け算を繰り返す操作が結合法則を満たす',
    '指数を 2 進法で分解できる',
  ],
  counterexamples: [
    'mod が 1 なら答えは常に 0。法 1 の扱いを忘れない',
    '指数が負のときは逆元が必要で、この形のままでは使えない',
    '掛け算が結合法則を満たさない演算では二乗法の前提が崩れる',
  ],
  insight:
    'exp の各ビットが 1 のときだけ、その桁に対応する base^(2^k) を結果に掛ける。底を毎回二乗すると次の桁の重みに進むので、掛け算は O(log exp) 回で済む。',
  pitfalls: [
    'result の初期値は 1 % mod。mod が 1 のとき 0 になる',
    '毎回 mod を取らないと値が大きくなり、言語によってはオーバーフローする',
    'e が奇数かどうかは最下位ビット（e % 2）で判定する',
  ],
  complexity: { time: 'O(log exp)', space: 'O(1)', note: '指数のビット数ぶんだけループする。' },
  bruteForce: {
    name: 'base を exp 回掛ける',
    time: 'O(exp)',
    space: 'O(1)',
    description: '1 回ずつ掛けると exp が大きいときに遅い。同じ二乗を何度も作っている。',
  },
  defaultInput: '3, 13, 7',
  presets: [
    { label: '基本', input: '3, 13, 7' },
    { label: '指数 0', input: '5, 0, 7' },
    { label: '大きめ', input: '2, 20, 1000' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { base, exp, mod } = parse(raw);
    const builder = new TraceBuilder();
    let result = 1 % mod;
    let cur = ((base % mod) + mod) % mod;
    let e = exp;
    const bits: number[] = [];
    let tmp = exp;
    if (tmp === 0) bits.push(0);
    while (tmp > 0) {
      bits.push(tmp % 2);
      tmp = Math.floor(tmp / 2);
    }
    const bitArr = bits.slice().reverse();

    const frame = (caption: string, highlight: number) => ({
      arrays: [
        arr(bitArr, {
          label: 'exp の 2 進数（上位→下位）',
          pointers: highlight >= 0 ? [ptr(highlight, '処理中')] : [],
          marks: bitArr.map((_, i) => ({ index: i, tone: i < highlight ? 'done' : i === highlight ? 'active' : 'muted' as const })),
        }),
      ],
      caption,
    });

    builder.push(2, `result を 1 % ${mod} = ${result} に初期化する`, frame('初期化', -1), {
      vars: vars(['base', base], ['exp', exp], ['mod', mod]),
    });
    builder.push(3, `cur を base % mod = ${cur} にする（2^0 の項）`, frame('初期化', -1), {
      vars: vars(['cur', cur], ['e', e]),
    });
    builder.push(4, `残り指数 e = ${e}`, frame('ループ開始', -1), {
      vars: vars(['e', e]),
    });

    // iterate by processing LSBs; highlight position from right in bitArr
    let stepIndex = 0;
    const totalBits = bitArr.length;
    while (e > 0) {
      const highlight = totalBits - 1 - stepIndex;
      builder.push(5, `e = ${e} > 0 なので続ける`, frame('ループ判定', highlight), {
        vars: vars(['e', e], ['result', result], ['cur', cur]),
      });
      if (e % 2 === 1) {
        builder.push(6, `e が奇数なので result に cur を掛ける`, frame('ビットが 1', highlight), {
          vars: vars(['e % 2', 1, 'active'], ['cur', cur]),
        });
        result = (result * cur) % mod;
        builder.push(7, `result = ${result}`, frame('result を更新', highlight), {
          vars: vars(['result', result, 'done']),
        });
      } else {
        builder.push(6, `e が偶数なので result はそのまま`, frame('ビットが 0', highlight), {
          vars: vars(['e % 2', 0, 'muted']),
        });
      }
      cur = (cur * cur) % mod;
      builder.push(9, `cur を二乗して ${cur} にする（次の桁の重み）`, frame('底を二乗', highlight), {
        vars: vars(['cur', cur]),
      });
      e = Math.floor(e / 2);
      builder.push(10, `e を半分にして ${e}`, frame('指数を右シフト', highlight), {
        vars: vars(['e', e]),
      });
      stepIndex++;
    }

    builder.push(12, `答えは ${result}`, frame('完了', totalBits), {
      vars: vars(['答え', result, 'done']),
    });

    return builder.done(String(result));
  },
  cases: [
    { label: '基本', input: '3, 13, 7', expect: '3' },
    { label: '指数 0', input: '5, 0, 7', expect: '1' },
    { label: '法 1', input: '10, 9, 1', expect: '0' },
    { label: '大きめ', input: '2, 10, 1000', expect: '24' },
  ],
  related: ['matrix-power-fib', 'ncr-mod'],
};
