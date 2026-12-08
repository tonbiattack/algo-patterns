import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i] += 1;
      return digits;
    }
    digits[i] = 0;
  }
  digits.unshift(1);
  return digits;
}`;

const CODE_PYTHON = `def plus_one(digits: list[int]) -> list[int]:
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits`;

const CODE_GO = `func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	return append([]int{1}, digits...)
}`;

function parse(raw: string): number[] {
  const digits = parseNumberList(raw, { name: 'digits', min: 1, max: 100 });
  for (const d of digits) {
    if (!Number.isInteger(d) || d < 0 || d > 9) {
      throw new InputError('各要素は 0〜9 の整数（1 桁）にしてください。');
    }
  }
  if (digits.length > 1 && digits[0] === 0) {
    throw new InputError('先頭は 0 にできません（0 自体を除く）。');
  }
  return digits;
}

function formatDigits(digits: number[]): string {
  return digits.join(' ');
}

export const plusOne: Lesson = {
  id: 'plus-one',
  plate: 181,
  title: 'Plus One',
  pattern: '桁の繰り上がり',
  category: 'math',
  difficulty: 'basic',
  summary:
    '大きな非負整数を桁ごとの配列で表し、末尾から +1 して繰り上がりを処理する。9 の連続は 0 になり、先頭に 1 が立つ。',
  tags: ['array', 'math', 'carry'],
  problem:
    '非負整数を表す配列 digits が与えられる。各要素は上位桁から順の 1 桁（0〜9）で、先頭に余分な 0 はない。この整数に 1 を足した結果を、同じ形式の配列として返せ。',
  inputSpec: 'カンマ区切りの桁配列。例: 1,2,3（整数 123 を表す）',
  outputSpec: "1 を足した後の桁配列をスペース区切りで返す。例: '1 2 4'。",
  constraints: ['1 <= digits.length <= 100', '0 <= digits[i] <= 9', '先頭は 0 ではない（digits が [0] の場合を除く）'],
  applicability: [
    '配列で表された大きな整数に加算したいとき。',
    '末尾からの繰り上がり処理（加算器の考え方）が使えるとき。',
  ],
  counterexamples: [
    '任意の大きな整数同士の加算は桁ごとの一般的な足し算が必要（この問題は +1 固定）。',
    '負数や小数点を含む表現にはこの形をそのまま使えない。',
  ],
  insight:
    '末尾が 9 でなければそこで +1 して終了。9 なら 0 にして左へ繰り上がる。すべて 9（例: 9,9,9）の場合だけ桁が 1 つ増えて 1,0,0,0 になる。',
  pitfalls: [
    '999 のような全桁 9 のケースで先頭に 1 を追加するのを忘れる。',
    '繰り上がりが起きた桁を 0 に戻さず 10 のままにしてしまう。',
    '右端から左へ走査する方向を間違える。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '末尾から見て繰り上がりが続く間だけ進む。結果配列を除き追加メモリは定数。' },
  defaultInput: '1, 2, 3',
  presets: [
    { label: '基本', input: '1, 2, 3' },
    { label: '繰り上がり', input: '1, 2, 9' },
    { label: '全桁9', input: '9, 9, 9' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const digits = parse(raw);
    const t = new TraceBuilder();
    const n = digits.length;

    t.push(2, `末尾（index ${n - 1}）から左へ走査して +1 を処理する。`, {
      arrays: [arr(digits, { label: 'digits', indexBase: 0 })],
    }, {
      vars: vars(['length', n]),
    });

    for (let i = n - 1; i >= 0; i--) {
      t.push(2, `i=${i} を確認する。digits[${i}] = ${digits[i]}。`, {
        arrays: [arr(digits, { label: 'digits', pointers: [{ index: i, label: 'i', tone: 'active' }], marks: [{ index: i, tone: 'active' }], indexBase: 0 })],
      }, {
        vars: vars(['i', i, 'active'], ['digit', digits[i]]),
      });

      if (digits[i] < 9) {
        digits[i] += 1;
        t.push(4, `digits[${i}] は 9 未満なので +1 して ${digits[i]} にする。繰り上がりは発生しない。`, {
          arrays: [arr(digits, { label: 'digits', pointers: [{ index: i, label: 'i', tone: 'done' }], marks: [{ index: i, tone: 'done' }], indexBase: 0 })],
        }, {
          vars: vars(['i', i], ['digits[i]', digits[i], 'done']),
        });
        t.push(5, `結果を返す: ${formatDigits(digits)}`, {
          arrays: [arr(digits, { label: 'digits', marks: [{ index: i, tone: 'done' }], indexBase: 0 })],
        }, {
          vars: vars(['結果', formatDigits(digits), 'done']),
        });
        return t.done(formatDigits(digits));
      }

      digits[i] = 0;
      t.push(7, `digits[${i}] は 9 だったので 0 にして繰り上がりを左へ伝える。`, {
        arrays: [arr(digits, { label: 'digits', pointers: [{ index: i, label: 'i', tone: 'warn' }], marks: [{ index: i, tone: 'warn' }], indexBase: 0 })],
      }, {
        vars: vars(['i', i], ['carry', 'あり', 'warn']),
        detail: '9 + 1 = 10 なのでこの桁は 0、左の桁に +1 する。',
      });
    }

    digits.unshift(1);
    t.push(9, '全桁が 9 だった。先頭に 1 を追加して桁が増える。', {
      arrays: [arr(digits, { label: 'digits', marks: [{ index: 0, tone: 'done' }], indexBase: 0 })],
    }, {
      vars: vars(['length', digits.length], ['結果', formatDigits(digits), 'done']),
    });
    t.push(10, `結果を返す: ${formatDigits(digits)}`, {
      arrays: [arr(digits, { label: 'digits', indexBase: 0 })],
    }, {
      vars: vars(['結果', formatDigits(digits), 'done']),
    });
    return t.done(formatDigits(digits));
  },
  cases: [
    { label: '基本', input: '1, 2, 3', expect: '1 2 4' },
    { label: '末尾が9', input: '1, 2, 9', expect: '1 3 0' },
    { label: '全桁9', input: '9, 9, 9', expect: '1 0 0 0' },
    { label: '0のみ', input: '0', expect: '1' },
  ],
  related: ['rotate-image', 'set-matrix-zeroes'],
};
