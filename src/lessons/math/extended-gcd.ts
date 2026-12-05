import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';
import type { Lesson } from '../../engine/lesson';

const CODE_TS = `function extendedGcd(a: number, b: number): [number, number, number] {
  let oldR = a;
  let r = b;
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;
  while (r !== 0) {
    const q = Math.floor(oldR / r);
    const nextR = oldR - q * r;
    oldR = r;
    r = nextR;
    const nextS = oldS - q * s;
    oldS = s;
    s = nextS;
    const nextT = oldT - q * t;
    oldT = t;
    t = nextT;
  }
  return [oldR, oldS, oldT];
}`;

const CODE_PYTHON = `def extended_gcd(a, b):
    old_r, r = a, b
    old_s, s = 1, 0
    old_t, t = 0, 1
    while r != 0:
        q = old_r // r
        next_r = old_r - q * r
        old_r, r = r, next_r
        next_s = old_s - q * s
        old_s, s = s, next_s
        next_t = old_t - q * t
        old_t, t = t, next_t
    return [old_r, old_s, old_t]`;

const CODE_GO = `func extendedGcd(a, b int) []int {
	oldR, r := a, b
	oldS, s := 1, 0
	oldT, t := 0, 1
	for r != 0 {
		q := oldR / r
		nextR := oldR - q*r
		oldR, r = r, nextR
		nextS := oldS - q*s
		oldS, s = s, nextS
		nextT := oldT - q*t
		oldT, t = t, nextT
	}
	return []int{oldR, oldS, oldT}
}`;

function parse(raw: string): { a: number; b: number } {
  const parts = raw.split(/[,|\s]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length !== 2) {
    throw new InputError('入力は「a, b」の 2 つの整数で指定してください');
  }
  const a = parseInteger(parts[0], { min: 0, max: 1_000_000_000, name: 'a' });
  const b = parseInteger(parts[1], { min: 0, max: 1_000_000_000, name: 'b' });
  if (a === 0 && b === 0) {
    throw new InputError('a と b が両方 0 のとき解は定義されないため、どちらかは 1 以上にしてください');
  }
  return { a, b };
}

function run(raw: string) {
  const { a, b } = parse(raw);
  let oldR = a;
  let r = b;
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;
  const tBuilder = new TraceBuilder();

  tBuilder.push(2, `r の組を初期化: oldR=${oldR}, r=${r}`, {
    arrays: [arr([oldR, r], { label: 'r (oldR, r)', pointers: [ptr(0, 'oldR'), ptr(1, 'r')] })],
  }, {
    vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t]),
  });
  tBuilder.push(4, `x の係数を初期化: oldS=${oldS}, s=${s}`, {
    arrays: [arr([oldS, s], { label: 's (oldS, s)', pointers: [ptr(0, 'oldS'), ptr(1, 's')] })],
  }, {
    vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t]),
  });
  tBuilder.push(6, `y の係数を初期化: oldT=${oldT}, t=${t}`, {
    arrays: [arr([oldT, t], { label: 't (oldT, t)', pointers: [ptr(0, 'oldT'), ptr(1, 't')] })],
  }, {
    vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t]),
  });

  while (r !== 0) {
    tBuilder.push(8, `r=${r} は 0 ではないので続行します`, {
      arrays: [arr([oldR, r], { label: 'r (oldR, r)', pointers: [ptr(0, 'oldR'), ptr(1, 'r')] })],
    }, {
      vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t]),
    });
    const q = Math.floor(oldR / r);
    tBuilder.push(9, `q = floor(oldR / r) = floor(${oldR} / ${r}) = ${q}`, {
      arrays: [arr([oldR, r, q], { label: 'oldR, r, q', pointers: [ptr(0, 'oldR'), ptr(1, 'r'), ptr(2, 'q', 'compare')] })],
    }, {
      vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t], ['q', q]),
    });
    const nextR = oldR - q * r;
    tBuilder.push(10, `nextR = oldR - q*r = ${oldR} - ${q}*${r} = ${nextR}`, {
      arrays: [arr([oldR, r, nextR], { label: 'oldR, r, nextR', pointers: [ptr(0, 'oldR'), ptr(1, 'r'), ptr(2, 'nextR', 'compare')] })],
    }, {
      vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t], ['q', q], ['nextR', nextR]),
    });
    oldR = r;
    r = nextR;
    tBuilder.push(11, `r を更新: oldR=${oldR}, r=${r}`, {
      arrays: [arr([oldR, r], { label: 'r (oldR, r)', pointers: [ptr(0, 'oldR', 'active'), ptr(1, 'r', 'active')] })],
    }, {
      vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t], ['q', q]),
    });
    const nextS = oldS - q * s;
    oldS = s;
    s = nextS;
    tBuilder.push(14, `s を更新: oldS=${oldS}, s=${s}（x の係数）`, {
      arrays: [arr([oldS, s], { label: 's (oldS, s)', pointers: [ptr(0, 'oldS', 'active'), ptr(1, 's', 'active')] })],
    }, {
      vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t], ['q', q]),
    });
    const nextT = oldT - q * t;
    oldT = t;
    t = nextT;
    tBuilder.push(17, `t を更新: oldT=${oldT}, t=${t}（y の係数）`, {
      arrays: [arr([oldT, t], { label: 't (oldT, t)', pointers: [ptr(0, 'oldT', 'active'), ptr(1, 't', 'active')] })],
    }, {
      vars: vars(['oldR', oldR], ['r', r], ['oldS', oldS], ['s', s], ['oldT', oldT], ['t', t], ['q', q]),
    });
  }

  tBuilder.push(20, `r が 0。g=${oldR}, x=${oldS}, y=${oldT}（${a}*${oldS} + ${b}*${oldT} = ${oldR}）`, {
    arrays: [arr([oldR, oldS, oldT], { label: 'result (g, x, y)', pointers: [ptr(0, 'g', 'done'), ptr(1, 'x'), ptr(2, 'y')] })],
  }, {
    vars: vars(['g', oldR, 'done'], ['x', oldS], ['y', oldT]),
    detail: '拡張ユークリッド互除法: a*x + b*y = gcd(a,b) を満たす (g,x,y) を返す',
  });
  return tBuilder.done(`[${oldR}, ${oldS}, ${oldT}]`);
}

export const extendedGcd: Lesson = {
  id: 'extended-gcd',
  plate: 89,
  title: '拡張ユークリッド互除法（ax+by=gcd）',
  pattern: '数学・数論',
  category: 'math',
  difficulty: 'intermediate',
  summary:
    'ユークリッドの互除法に係数の更新を加え、gcd(a,b) だけでなく a*x + b*y = gcd(a,b) を満たす整数 x, y を同時に求めます。',
  tags: ['math', 'gcd', 'extended-euclid', 'number-theory'],
  problem:
    '0 以上の整数 a, b（両方同時に 0 ではない）が与えられます。g = gcd(a,b) と、a*x + b*y = g を満たす整数 x, y を求め、[g, x, y] を返してください。x, y は負になることもあります（解は一意ではありませんが、このアルゴリズムが返す係数を採用します）。',
  inputSpec: 'a, b（カンマ区切りの整数 2 つ）。a>=0, b>=0, a と b の少なくとも一方は 1 以上。各値は 10^9 以下。',
  outputSpec: '[g, x, y]（g=gcd(a,b)、a*x+b*y=g を満たす整数係数）。',
  constraints: ['0 <= a, b <= 10^9', 'a と b の両方が 0 になることはない', '係数 x, y は符号付き整数（負になり得る）'],
  applicability: [
    '一次不定方程式 a*x + b*y = c が解を持つか（gcd(a,b) が c を割るか）と一組の解を求めたいとき',
    'mod 逆元（a*x ≡ 1 (mod m)、gcd(a,m)=1 のとき x が逆元）を求めるとき',
    '中国剰余定理や合同式の解法の部品として使うとき',
  ],
  counterexamples: [
    '単に gcd だけが欲しいなら通常のユークリッド互除法の方が簡単',
    'a と b が両方 0 のときは定義されない',
    'mod 逆元は gcd(a,m) が 1 のときだけ存在する（1 でなければ逆元なし）',
  ],
  insight:
    '通常の互除法で r = oldR - q*r と更新するのと同じ形で、係数も s = oldS - q*s, t = oldT - q*t と更新すると、不変条件 a*oldS + b*oldT = oldR が常に保たれます。r が 0 になった時点で oldR が gcd となり、そのときの (oldS, oldT) が求める係数です。',
  pitfalls: [
    '商 q は floor(oldR/r)（整数除算）。言語によって負数の剰余・除算仕様が違うので、非負入力に正規化する',
    '初期値は (oldS,s,oldT,t)=(1,0,0,1) で、a*1+b*0=a, a*0+b*1=b を表す',
    '返す解は一意ではない。(x + k*b/g, y - k*a/g) も同じ式を満たす',
  ],
  complexity: { time: 'O(log min(a,b))', space: 'O(1)' },
  defaultInput: '30, 12',
  presets: [
    { label: '基本', input: '30, 12' },
    { label: '互いに素', input: '17, 31' },
    { label: '片方が0', input: '0, 5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '30, 12', expect: '[6, 1, -2]' },
    { label: '互いに素', input: '17, 31', expect: '[1, 11, -6]' },
    { label: '片方が0', input: '0, 5', expect: '[5, 0, 1]' },
    { label: '同じ値', input: '7, 7', expect: '[7, 0, 1]' },
  ],
  related: ['gcd-euclid', 'fast-power'],
};
