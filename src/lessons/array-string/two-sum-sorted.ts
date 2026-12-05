import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface TwoSumSortedInput {
  nums: number[];
  target: number;
}

function parse(raw: string): TwoSumSortedInput {
  const [listPart, targetPart] = raw.split('|');
  if (targetPart === undefined) {
    throw new InputError('入力は「ソート済み数列 | 目標値」の形式です（例: 2, 7, 11, 15 | 9）。');
  }
  const nums = parseNumberList(listPart, { min: 2, max: 12, name: '数列' });
  for (let i = 1; i < nums.length; i++) {
    if (nums[i - 1] > nums[i]) {
      throw new InputError('数列は昇順に並べてください（例: 2, 7, 11, 15）。');
    }
  }
  return { nums, target: parseInteger(targetPart, { name: '目標値' }) };
}

function run(raw: string): Trace {
  const { nums, target } = parse(raw);
  const t = new TraceBuilder();
  let left = 0;
  let right = nums.length - 1;

  const frame = (l: number | null, r: number | null, found: number[] = []) => ({
    arrays: [
      arr(nums, {
        label: 'nums（昇順）',
        pointers: [
          ...(l === null ? [] : [ptr(l, 'left', 'active')]),
          ...(r === null ? [] : [ptr(r, 'right', 'active')]),
        ],
        marks: [
          ...(l === null ? [] : [{ index: l, tone: 'active' as const }]),
          ...(r === null || r === l ? [] : [{ index: r, tone: 'active' as const }]),
          ...found.map((index) => ({ index, tone: 'done' as const })),
        ],
      }),
    ],
  });

  t.push(2, 'left を先頭、right を末尾に置く。両端から和を確かめる。', frame(left, right), {
    vars: vars(['left', left], ['right', right], ['target', target]),
  });

  while (left < right) {
    const sum = nums[left] + nums[right];
    t.push(
      5,
      'nums[' + String(left) + '] + nums[' + String(right) + '] = ' + String(nums[left]) + ' + ' + String(nums[right]) + ' = ' + String(sum) + ' を計算する。',
      frame(left, right),
      { vars: vars(['left', left], ['right', right], ['sum', sum, 'compare']) },
    );

    if (sum === target) {
      t.push(
        7,
        '和が ' + String(target) + ' に一致した。位置 ' + String(left) + ' と ' + String(right) + ' が答え。',
        frame(left, right, [left, right]),
        { vars: vars(['left', left, 'done'], ['right', right, 'done'], ['sum', sum, 'done']) },
      );
      return t.done(String(left) + ', ' + String(right));
    }

    if (sum < target) {
      t.push(
        10,
        '和 ' + String(sum) + ' は目標 ' + String(target) + ' より小さい。left を右へ進めて和を大きくする。',
        frame(left, right),
        { vars: vars(['sum', sum, 'warn'], ['left', left], ['判断', 'left++', 'warn']) },
      );
      left += 1;
      t.push(11, 'left を ' + String(left) + ' に進めた。right はまだ動かさない。', frame(left, right), {
        vars: vars(['left', left, 'active'], ['right', right]),
      });
    } else {
      t.push(
        13,
        '和 ' + String(sum) + ' は目標 ' + String(target) + ' より大きい。right を左へ戻して和を小さくする。',
        frame(left, right),
        { vars: vars(['sum', sum, 'warn'], ['right', right], ['判断', 'right--', 'warn']) },
      );
      right -= 1;
      t.push(14, 'right を ' + String(right) + ' に戻した。left はまだ動かさない。', frame(left, right), {
        vars: vars(['left', left], ['right', right, 'active']),
      });
    }
  }

  t.push(18, 'left と right が交差した。目標値になる組は存在しない。', frame(null, null), {
    vars: vars(['答え', '[-1]', 'warn']),
  });
  return t.done('[-1]');
}

export const twoSumSorted: Lesson = {
  id: 'two-sum-sorted',
  plate: 3,
  title: 'ソート済み配列の 2 数の和',
  pattern: 'Two Pointers — 両端から絞る',
  category: 'array-string',
  difficulty: 'basic',
  summary: '昇順の性質を使い、和が小さければ左を進め、大きければ右を戻して 1 回で探す。',
  tags: ['Two Pointers', 'ソート済み', 'ペア'],
  problem:
    '番号順に並んだ棚から、合計がちょうど目標値になる 2 冊を選びたい。棚はすでに番号の小さい順に並んでいる。\n\n昇順にソートされた整数列 nums と目標値 target が与えられたとき、nums[left] + nums[right] = target を満たす添字の組を 1 つ返せ。見つからなければ [-1] を返す。',
  inputSpec: 'カンマ区切りの昇順整数列と、区切り「|」の後に目標値を書く。例: 2, 7, 11, 15 | 9',
  outputSpec: '見つかった 2 つの添字を "left, right" の形で返す。見つからなければ "[-1]"（配列）。',
  constraints: ['2 ≤ nums.length ≤ 10,000', 'nums は昇順にソート済み', '同じ要素を 2 回使わない'],
  applicability: [
    '配列がソート済みで、2 要素の和を探したい。',
    '追加メモリを O(1) に抑えたい。',
    '和の大小に応じてポインタを動かす根拠がある。',
  ],
  counterexamples: [
    '配列がソートされていないなら、先にソートするか Hash Map で補数を探す。',
    '組をすべて列挙したいなら、見つけた後もポインタを進める処理が必要になる。',
  ],
  insight:
    '左端を大きくすると和は増え、右端を小さくすると和は減る。昇順という性質があるので、今の和が小さすぎるときに右端を動かしても意味がなく、左端だけを進めればよい。逆も同じで、毎回どちらか一方を確実に絞れる。',
  pitfalls: [
    '配列がソートされていないのにこの方法を使うと、捨てた側に答えが残ることがある。',
    'left と right が同じ位置を指したら終了。1 つの要素を 2 回使ってはいけない。',
    '和の比較は 1 回で済むので、同じ組を何度も計算しない。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: 'left は右へ、right は左へしか動かず、全体で高々 n 回進む。' },
  bruteForce: {
    name: '二重ループで全ペアを調べる',
    time: 'O(n²)',
    space: 'O(1)',
    description: 'すべての組を試せば確実だが、ソート済みという情報を使っていない。',
  },
  defaultInput: '2, 7, 11, 15 | 9',
  presets: [
    { label: '基本', input: '2, 7, 11, 15 | 9' },
    { label: '末尾で一致', input: '1, 2, 4, 8 | 12' },
    { label: '見つからない', input: '1, 2, 3, 4 | 10' },
  ],
  code: {
    ts: `function twoSumSorted(nums: number[], target: number): number[] {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    const sum = nums[left] + nums[right];

    if (sum === target) {
      return [left, right];
    }
    if (sum < target) {
      left += 1;
    } else {
      right -= 1;
    }
  }

  return [-1];
}`,
    python: `def two_sum_sorted(nums, target):
    left = 0
    right = len(nums) - 1

    while left < right:
        total = nums[left] + nums[right]

        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1

    return [-1]`,
    go: `func twoSumSorted(nums []int, target int) []int {
	left := 0
	right := len(nums) - 1

	for left < right {
		sum := nums[left] + nums[right]

		if sum == target {
			return []int{left, right}
		}
		if sum < target {
			left++
		} else {
			right--
		}
	}

	return []int{-1}
}`,
  },
  run,
  cases: [
    { label: '基本', input: '2, 7, 11, 15 | 9', expect: '0, 1' },
    { label: '末尾で一致', input: '1, 2, 4, 8 | 12', expect: '2, 3' },
    { label: '見つからない', input: '1, 2, 3, 4 | 10', expect: '[-1]' },
    { label: '隣同士', input: '1, 5, 6, 9 | 11', expect: '1, 2' },
  ],
  related: ['two-sum', 'binary-search-bound'],
};
