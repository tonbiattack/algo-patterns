import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, TraceBuilder, vars } from '../../engine/kit';
import { parseInteger } from '../../engine/parse';

const CODE_TS = `function isHappy(n: number): boolean {
  const seen = new Set<number>();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    let sum = 0;
    let x = n;
    while (x > 0) {
      const d = x % 10;
      sum += d * d;
      x = Math.floor(x / 10);
    }
    n = sum;
  }
  return n === 1;
}`;

const CODE_PYTHON = `def is_happy(n: int) -> bool:
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        total = 0
        x = n
        while x > 0:
            d = x % 10
            total += d * d
            x //= 10
        n = total
    return n == 1`;

const CODE_GO = `func isHappy(n int) bool {
	seen := map[int]bool{}
	for n != 1 && !seen[n] {
		seen[n] = true
		sum := 0
		x := n
		for x > 0 {
			d := x % 10
			sum += d * d
			x /= 10
		}
		n = sum
	}
	return n == 1
}`;

function parse(raw: string): number {
  const n = parseInteger(raw.trim(), { name: 'n', min: 1, max: 2_000_000_000 });
  return n;
}

function digitsOf(n: number): number[] {
  return String(n).split('').map((c) => Number(c));
}

function sumSquares(n: number): number {
  let sum = 0;
  let x = n;
  while (x > 0) {
    const d = x % 10;
    sum += d * d;
    x = Math.floor(x / 10);
  }
  return sum;
}

export const happyNumber: Lesson = {
  id: 'happy-number',
  plate: 180,
  title: 'Happy Number',
  pattern: 'サイクル検出（ハッシュ集合）',
  category: 'math',
  difficulty: 'basic',
  summary:
    '各桁の 2 乗和を繰り返し計算し、1 になればハッピー数。1 以外の値を繰り返したら循環なのでハッピー数ではない。',
  tags: ['math', 'hash-set', 'cycle-detection'],
  problem:
    '正の整数 n が与えられる。各桁の数字を 2 乗して足し合わせる操作を繰り返す。最終的に 1 になれば n はハッピー数である。1 にならず同じ数が繰り返される（循環する）場合はハッピー数ではない。n がハッピー数なら true、そうでなければ false を返せ。',
  inputSpec: '正の整数 n（1 以上）。例: 19',
  outputSpec: "ハッピー数なら 'true'、そうでなければ 'false'。",
  constraints: ['1 <= n <= 2^31 - 1'],
  applicability: [
    '値の変換を繰り返し、終了条件（1 に到達）か循環に入るかを判定したいとき。',
    '訪問済みの値を集合で記録してサイクルを検出できるとき。',
  ],
  counterexamples: [
    '循環検出が不要で、単純に有限回で必ず終わる計算なら集合は不要。',
    '状態数が非常に多く集合が持てない場合はフロイドの循環検出など別手法を検討する。',
  ],
  insight:
    '各桁の 2 乗和は必ず小さな値に落ち着き、1 に到達するか既知の循環（例: 4→16→37→...→4）に入る。訪問済み集合 seen を持てば、同じ値が再び現れた時点で循環と分かる。',
  pitfalls: [
    'seen に追加するのは「これから変換する値 n」。変換後の値だけを見ていると判定がずれる。',
    'n === 1 のときは即座に true。ループ条件の順序に注意する。',
    '桁の取り出しは x % 10 と x / 10 の繰り返しで行える（文字列変換でもよい）。',
  ],
  complexity: { time: 'O(log n)（各ステップで桁数に比例、収束が速い）', space: 'O(log n)', note: '訪問した値の個数ぶん集合を使う。' },
  defaultInput: '19',
  presets: [
    { label: 'ハッピー (19)', input: '19' },
    { label: '非ハッピー (2)', input: '2' },
    { label: '1', input: '1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n0 = parse(raw);
    const t = new TraceBuilder();
    let n = n0;
    const seen = new Set<number>();

    t.push(2, `seen を空の集合で初期化する。n=${n} から開始する。`, {
      arrays: [arr(digitsOf(n), { label: `n=${n} の桁` })],
      maps: [mapOf([], { label: 'seen（訪問済み）' })],
    }, {
      vars: vars(['n', n, 'active']),
    });

    let stepGuard = 0;
    while (n !== 1 && !seen.has(n)) {
      stepGuard++;
      if (stepGuard > 50) {
        // safety guard; should not happen for valid inputs
        break;
      }
      t.push(3, `n=${n} は 1 ではなく未訪問なのでループに入る。`, {
        arrays: [arr(digitsOf(n), { label: `n=${n} の桁` })],
        maps: [mapOf(Array.from(seen).map((v) => [v, 'visited'] as [number, string]), { label: 'seen（訪問済み）' })],
      }, {
        vars: vars(['n', n, 'active'], ['seen.size', seen.size]),
      });

      seen.add(n);
      const before = n;
      const next = sumSquares(n);
      const digits = digitsOf(before);
      const terms = digits.map((d) => `${d}^2`).join('+');
      const values = digits.map((d) => d * d);

      t.push(4, `seen に ${before} を追加する。`, {
        arrays: [arr(digits, { label: `n=${before} の桁` })],
        maps: [mapOf(Array.from(seen).map((v) => [v, v === before ? '今追加' : 'visited'] as [number, string]), { label: 'seen（訪問済み）' })],
      }, {
        vars: vars(['追加', before]),
      });

      t.push(9, `各桁の 2 乗和を計算する: ${terms} = ${values.join('+')} = ${next}。`, {
        arrays: [
          arr(digits, { label: `n=${before} の桁` }),
          arr(values, { label: '各桁の 2 乗' }),
        ],
        maps: [mapOf(Array.from(seen).map((v) => [v, 'visited'] as [number, string]), { label: 'seen（訪問済み）' })],
      }, {
        vars: vars(['n', before], ['次の値', next, 'compare']),
        detail: `${before} → ${next}`,
      });

      n = next;
      t.push(12, `n を ${next} に更新する。`, {
        arrays: [arr(digitsOf(n), { label: `n=${n} の桁` })],
        maps: [mapOf(Array.from(seen).map((v) => [v, 'visited'] as [number, string]), { label: 'seen（訪問済み）' })],
      }, {
        vars: vars(['n', n, 'active']),
      });
    }

    if (n === 1) {
      t.push(14, 'n が 1 になった。ハッピー数なので true を返す。', {
        arrays: [arr([1], { label: 'n' })],
        maps: [mapOf(Array.from(seen).map((v) => [v, 'visited'] as [number, string]), { label: 'seen（訪問済み）' })],
      }, {
        vars: vars(['n', 1, 'done'], ['結果', 'true', 'done']),
      });
      return t.done('true');
    }

    t.push(14, `n=${n} はすでに seen にある。循環に入ったので false を返す。`, {
      arrays: [arr(digitsOf(n), { label: `n=${n} の桁` })],
      maps: [mapOf(Array.from(seen).map((v) => [v, v === n ? '再訪' : 'visited'] as [number, string]), { label: 'seen（訪問済み）' })],
    }, {
      vars: vars(['n', n, 'warn'], ['結果', 'false', 'warn']),
      detail: `${n} を再び訪問したため、1 には到達しない。`,
    });
    return t.done('false');
  },
  cases: [
    { label: '例: 19 はハッピー', input: '19', expect: 'true' },
    { label: '例: 2 は非ハッピー', input: '2', expect: 'false' },
    { label: '境界: 1', input: '1', expect: 'true' },
    { label: '7 はハッピー', input: '7', expect: 'true' },
  ],
  related: ['gcd-euclid', 'fast-power'],
};
