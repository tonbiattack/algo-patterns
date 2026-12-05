import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface SubarraySumInput {
  nums: number[];
  k: number;
}

function parse(raw: string): SubarraySumInput {
  const [listPart, kPart] = raw.split('|');
  if (kPart === undefined) {
    throw new InputError('入力は「数列 | 目標 k」の形式です（例: 1, 1, 1 | 2）。');
  }
  return {
    nums: parseNumberList(listPart, { min: 1, max: 10, name: '数列' }),
    k: parseInteger(kPart, { name: '目標 k' }),
  };
}

function run(raw: string): Trace {
  const { nums, k } = parse(raw);
  const t = new TraceBuilder();
  const countBySum = new Map<number, number>();
  countBySum.set(0, 1);
  let prefix = 0;
  let answer = 0;

  const entries = () => [...countBySum.entries()].map(([key, value]) => [key, value] as [number, number]);
  const frame = (active: number | null) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, 'i', 'active')],
        marks: active === null ? [] : [{ index: active, tone: 'active' as const }],
      }),
    ],
    maps: [mapOf(entries(), { label: 'countBySum — 累積和 → 出現回数' })],
  });

  t.push(2, '累積和 0 が 1 回ある状態から始める。まだ何も選んでいない区間を表す。', frame(null), {
    vars: vars(['prefix', prefix], ['answer', answer], ['k', k]),
  });

  for (let i = 0; i < nums.length; i++) {
    prefix += nums[i];
    t.push(
      6,
      'prefix に nums[' + String(i) + '] = ' + String(nums[i]) + ' を足して ' + String(prefix) + ' にする。',
      frame(i),
      { vars: vars(['i', i], ['nums[i]', nums[i]], ['prefix', prefix, 'compare']) },
    );

    const need = prefix - k;
    const matched = countBySum.get(need) ?? 0;
    t.push(
      8,
      'prefix - k = ' + String(prefix) + ' - ' + String(k) + ' = ' + String(need) + '。この累積和が過去に ' + String(matched) + ' 回あれば、その回数だけ和 k の区間ができる。',
      frame(i),
      { vars: vars(['prefix', prefix], ['need', need, 'compare'], ['matched', matched, matched > 0 ? 'done' : 'muted']) },
    );

    if (matched > 0) {
      answer += matched;
      t.push(
        12,
        'answer に ' + String(matched) + ' を足して ' + String(answer) + ' にする。',
        frame(i),
        { vars: vars(['answer', answer, 'done']) },
      );
    }

    const nextCount = (countBySum.get(prefix) ?? 0) + 1;
    countBySum.set(prefix, nextCount);
    t.push(
      14,
      '現在の累積和 ' + String(prefix) + ' の出現回数を ' + String(nextCount) + ' に更新する。',
      frame(i),
      { vars: vars(['prefix', prefix], ['count', nextCount, 'compare']) },
    );
  }

  t.push(17, '和が k になる連続部分配列は ' + String(answer) + ' 個。', frame(null), {
    vars: vars(['答え', answer, 'done']),
  });
  return t.done(String(answer));
}

export const subarraySumK: Lesson = {
  id: 'subarray-sum-k',
  plate: 8,
  title: '和が k になる連続部分配列の個数',
  pattern: 'Prefix Sum + Map — 累積和の頻度',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '累積和の出現回数を Map に持ち、prefix - k が何回現れたかで区間の個数を数える。',
  tags: ['Prefix Sum', 'Map', '部分配列'],
  problem:
    '記録の連続した区間のうち、合計がちょうど k になる区間が何個あるか数えたい。\n\n整数列 nums と整数 k が与えられたとき、要素の和が k になる連続部分配列の個数を返せ。',
  inputSpec: 'カンマ区切りの整数列と、区切り「|」の後に目標 k を書く。例: 1, 1, 1 | 2',
  outputSpec: '条件を満たす連続部分配列の個数（整数）。',
  constraints: ['1 ≤ nums.length ≤ 10,000', '要素と k は整数（負数もありうる）'],
  applicability: [
    '連続部分配列の和がちょうど k になる個数を数えたい。',
    '要素に負数が含まれることがあり、スライディングウィンドウが単調に動かせない。',
    '累積和の差で区間和を表せる。',
  ],
  counterexamples: [
    '要素がすべて非負で「長さ」や「最短」を求めるなら、可変長スライディングウィンドウが使えることがある。',
    '和ではなく積や XOR など別の演算なら、同じ式のままでは使えない。',
  ],
  insight:
    'prefix[j] を先頭から j 個の和とすると、区間 (i, j] の和は prefix[j] - prefix[i]。これが k になるのは prefix[i] = prefix[j] - k のときだけ。だから今の累積和から k を引いた値が過去に何回出たか分かれば、その回数だけ答えが増える。最初に 0 を 1 回入れておくと、先頭からの区間も同じ式で扱える。',
  pitfalls: [
    'countBySum[0] = 1 を入れ忘れると、先頭から始まる区間を数え落とす。',
    '答えに足すのは「存在するか」ではなく「出現回数」。同じ累積和が複数回あれば、そのぶん複数の区間がある。',
    '負数があるので、Two Pointers のように単純に縮める方法は使えない。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各要素で Map の参照と更新を 1 回ずつ行う。' },
  bruteForce: {
    name: 'すべての区間を試す',
    time: 'O(n²)',
    space: 'O(1)',
    description: '始点と終点の組を全通り試して和を調べる。正しいが n が大きいと遅い。',
  },
  defaultInput: '1, 1, 1 | 2',
  presets: [
    { label: '基本', input: '1, 1, 1 | 2' },
    { label: '負数を含む', input: '1, -1, 0 | 0' },
    { label: '一致なし', input: '1, 2, 3 | 7' },
  ],
  code: {
    ts: `function subarraySum(nums: number[], k: number): number {
  const countBySum = new Map<number, number>();
  countBySum.set(0, 1);

  let prefix = 0;
  let answer = 0;

  for (let i = 0; i < nums.length; i++) {
    prefix += nums[i];

    const need = prefix - k;
    answer += countBySum.get(need) ?? 0;

    countBySum.set(prefix, (countBySum.get(prefix) ?? 0) + 1);
  }

  return answer;
}`,
    python: `def subarray_sum(nums, k):
    count_by_sum = {0: 1}
    prefix = 0
    answer = 0

    for num in nums:
        prefix += num

        need = prefix - k
        answer += count_by_sum.get(need, 0)

        count_by_sum[prefix] = count_by_sum.get(prefix, 0) + 1

    return answer`,
    go: `func subarraySum(nums []int, k int) int {
	countBySum := map[int]int{0: 1}
	prefix := 0
	answer := 0

	for _, num := range nums {
		prefix += num

		need := prefix - k
		answer += countBySum[need]

		countBySum[prefix] = countBySum[prefix] + 1
	}

	return answer
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 1, 1 | 2', expect: '2' },
    { label: '負数を含む', input: '1, -1, 0 | 0', expect: '3' },
    { label: '一致なし', input: '1, 2, 3 | 7', expect: '0' },
    { label: 'ちょうど 1 つ', input: '1, 2, 3 | 3', expect: '2' },
  ],
  related: ['range-sum-query', 'two-sum'],
};

