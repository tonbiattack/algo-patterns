import { arr, TraceBuilder, vars } from '../../engine/kit';
import { parseInteger } from '../../engine/parse';
import type { Lesson } from '../../engine/lesson';

const CODE_TS = `function sievePrimes(n: number): number[] {
  if (n < 2) return [];
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;
  for (let p = 2; p * p <= n; p++) {
    if (!isPrime[p]) continue;
    for (let x = p * p; x <= n; x += p) {
      isPrime[x] = false;
    }
  }
  const primes: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) primes.push(i);
  }
  return primes;
}`;

const CODE_PYTHON = `def sieve_primes(n):
    if n < 2:
        return []
    is_prime = [True] * (n + 1)
    is_prime[0] = False
    is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            x = p * p
            while x <= n:
                is_prime[x] = False
                x += p
        p += 1
    primes = []
    for i in range(2, n + 1):
        if is_prime[i]:
            primes.append(i)
    return primes`;

const CODE_GO = `func sievePrimes(n int) []int {
	if n < 2 {
		return []int{}
	}
	isPrime := make([]bool, n+1)
	for i := 2; i <= n; i++ {
		isPrime[i] = true
	}
	for p := 2; p*p <= n; p++ {
		if !isPrime[p] {
			continue
		}
		for x := p * p; x <= n; x += p {
			isPrime[x] = false
		}
	}
	primes := []int{}
	for i := 2; i <= n; i++ {
		if isPrime[i] {
			primes = append(primes, i)
		}
	}
	return primes
}`;

function parse(raw: string): number {
  return parseInteger(raw.trim(), { min: 0, max: 200, name: 'n' });
}

function primeFlagsToArray(isPrime: boolean[]): number[] {
  const res: number[] = [];
  for (let i = 2; i < isPrime.length; i++) {
    if (isPrime[i]) res.push(i);
  }
  return res;
}

function run(raw: string) {
  const n = parse(raw);
  const t = new TraceBuilder();

  if (n < 2) {
    t.push(2, `n=${n} は 2 未満なので素数はありません`, {
      arrays: [arr([n], { label: 'n' })],
    }, {
      vars: vars(['n', n]),
      detail: '素数は 2 以上の整数なので、n<2 なら空配列を返す',
    });
    return t.done('[]');
  }

  const isPrime = new Array<boolean>(n + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;
  t.push(5, `isPrime[0..${n}] を true で初期化し、0 と 1 を false にします`, {
    arrays: [arr(isPrime.map((v) => (v ? 1 : 0)), { label: 'isPrime (0/1)', indexBase: 0 })],
  }, {
    vars: vars(['n', n]),
    detail: '0 と 1 は素数ではない',
  });

  for (let p = 2; p * p <= n; p++) {
    t.push(6, `p=${p} を調べます（p*p=${p * p} <= ${n}）`, {
      arrays: [
        arr(isPrime.map((v) => (v ? 1 : 0)), {
          label: 'isPrime (0/1)',
          indexBase: 0,
          pointers: [{ index: p, label: 'p', tone: 'active' as const }],
        }),
      ],
    }, {
      vars: vars(['p', p], ['limit', n]),
    });
    if (!isPrime[p]) {
      t.push(7, `p=${p} はすでに合成数なのでスキップします`, {
        arrays: [
          arr(isPrime.map((v) => (v ? 1 : 0)), {
            label: 'isPrime (0/1)',
            indexBase: 0,
            pointers: [{ index: p, label: 'p', tone: 'compare' as const }],
          }),
        ],
      }, {
        vars: vars(['p', p]),
      });
      continue;
    }
    for (let x = p * p; x <= n; x += p) {
      const before = isPrime[x];
      isPrime[x] = false;
      t.push(8, `p=${p} の倍数 ${x} を合成数にします${before ? '' : '（すでに false）'}`, {
        arrays: [
          arr(isPrime.map((v) => (v ? 1 : 0)), {
            label: 'isPrime (0/1)',
            indexBase: 0,
            pointers: [
              { index: p, label: 'p', tone: 'active' as const },
              { index: x, label: 'x', tone: 'warn' as const },
            ],
          }),
        ],
      }, {
        vars: vars(['p', p], ['x', x]),
      });
    }
  }

  const primes = primeFlagsToArray(isPrime);
  t.push(14, `2 から ${n} までで true の値を集めます`, {
    arrays: [arr(primes, { label: 'primes', indexBase: 0 })],
  }, {
    vars: vars(['count', primes.length]),
    detail: `素数は ${primes.length} 個: [${primes.join(', ')}]`,
  });
  t.push(17, `素数リストを返します`, {
    arrays: [arr(primes, { label: 'primes', indexBase: 0 })],
  }, {
    vars: vars(['count', primes.length]),
  });
  return t.done(`[${primes.join(', ')}]`);
}

export const sievePrimes: Lesson = {
  id: 'sieve-primes',
  plate: 90,
  title: 'エラトステネスの篩',
  pattern: '数学・数論',
  category: 'math',
  difficulty: 'basic',
  summary:
    '2 から n までの整数を並べ、見つかった素数 p の倍数を順に消していくことで、n 以下の素数をまとめて列挙します。',
  tags: ['math', 'prime', 'sieve', 'number-theory'],
  problem:
    '整数 n（0 <= n <= 200）が与えられます。2 以上 n 以下の素数を小さい順にすべて列挙して配列で返してください。n が 2 未満なら空配列を返します。',
  inputSpec: 'n（整数 1 つ）。0 <= n <= 200（トレースの見やすさと計算量のため上限 200）。',
  outputSpec: 'n 以下の素数を小さい順に並べた配列。例: n=20 -> [2, 3, 5, 7, 11, 13, 17, 19]',
  constraints: ['0 <= n <= 200', '出力は昇順の素数配列', 'n < 2 のときは空配列 []'],
  applicability: [
    'ある上限 n 以下の素数をすべて必要とする（判定を 1 個ずつ繰り返すより効率的）とき',
    '素因数分解や約数系の前処理として素数表を作りたいとき',
    '競技プログラミングで素数一覧を前計算したいとき',
  ],
  counterexamples: [
    'n が非常に大きい（10^7 超など）と配列が大きくなりメモリ・時間が厳しい（区間篩などが必要）',
    '「この 1 個の数が素数か」だけ知りたいなら試し割りや Miller-Rabin の方が適する場合がある',
    '上限が不明で逐次に素数判定したいだけなら篩の前提が合わない',
  ],
  insight:
    '素数 p が見つかったとき、2p, 3p, ... は合成数なので消してよい。さらに p*p 未満の合成数はより小さい素因数ですでに消えているため、消し始めは p*p からで十分です。外側ループも p*p <= n の範囲だけ回せば、残った true が素数になります。',
  pitfalls: [
    '0 と 1 を素数として扱わないよう最初に false にする',
    '消し始めを 2*p からにしても正しいが、p*p から始める方が無駄が少ない',
    '外側ループの条件は p*p <= n（p <= sqrt(n) と同値）。p <= n まで回すと無駄が多い',
    'n < 2 の境界（0,1）で空配列を返すことを忘れない',
  ],
  complexity: { time: 'O(n log log n)', space: 'O(n)' },
  defaultInput: '30',
  presets: [
    { label: '基本', input: '30' },
    { label: '小さい境界', input: '1' },
    { label: 'ちょうど2', input: '2' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '30', expect: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]' },
    { label: '小さい境界', input: '1', expect: '[]' },
    { label: 'ちょうど2', input: '2', expect: '[2]' },
    { label: '20まで', input: '20', expect: '[2, 3, 5, 7, 11, 13, 17, 19]' },
  ],
  related: ['gcd-euclid', 'fast-power'],
};
