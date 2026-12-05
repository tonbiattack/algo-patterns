import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function fib(n: number): number {
  if (n === 0) return 0;
  // [[1,1],[1,0]]^n の [0][1] が F(n)
  let a = 1, b = 1, c = 1, d = 0; // 単位行列でなく M^1 から始める
  let ra = 1, rb = 0, rc = 0, rd = 1; // 結果 = 単位行列
  let e = n;
  while (e > 0) {
    if (e % 2 === 1) {
      const na = ra * a + rb * c;
      const nb = ra * b + rb * d;
      const nc = rc * a + rd * c;
      const nd = rc * b + rd * d;
      ra = na; rb = nb; rc = nc; rd = nd;
    }
    const na = a * a + b * c;
    const nb = a * b + b * d;
    const nc = c * a + d * c;
    const nd = c * b + d * d;
    a = na; b = nb; c = nc; d = nd;
    e = Math.floor(e / 2);
  }
  return rc; // F(n)
}`;

const CODE_PYTHON = `def fib(n: int) -> int:
    if n == 0:
        return 0
    # M = [[1,1],[1,0]], result = I
    a, b, c, d = 1, 1, 1, 0
    ra, rb, rc, rd = 1, 0, 0, 1
    e = n
    while e > 0:
        if e % 2 == 1:
            na = ra * a + rb * c
            nb = ra * b + rb * d
            nc = rc * a + rd * c
            nd = rc * b + rd * d
            ra, rb, rc, rd = na, nb, nc, nd
        na = a * a + b * c
        nb = a * b + b * d
        nc = c * a + d * c
        nd = c * b + d * d
        a, b, c, d = na, nb, nc, nd
        e //= 2
    return rc`;

const CODE_GO = `func fib(n int) int {
  if n == 0 {
    return 0
  }
  a, b, c, d := 1, 1, 1, 0
  ra, rb, rc, rd := 1, 0, 0, 1
  e := n
  for e > 0 {
    if e%2 == 1 {
      na := ra*a + rb*c
      nb := ra*b + rb*d
      nc := rc*a + rd*c
      nd := rc*b + rd*d
      ra, rb, rc, rd = na, nb, nc, nd
    }
    na := a*a + b*c
    nb := a*b + b*d
    nc := c*a + d*c
    nd := c*b + d*d
    a, b, c, d = na, nb, nc, nd
    e = e / 2
  }
  return rc
}`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 0) throw new InputError('n は 0 以上にしてください。');
  if (n > 20) throw new InputError('図で追えるように、n は 20 以下にしてください（値は大きくなりやすい）。');
  return n;
}

export const matrixPowerFib: Lesson = {
  id: 'matrix-power-fib',
  plate: 94,
  title: '行列累乗でフィボナッチ',
  pattern: 'Matrix Power — 行列を二乗して指数を半分に',
  category: 'math',
  difficulty: 'advanced',
  summary: 'フィボナッチの漸化式を 2x2 行列の累乗に写し、繰り返し二乗法で F(n) を求める。',
  tags: ['数学', '行列', 'フィボナッチ', '繰り返し二乗法'],
  problem:
    '整数 n が与えられる。n 番目のフィボナッチ数 F(n) を求めよ。F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)。行列 [[1,1],[1,0]] の n 乗を繰り返し二乗法で計算すること。',
  inputSpec: 'n（0〜20 の整数）',
  outputSpec: 'F(n) の値',
  constraints: ['0 ≤ n ≤ 20（図示のため）', 'F(0)=0, F(1)=1', '整数の範囲で計算できる'],
  applicability: [
    '線形漸化式を行列の累乗に変換できる（フィボナッチは代表例）',
    '繰り返し二乗法を行列に適用したい',
    'n が大きいときに O(log n) で k 番目を求めたい',
  ],
  counterexamples: [
    '漸化式が線形でない（例: F(n)=F(n-1)*F(n-2)）なら行列累乗に乗らない',
    'n が小さいなら単純なループ O(n) で十分で、行列累乗は過剰',
    '値が巨大になる場合は mod を併用する（この教材は値そのものを返す）',
  ],
  insight:
    '[[F(n+1),F(n)],[F(n),F(n-1)]] = [[1,1],[1,0]]^n が成り立つ。行列の掛け算は結合法則を満たすので、数のときと同じ繰り返し二乗法がそのまま使える。',
  pitfalls: [
    '行列の掛け算は可換ではない。result = result * base の順序を崩さない（本実装はこの順）',
    'n=0 のときは単位行列に対応し F(0)=0 を返す',
    '2x2 なので 4 変数で持てるが、更新時に古い値を上書きしないよう一時変数が必要',
  ],
  complexity: { time: 'O(log n)', space: 'O(1)', note: '2x2 行列の掛け算は定数回。ループは log n 回。' },
  bruteForce: {
    name: '漸化式を n 回回す',
    time: 'O(n)',
    space: 'O(1)',
    description: '前から順に足すだけで十分速いが、n が非常に大きいと log n の行列累乗に劣る。',
  },
  defaultInput: '10',
  presets: [
    { label: '基本', input: '10' },
    { label: '0', input: '0' },
    { label: '1', input: '1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    const builder = new TraceBuilder();

    // matrix [[a,b],[c,d]]
    let a = 1, b = 1, c = 1, d = 0; // M
    let ra = 1, rb = 0, rc = 0, rd = 1; // I
    let e = n;

    const matFrame = (caption: string) => ({
      table: table(
        [
          [String(ra), String(rb)],
          [String(rc), String(rd)],
        ],
        { label: 'result 行列 ( [[F(e+1),F(e)],[F(e),F(e-1)]] の形 )', rowLabels: ['r0', 'r1'], colLabels: ['c0', 'c1'] },
      ),
      arrays: [
        arr([a, b, c, d], {
          label: 'base 行列 [a,b,c,d]',
          subLabels: ['a', 'b', 'c', 'd'],
        }),
      ],
      caption,
    });

    builder.push(2, n === 0 ? 'n=0 なので F(0)=0' : `F(${n}) を行列累乗で求める`, matFrame('初期化'), {
      vars: vars(['n', n]),
    });

    if (n === 0) {
      builder.push(1, '答えは 0', matFrame('完了'), { vars: vars(['答え', 0, 'done']) });
      return builder.done('0');
    }

    builder.push(4, 'base = [[1,1],[1,0]]、result = 単位行列', matFrame('行列の初期化'), {
      vars: vars(['e', e]),
    });

    while (e > 0) {
      builder.push(8, `e=${e} > 0 なので続ける`, matFrame('ループ判定'), {
        vars: vars(['e', e]),
      });
      if (e % 2 === 1) {
        builder.push(9, 'e が奇数なので result = result * base', matFrame('掛け算の前'), {
          vars: vars(['e%2', 1, 'active']),
        });
        const na = ra * a + rb * c;
        const nb = ra * b + rb * d;
        const nc = rc * a + rd * c;
        const nd = rc * b + rd * d;
        ra = na; rb = nb; rc = nc; rd = nd;
        builder.push(15, `result を更新（F 関連の値が進む）`, matFrame('result 更新後'), {
          vars: vars(['ra', ra], ['rb', rb], ['rc', rc, 'done'], ['rd', rd]),
          detail: `result の左下 rc = ${rc} が F(k) に対応する。`,
        });
      } else {
        builder.push(9, 'e が偶数なので result はそのまま', matFrame('ビットが 0'), {
          vars: vars(['e%2', 0, 'muted']),
        });
      }
      const na = a * a + b * c;
      const nb = a * b + b * d;
      const nc = c * a + d * c;
      const nd = c * b + d * d;
      a = na; b = nb; c = nc; d = nd;
      builder.push(21, 'base = base * base（二乗）', matFrame('base を二乗'), {
        vars: vars(['a', a], ['b', b], ['c', c], ['d', d]),
      });
      e = Math.floor(e / 2);
      builder.push(22, `e を半分にして ${e}`, matFrame('指数を半分に'), {
        vars: vars(['e', e]),
      });
    }

    builder.push(23, `答えは result の左下 = F(${n}) = ${rc}`, matFrame('完了'), {
      vars: vars(['答え', rc, 'done']),
    });
    return builder.done(String(rc));
  },
  cases: [
    { label: '0', input: '0', expect: '0' },
    { label: '1', input: '1', expect: '1' },
    { label: '10', input: '10', expect: '55' },
    { label: '7', input: '7', expect: '13' },
  ],
  related: ['fast-power', 'climb-stairs'],
};

