import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface TwoSumInput {
  nums: number[];
  target: number;
}

function parse(raw: string): TwoSumInput {
  const [listPart, targetPart] = raw.split('|');
  if (targetPart === undefined) {
    throw new InputError('入力は「配列 | 目標値」の形式です（例: 2, 7, 11, 15 | 9）。');
  }
  return {
    nums: parseNumberList(listPart, { min: 2, max: 12, name: '配列' }),
    target: parseInteger(targetPart, { name: '目標値' }),
  };
}

function run(raw: string): Trace {
  const { nums, target } = parse(raw);
  const t = new TraceBuilder();
  const seen = new Map<number, number>();

  const entries = () => [...seen.entries()].map(([key, value]) => [key, value] as [number, number]);
  const frame = (active: number | null, found: number[] = []) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, 'i')],
        marks: [
          ...(active === null ? [] : [{ index: active, tone: 'active' as const }]),
          ...found.map((index) => ({ index, tone: 'done' as const })),
        ],
        subLabels: nums.map((value) => (seen.has(value) ? `位置 ${seen.get(value)}` : undefined)),
      }),
    ],
    maps: [mapOf(entries(), { label: 'seen — 値 → 位置' })],
  });

  t.push(2, '空の Map を用意する。値 → 位置 を記録していく。', frame(null, []));

  for (let i = 0; i < nums.length; i++) {
    t.push(
      4,
      `i = ${i}。nums[${i}] = ${nums[i]} を取り出す。`,
      frame(i),
      { vars: vars(['i', i], ['num', nums[i]]) },
    );

    const need = target - nums[i];
    t.push(
      5,
      `補数 need = ${target} − ${nums[i]} = ${need}。この値が過去に現れていれば、和は ${target} になる。`,
      frame(i),
      { vars: vars(['i', i], ['num', nums[i]], ['need', need, 'compare']) },
    );

    if (seen.has(need)) {
      const j = seen.get(need)!;
      t.push(
        7,
        `need = ${need} は登録済み。位置 ${j} の値が ${need} なので、${need} + ${nums[i]} = ${target}。`,
        frame(i, [j, i]),
        { vars: vars(['i', i], ['need', need, 'done'], ['j', j, 'done']) },
      );
      t.push(
        8,
        `位置 ${j} と ${i} を返す。配列を最後まで見る前に答えが確定した。`,
        frame(i, [j, i]),
        { vars: vars(['i', i], ['j', j], ['答え', `[${j}, ${i}]`, 'done']) },
      );
      return t.done(`[${j}, ${i}]`);
    }

    t.push(
      7,
      `need = ${need} はまだ登録されていない。この時点では相手が見つからない。`,
      frame(i),
      { vars: vars(['i', i], ['need', need, 'warn']) },
    );

    seen.set(nums[i], i);
    t.push(
      11,
      `nums[${i}] = ${nums[i]} を位置 ${i} として記録する。次に ${target} − ${nums[i]} が現れたら答えになる。`,
      frame(i),
      { vars: vars(['i', i], ['登録', `${nums[i]} → ${i}`, 'compare']) },
    );
  }

  t.push(14, '走査が終わった。和が目標値になる 2 要素は存在しない。', frame(null, []), {
    vars: vars(['答え', '[]', 'warn']),
  });
  return t.done('[]');
}

export const twoSum: Lesson = {
  id: 'two-sum',
  plate: 1,
  title: '2 数の和を 1 回の走査で見つける',
  pattern: 'Hash Map — 補数探索',
  category: 'array-string',
  difficulty: 'basic',
  summary: '各要素の「補数」を Map で覚えておき、相手が現れた瞬間に組を確定する。',
  tags: ['Hash Map', '補数', '1 パス', 'ペア'],
  problem:
    'ある教室で、2 人の出席番号の合計がちょうど目標値になる組み合わせを 1 組だけ見つけたい。出席番号は同じ値が複数あってもよいが、同じ人を 2 回選ぶことはできない。\n\n数の列 nums と目標値 target が与えられたとき、nums[i] + nums[j] = target を満たす異なる添字の組 (i, j) を 1 つ返せ。存在しなければ空の配列を返す。',
  inputSpec: '1 行目にカンマ区切りの整数列、区切り「|」の後に目標値を書く。例: 2, 7, 11, 15 | 9',
  outputSpec: '条件を満たす 2 つの添字を小さい順に [i, j] の形で返す。無ければ []。',
  constraints: [
    '2 ≤ nums.length ≤ 10,000',
    '−10,000 ≤ nums[i], target ≤ 10,000',
    '答えは高々 1 組（同じ組を重複して返さない）',
  ],
  applicability: [
    '「2 要素の和」を 1 回だけ問い、返すべきものが値ではなく添字である。',
    '同じ要素を 2 回使ってはいけない、という制約がある。',
    '要素数が大きく、O(n²) の総当たりでは間に合わない。',
    '要素の並び順を変えずに答えたい。',
  ],
  counterexamples: [
    '配列がソート済みで、追加メモリを O(1) に抑えたい → 両端から詰める Two Pointers が適切。',
    '3 つ以上の組をすべて列挙したい → 2 数の Map だけでは重複管理が足りず、ソート + 固定 + 2 ポインタなどが必要。',
    '同じ値が何度も現れ、すべての位置の組を列挙したい → Map に「位置の配列」を持たせる必要がある。',
  ],
  insight:
    '和の式を変形すると nums[i] + nums[j] = target は nums[j] = target − nums[i] になる。i を 1 つずつ進めながら、必要な相手（補数）だけを Map に問い合わせれば、すべての j < i を調べ直さずに済む。i を左から右へ動かすとき、任意の組 (i, j) は必ず「後ろの添字を処理する瞬間」に一度だけ検査されるので、漏れも重複もない。',
  pitfalls: [
    'Map に自分自身を入れてから補数を探すと、同じ要素を 2 回使ってしまう。必ず「探す → 登録する」の順にする。',
    '`if (seen.get(need))` のように真偽値で判定すると、位置 0 が falsy になり見落とす。`has` で存在を判定する。',
    '同じ値が複数あるとき、登録を上書きすると手前の位置を失う。今回は 1 組だけ返せばよいので上書きでも動くが、全組列挙では配列で持つ。',
  ],
  complexity: {
    time: 'O(n)',
    space: 'O(n)',
    note: '各要素について Map の平均 O(1) の探索・挿入を 1 回ずつ行う。',
  },
  bruteForce: {
    name: '二重ループで全ペアを調べる',
    time: 'O(n²)',
    space: 'O(1)',
    description:
      'i を固定し、j を i+1 から末尾まで動かして和を確かめる。実装は単純だが、n = 10,000 ではおよそ 5,000 万回の比較になり、入力が増えると急激に遅くなる。',
  },
  defaultInput: '2, 7, 11, 15 | 9',
  presets: [
    { label: '基本', input: '2, 7, 11, 15 | 9' },
    { label: '同じ値', input: '3, 3 | 6' },
    { label: '見つからない', input: '1, 2, 3 | 7' },
    { label: '負数を含む', input: '-3, 4, 3, 90 | 0' },
  ],
  code: {
    ts: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];

    if (seen.has(need)) {
      return [seen.get(need)!, i];
    }

    seen.set(nums[i], i);
  }

  return [];
}`,
    python: `def two_sum(nums, target):
    seen = {}

    for i, num in enumerate(nums):
        need = target - num

        if need in seen:
            return [seen[need], i]

        seen[num] = i

    return []`,
    go: `func twoSum(nums []int, target int) []int {
	seen := make(map[int]int)

	for i, num := range nums {
		need := target - num

		if j, ok := seen[need]; ok {
			return []int{j, i}
		}

		seen[num] = i
	}

	return nil
}`,
  },
  run,
  cases: [
    { label: '基本', input: '2, 7, 11, 15 | 9', expect: '[0, 1]' },
    { label: '中央の 2 要素', input: '3, 2, 4 | 6', expect: '[1, 2]' },
    { label: '同じ値', input: '3, 3 | 6', expect: '[0, 1]' },
    { label: '見つからない', input: '1, 2 | 7', expect: '[]' },
    { label: '負数を含む', input: '-3, 4, 3, 90 | 0', expect: '[0, 2]' },
  ],
  related: ['two-sum-sorted', 'subarray-sum-k'],
};
