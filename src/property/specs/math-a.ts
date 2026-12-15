import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText } from '../helpers';

function gcdOf(a: number, b: number): number {
  let x = a;
  let y = b;
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function modPow(base: number, exp: number, mod: number): number {
  let result = 1 % mod;
  let b = base % mod;
  let e = exp;
  while (e > 0) {
    if (e & 1) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1;
  }
  return result;
}

function binom(n: number, r: number): bigint {
  if (r < 0 || r > n) return 0n;
  let acc = 1n;
  for (let i = 1; i <= r; i += 1) {
    acc = (acc * BigInt(n - r + i)) / BigInt(i);
  }
  return acc;
}

function catalanOf(n: number): bigint {
  return binom(2 * n, n) / BigInt(n + 1);
}

function fibOf(n: number): number {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i += 1) {
    const t = a + b;
    a = b;
    b = t;
  }
  return a;
}

const MOD = 1000000007;

export const mathA: PropertySpec[] = [
  {
    id: 'gcd-euclid',
    property: '結果は両方を割り切り、最大の公約数と一致する',
    raw: mapToText(
      fc
        .tuple(fc.integer({ min: 0, max: 60 }), fc.integer({ min: 0, max: 60 }))
        .filter(([a, b]) => a !== 0 || b !== 0),
      ([a, b]) => `${a}, ${b}`,
    ),
    check: ({ actual, args }) => {
      const [a, b] = args as [number, number];
      assertEqual(actual, gcdOf(a, b), 'gcd');
    },
  },
  {
    id: 'extended-gcd',
    property: 'x*a + y*b = gcd(a, b) を満たす',
    raw: mapToText(
      fc.tuple(fc.integer({ min: 0, max: 60 }), fc.integer({ min: 1, max: 60 })),
      ([a, b]) => `${a}, ${b}`,
    ),
    check: ({ actual, args }) => {
      const [a, b] = args as [number, number];
      const [g, x, y] = actual as number[];
      assertEqual(g, gcdOf(a, b), 'gcd');
      assertTrue(Array.isArray(actual) && actual.length === 3, '3 要素でない');
      assertTrue(x * a + y * b === g, `${x}*${a} + ${y}*${b} != ${g}`);
    },
  },
  {
    id: 'sieve-primes',
    property: 'n 以下の素数を昇順にすべて返す',
    raw: mapToText(fc.integer({ min: 0, max: 60 }), (n) => String(n)),
    check: ({ actual, raw }) => {
      const n = Number(raw.trim());
      const expected: number[] = [];
      for (let value = 2; value <= n; value += 1) {
        let prime = true;
        for (let d = 2; d * d <= value; d += 1) {
          if (value % d === 0) {
            prime = false;
            break;
          }
        }
        if (prime) expected.push(value);
      }
      assertEqual(actual, expected, 'primes');
    },
  },
  {
    id: 'fast-power',
    property: 'base^exp mod modulus に一致する',
    raw: mapToText(
      fc.tuple(
        fc.integer({ min: 0, max: 20 }),
        fc.integer({ min: 0, max: 15 }),
        fc.integer({ min: 1, max: 40 }),
      ),
      ([base, exp, mod]) => `${base}, ${exp}, ${mod}`,
    ),
    check: ({ actual, args }) => {
      const [base, exp, mod] = args as [number, number, number];
      assertEqual(actual, modPow(base, exp, mod), 'pow');
    },
  },
  {
    id: 'ncr-mod',
    property: 'C(n, r) mod M に一致する（r > n は 0）',
    raw: fc
      .tuple(fc.integer({ min: 0, max: 12 }), fc.integer({ min: 0, max: 14 }))
      .chain(([n, r]) => fc.constant(`${n}, ${r}, ${MOD}`)),
    check: ({ actual, raw }) => {
      const [n, r] = raw.split(',').map(Number);
      assertEqual(actual, Number(binom(n, r) % BigInt(MOD)), 'nCrMod');
    },
  },
  {
    id: 'catalan',
    property: 'n 番目のカタラン数に一致する',
    raw: mapToText(fc.integer({ min: 0, max: 10 }), (n) => String(n)),
    check: ({ actual, raw }) => {
      const n = Number(raw.trim());
      assertEqual(actual, Number(catalanOf(n)), 'catalan');
    },
  },
  {
    id: 'matrix-power-fib',
    property: 'F(n)（F(0)=0, F(1)=1）に一致する',
    raw: mapToText(fc.integer({ min: 0, max: 20 }), (n) => String(n)),
    check: ({ actual, raw }) => {
      const n = Number(raw.trim());
      assertEqual(actual, fibOf(n), 'fib');
    },
  },
];
