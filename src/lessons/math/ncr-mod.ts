import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function mulMod(a: number, b: number, mod: number): number {
  return Number((BigInt(a) * BigInt(b)) % BigInt(mod));
}

function nCrMod(n: number, r: number, mod: number): number {
  if (r < 0 || r > n) return 0;
  if (r > n - r) r = n - r;
  const fact: number[] = new Array(n + 1).fill(1);
  for (let i = 1; i <= n; i++) {
    fact[i] = mulMod(fact[i - 1], i, mod);
  }
  const modPow = (base: number, exp: number): number => {
    let result = 1 % mod;
    let cur = base % mod;
    let e = exp;
    while (e > 0) {
      if (e % 2 === 1) result = mulMod(result, cur, mod);
      cur = mulMod(cur, cur, mod);
      e = Math.floor(e / 2);
    }
    return result;
  };
  const denom = mulMod(fact[r], fact[n - r], mod);
  const invDen = modPow(denom, mod - 2);
  return mulMod(fact[n], invDen, mod);
}`;

const CODE_PYTHON = `def ncr_mod(n: int, r: int, mod: int) -> int:
    if r < 0 or r > n:
        return 0
    if r > n - r:
        r = n - r
    fact = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = (fact[i - 1] * i) % mod

    def mod_pow(base: int, exp: int) -> int:
        result = 1 % mod
        cur = base % mod
        e = exp
        while e > 0:
            if e % 2 == 1:
                result = (result * cur) % mod
            cur = (cur * cur) % mod
            e //= 2
        return result

    inv_den = mod_pow((fact[r] * fact[n - r]) % mod, mod - 2)
    return (fact[n] * inv_den) % mod`;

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
}

func nCrMod(n int, r int, mod int) int {
  if r < 0 || r > n {
    return 0
  }
  if r > n-r {
    r = n - r
  }
  fact := make([]int, n+1)
  fact[0] = 1 % mod
  for i := 1; i <= n; i++ {
    fact[i] = (fact[i-1] * i) % mod
  }
  invDen := modPow((fact[r]*fact[n-r])%mod, mod-2, mod)
  return (fact[n] * invDen) % mod
}`;

function parse(raw: string): { n: number; r: number; mod: number } {
  const parts = raw.split(',').map((p) => p.trim());
  if (parts.length !== 3) {
    throw new InputError('「n, r, mod」の形で入力してください。例: 5, 2, 1000000007');
  }
  const n = parseInteger(parts[0], { name: 'n' });
  const r = parseInteger(parts[1], { name: 'r' });
  const mod = parseInteger(parts[2], { name: 'mod' });
  if (n < 0) throw new InputError('n は 0 以上にしてください。');
  if (r < 0) throw new InputError('r は 0 以上にしてください。');
  if (mod <= 1) throw new InputError('mod は 2 以上の素数にしてください。');
  if (n > 20) throw new InputError('図で追えるように、n は 20 以下にしてください。');
  if (mod > 2000000000) throw new InputError('mod は 2000000000 以下にしてください。');
  return { n, r, mod };
}

function mulMod(a: number, b: number, mod: number): number {
  return Number((BigInt(a) * BigInt(b)) % BigInt(mod));
}

function modPow(base: number, exp: number, mod: number): number {
  let result = 1 % mod;
  let cur = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result = mulMod(result, cur, mod);
    cur = mulMod(cur, cur, mod);
    e = Math.floor(e / 2);
  }
  return result;
}

export const ncrMod: Lesson = {
  id: 'ncr-mod',
  plate: 92,
  title: '二項係数（mod）',
  pattern: 'Factorial + Fermat inverse — 階乗と逆元',
  category: 'math',
  difficulty: 'intermediate',
  summary: 'nCr = n! / (r!(n-r)!) を階乗テーブルとフェルマーの小定理による逆元で mod 上に計算する。',
  tags: ['数学', '組合せ', 'mod', 'フェルマーの小定理'],
  problem:
    '整数 n, r, mod が与えられる（mod は素数）。二項係数 nCr を mod で割った余りを求めよ。r > n のときは 0 とする。',
  inputSpec: 'n, r, mod（カンマ区切り。mod は素数。例: 5, 2, 1000000007）',
  outputSpec: 'nCr mod mod の値',
  constraints: ['0 ≤ n ≤ 20（図示のため）', '0 ≤ r ≤ 20', 'mod は 2 以上の素数', 'r > n のとき答えは 0'],
  applicability: [
    '組合せの数を大きな素数 mod で求めたい',
    '階乗を前計算して複数の nCr を引ける形にしたい',
    'mod が素数なのでフェルマーの小定理 a^(p-2) ≡ a^(-1) が使える',
  ],
  counterexamples: [
    'mod が素数でないとフェルマーの小定理の逆元が使えない（拡張ユークリッドや前計算が必要）',
    'n が非常に大きいと階乗配列がメモリを使う。用途に応じて Lucas の定理などを検討する',
    'r > n の組合せは定義上 0。入力チェックを忘れない',
  ],
  insight:
    '割り算は mod の世界でそのままできないが、mod が素数なら分母 d の逆元は d^(mod-2) mod mod になる。階乗を順に作っておけば nCr は掛け算と逆元 1 回で求まる。',
  pitfalls: [
    'r > n-r のとき r を小さくすると計算が少し楽（対称性）',
    '逆元を求める前に分母も mod を取る',
    'mod が 1 以下だと逆元が定義できない',
  ],
  complexity: { time: 'O(n + log mod)', space: 'O(n)', note: '階乗テーブルの構築が O(n)、逆元の累乗が O(log mod)。' },
  bruteForce: {
    name: 'パスカルの三角形を n 行作る',
    time: 'O(n^2)',
    space: 'O(n^2)（または O(n) で 1 行）',
    description: '組合せを順に足して作れるが、特定の nCr だけ欲しいときは階乗＋逆元の方が素直。',
  },
  defaultInput: '5, 2, 1000000007',
  presets: [
    { label: '基本', input: '5, 2, 1000000007' },
    { label: 'r=0', input: '10, 0, 1000000007' },
    { label: 'n=r', input: '7, 7, 1000000007' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { n, r, mod } = parse(raw);
    const builder = new TraceBuilder();
    const fact: number[] = new Array(n + 1).fill(1);

    const frame = (caption: string, highlight: number) => ({
      arrays: [
        arr(fact, {
          label: 'fact[i] = i! mod p',
          pointers: highlight >= 0 ? [ptr(highlight, 'i')] : [],
          marks: fact
            .map((_, i) => ({ index: i, tone: (i < highlight ? 'done' : i === highlight ? 'active' : 'muted') as 'done' | 'active' | 'muted' }))
            .filter((m) => (highlight >= 0 ? m.index <= highlight : m.index === 0)),
          indexBase: 0 as const,
        }),
      ],
      caption,
    });

    builder.push(5, 'r が範囲外なら 0', frame('初期化', -1), {
      vars: vars(['n', n], ['r', r], ['mod', mod]),
    });

    if (r < 0 || r > n) {
      builder.push(2, `r が範囲外なので答えは 0`, frame('範囲外', -1), {
        vars: vars(['答え', 0, 'done']),
      });
      return builder.done('0');
    }

    const rr = r > n - r ? n - r : r;
    builder.push(7, `対称性で r = ${rr} を使う（計算は同じ）`, frame('r を調整', 0), {
      vars: vars(['r', rr]),
    });

    builder.push(8, 'fact[0] = 1 から階乗テーブルを作る', frame('階乗の初期化', 0), {
      vars: vars(['fact[0]', 1, 'done']),
    });
    for (let i = 1; i <= n; i++) {
      fact[i] = mulMod(fact[i - 1], i, mod);
      builder.push(10, `fact[${i}] = fact[${i - 1}] * ${i} % ${mod} = ${fact[i]}`, frame(`階乗を計算`, i), {
        vars: vars(['i', i], ['fact[i]', fact[i], 'done']),
      });
    }

    const denom = mulMod(fact[rr], fact[n - rr], mod);
    builder.push(23, `分母は fact[${rr}] * fact[${n - rr}] % mod = ${denom}`, frame('分母', n), {
      vars: vars(['fact[r]', fact[rr]], ['fact[n-r]', fact[n - rr]], ['denom', denom]),
    });

    const invDen = modPow(denom, mod - 2, mod);
    builder.push(24, `フェルマーの小定理で逆元 invDen = ${denom}^(mod-2) % mod = ${invDen}`, frame('逆元', n), {
      vars: vars(['invDen', invDen, 'active']),
      detail: 'mod が素数のとき a^(mod-2) ≡ a^(-1) (mod mod)。',
    });

    const ans = mulMod(fact[n], invDen, mod);
    builder.push(25, `nCr = fact[${n}] * invDen % mod = ${ans}`, frame('答え', n), {
      vars: vars(['答え', ans, 'done']),
    });

    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: '5, 2, 1000000007', expect: '10' },
    { label: 'r=0', input: '10, 0, 1000000007', expect: '1' },
    { label: 'n=r', input: '7, 7, 1000000007', expect: '1' },
    { label: 'r>n', input: '3, 5, 1000000007', expect: '0' },
  ],
  related: ['fast-power', 'catalan'],
};

