import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Lesson } from '../../engine/lesson';

const CODE_TS = `function gcd(a: number, b: number): number {
  while (b !== 0) {
    const r = a % b;
    a = b;
    b = r;
  }
  return a;
}`;

const CODE_PYTHON = `def gcd(a, b):
    while b != 0:
        r = a % b
        a = b
        b = r
    return a`;

const CODE_GO = `func gcd(a, b int) int {
	for b != 0 {
		r := a % b
		a = b
		b = r
	}
	return a
}`;

function parse(raw: string): { a: number; b: number } {
  const parts = raw.split(/[,|\s]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length !== 2) {
    throw new InputError('入力は「a, b」の 2 つの整数で指定してください');
  }
  const a = parseInteger(parts[0], { min: 0, max: 1_000_000_000, name: 'a' });
  const b = parseInteger(parts[1], { min: 0, max: 1_000_000_000, name: 'b' });
  if (a === 0 && b === 0) {
    throw new InputError('a と b が両方 0 のとき gcd は定義されないため、どちらかは 1 以上にしてください');
  }
  return { a, b };
}

function run(raw: string) {
  let { a, b } = parse(raw);
  const t = new TraceBuilder();
  t.push(2, `a=${a}, b=${b} から開始します`, {
    arrays: [arr([a, b], { label: 'pair (a, b)', pointers: [ptr(0, 'a'), ptr(1, 'b')] })],
  }, {
    vars: vars(['a', a], ['b', b]),
  });
  while (b !== 0) {
    t.push(2, `b=${b} は 0 ではないのでループを続けます`, {
      arrays: [arr([a, b], { label: 'pair (a, b)', pointers: [ptr(0, 'a'), ptr(1, 'b')] })],
    }, {
      vars: vars(['a', a], ['b', b]),
    });
    const r = a % b;
    t.push(3, `r = a % b = ${a} % ${b} = ${r}`, {
      arrays: [arr([a, b, r], { label: 'a, b, r', pointers: [ptr(0, 'a'), ptr(1, 'b'), ptr(2, 'r', 'compare')] })],
    }, {
      vars: vars(['a', a], ['b', b], ['r', r]),
    });
    a = b;
    t.push(4, `a を b の値 ${b} に更新します`, {
      arrays: [arr([a, b, r], { label: 'a, b, r', pointers: [ptr(0, 'a', 'active'), ptr(1, 'b'), ptr(2, 'r')] })],
    }, {
      vars: vars(['a', a], ['b', b], ['r', r]),
    });
    b = r;
    t.push(5, `b を r の値 ${r} に更新します`, {
      arrays: [arr([a, b], { label: 'pair (a, b)', pointers: [ptr(0, 'a'), ptr(1, 'b', 'active')] })],
    }, {
      vars: vars(['a', a], ['b', b]),
    });
  }
  t.push(7, `b が 0 になったので gcd = ${a} を返します`, {
    arrays: [arr([a, b], { label: 'pair (a, b)', pointers: [ptr(0, 'a', 'done'), ptr(1, 'b')] })],
  }, {
    vars: vars(['a', a, 'done'], ['b', b]),
    detail: 'ユークリッドの互除法: gcd(a,b)=gcd(b,a mod b) を繰り返すと最後の非零の a が最大公約数になる',
  });
  return t.done(String(a));
}

export const gcdEuclid: Lesson = {
  id: 'gcd-euclid',
  plate: 88,
  title: 'ユークリッドの互除法',
  pattern: '数学・数論',
  category: 'math',
  difficulty: 'basic',
  summary:
    '2 つの整数 a, b の最大公約数を、gcd(a,b)=gcd(b,a mod b) の性質で余りが 0 になるまで繰り返して求めます。',
  tags: ['math', 'gcd', 'euclid'],
  problem:
    '0 以上の整数 a, b（両方同時に 0 ではない）が与えられます。a と b の最大公約数 gcd(a,b) を返してください。負の数は扱いません（符号付きが必要なら絶対値を取ってから適用します）。',
  inputSpec: 'a, b（カンマ区切りの整数 2 つ）。a>=0, b>=0, a と b の少なくとも一方は 1 以上。各値は 10^9 以下。',
  outputSpec: '最大公約数（整数 1 つ）。',
  constraints: ['0 <= a, b <= 10^9', 'a と b の両方が 0 になることはない', '負数は入力しない（必要なら絶対値化してから使う）'],
  applicability: [
    '2 数の最大公約数・約分・最小公倍数 lcm(a,b)=a/gcd(a,b)*b を求めたいとき',
    '分数の正規化や、格子点・周期の問題で共通の割り幅を知りたいとき',
    '拡張ユークリッド互除法（一次不定方程式）の土台として使うとき',
  ],
  counterexamples: [
    '3 個以上の数の同時な性質を一度に求めたいときは、2 個ずつ畳み込むか別手法が必要',
    '素因数分解そのものが必要なときは gcd だけでは足りない',
  ],
  insight:
    'a を b で割った余り r について、a と b の公約数は b と r の公約数と完全に一致します。だから gcd(a,b)=gcd(b,a mod b) が成り立ち、b が 0 になった時点の a が答えです。値は急速に小さくなり、割り算の回数は高々 O(log min(a,b)) 回です。',
  pitfalls: [
    'a と b が両方 0 のときは gcd が定義されないので入力として弾く',
    'b が 0 のときに剰余を取ると 0 除算になる。while の条件で防ぐ',
    '負数を許す言語実装では剰余の符号が言語依存になり得る。非負に正規化してから渡す',
  ],
  complexity: { time: 'O(log min(a,b))', space: 'O(1)' },
  defaultInput: '48, 18',
  presets: [
    { label: '基本', input: '48, 18' },
    { label: '互いに素', input: '17, 31' },
    { label: '片方が0', input: '0, 42' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '48, 18', expect: '6' },
    { label: '互いに素', input: '17, 31', expect: '1' },
    { label: '片方が0', input: '0, 42', expect: '42' },
    { label: '同じ値', input: '7, 7', expect: '7' },
  ],
  related: ['extended-gcd', 'sieve-primes'],
};
