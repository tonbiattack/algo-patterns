import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 2, max: 10, name: '数列' });
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  const freq = new Map<number, number>();

  const entries = () => [...freq.entries()].map(([key, value]) => [key, value] as [number, number]);
  const frame = (active: number | null, phase: 'count' | 'scan', best: number | null = null) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, phase === 'count' ? 'i' : 'i')],
        marks: [
          ...(active === null ? [] : [{ index: active, tone: 'active' as const }]),
          ...(best === null
            ? []
            : nums
                .map((value, index) => ({ value, index }))
                .filter((item) => item.value === best)
                .map((item) => ({ index: item.index, tone: item.index === active ? 'active' as const : 'done' as const }))),
        ],
        subLabels: nums.map((value) => (freq.has(value) ? '頻度 ' + String(freq.get(value)) : undefined)),
      }),
    ],
    maps: [mapOf(entries(), { label: 'freq — 値 → 出現回数' })],
  });

  t.push(2, '空の Map を用意する。値ごとの出現回数を数えていく。', frame(null, 'count'), {
    vars: vars(['n', nums.length]),
  });

  for (let i = 0; i < nums.length; i++) {
    const count = (freq.get(nums[i]) ?? 0) + 1;
    t.push(
      5,
      'nums[' + String(i) + '] = ' + String(nums[i]) + ' の出現回数を 1 増やして ' + String(count) + ' にする。',
      frame(i, 'count'),
      { vars: vars(['i', i], ['num', nums[i]], ['count', count, 'compare']) },
    );

    freq.set(nums[i], count);
    t.push(
      6,
      String(nums[i]) + ' の頻度を ' + String(count) + ' として Map に記録する。',
      frame(i, 'count'),
      { vars: vars(['i', i], ['num', nums[i]], ['count', count, 'done']) },
    );
  }

  let best = nums[0];
  t.push(9, '最頻値の候補を先頭の値 ' + String(best) + ' にする。', frame(null, 'scan', best), {
    vars: vars(['best', best]),
  });

  for (let i = 0; i < nums.length; i++) {
    const currentCount = freq.get(nums[i]) ?? 0;
    const bestCount = freq.get(best) ?? 0;
    t.push(
      11,
      'nums[' + String(i) + '] = ' + String(nums[i]) + ' の頻度は ' + String(currentCount) + '、best = ' + String(best) + ' の頻度は ' + String(bestCount) + '。',
      frame(i, 'scan', best),
      { vars: vars(['i', i], ['num', nums[i]], ['best', best], ['bestCount', bestCount]) },
    );

    if (currentCount > bestCount) {
      best = nums[i];
      t.push(
        12,
        String(nums[i]) + ' の頻度の方が大きいので、best を ' + String(best) + ' に更新する。',
        frame(i, 'scan', best),
        { vars: vars(['i', i], ['best', best, 'done']) },
      );
    }
  }

  t.push(16, '最頻値は ' + String(best) + '。同数なら先に出現した値が残っている。', frame(null, 'scan', best), {
    vars: vars(['答え', best, 'done']),
  });
  return t.done(String(best));
}

export const mostFrequentNumber: Lesson = {
  id: 'most-frequent-number',
  plate: 2,
  title: '最頻値を Map で数える',
  pattern: 'Map — 頻度カウント',
  category: 'array-string',
  difficulty: 'basic',
  summary: '値ごとの出現回数を Map に積み上げ、最後に最大の頻度を持つ値を選ぶ。',
  tags: ['Map', '頻度', '走査'],
  problem:
    '点数の記録から、もっとも多く出た点数を知りたい。同じ回数で並んだときは、先に記録に現れた点数を採用する。\n\n整数の列 nums が与えられたとき、出現回数が最大の値を返せ。出現回数が同じ値が複数ある場合は、nums の中で最初に現れる方を返す。',
  inputSpec: 'カンマ区切りの整数列を 1 行で与える。例: 1, 3, 2, 3, 2, 3',
  outputSpec: '最頻値（整数）を 1 つ返す。',
  constraints: ['2 ≤ nums.length ≤ 10', '各要素は整数', '同数のときは先に出現した値を返す'],
  applicability: [
    '値の種類ごとに回数を数えたい。',
    'データがソートされていなくてもよい。',
    '値の範囲が決まっていないので、配列の添字ではなく Map で数える。',
  ],
  counterexamples: [
    '値の範囲が 0 以上の小さな整数に限られるなら、固定長の配列で数える方が軽い。',
    '「上位 k 個」を知りたいなら、頻度表のあとに並べ替えやヒープが必要になる。',
  ],
  insight:
    '各値が何回出たかをその場で足していけば、列を何度も走査し直す必要がない。Map は「値 → 回数」の対応を 1 か所にまとめるので、見る値が初めてでも 2 回目でも同じ手順で更新できる。同数のときは更新を「より大きいときだけ」にすれば、先に現れた値が自然に残る。',
  pitfalls: [
    '同数のときに「以上」で更新すると、後から出た値に上書きされてしまう。先に出現した方を残すなら「より大きい」ときだけ更新する。',
    'Map に無いキーをそのまま足すと NaN になる。未登録は 0 とみなしてから 1 を足す。',
    '最大値の探索を数え上げと同時にやることもできるが、更新タイミングを間違えないよう手順を分けると追いやすい。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各要素を 1 回数え、最後にもう 1 回確認する。Map のサイズは異なる値の数。' },
  defaultInput: '1, 3, 2, 3, 2, 3',
  presets: [
    { label: '基本', input: '1, 3, 2, 3, 2, 3' },
    { label: '同数は先頭優先', input: '4, 1, 2, 1, 2' },
    { label: '全部同じ', input: '5, 5, 5' },
  ],
  code: {
    ts: `function mostFrequent(nums: number[]): number {
  const freq = new Map<number, number>();

  for (let i = 0; i < nums.length; i++) {
    const count = (freq.get(nums[i]) ?? 0) + 1;
    freq.set(nums[i], count);
  }

  let best = nums[0];
  for (let i = 0; i < nums.length; i++) {
    if ((freq.get(nums[i]) ?? 0) > (freq.get(best) ?? 0)) {
      best = nums[i];
    }
  }

  return best;
}`,
    python: `def most_frequent(nums):
    freq = {}

    for num in nums:
        freq[num] = freq.get(num, 0) + 1

    best = nums[0]
    for num in nums:
        if freq[num] > freq[best]:
            best = num

    return best`,
    go: `func mostFrequent(nums []int) int {
	freq := make(map[int]int)

	for _, num := range nums {
		freq[num] = freq[num] + 1
	}

	best := nums[0]
	for _, num := range nums {
		if freq[num] > freq[best] {
			best = num
		}
	}

	return best
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 3, 2, 3, 2, 3', expect: '3' },
    { label: '同数は先頭優先', input: '4, 1, 2, 1, 2', expect: '1' },
    { label: '全部同じ', input: '5, 5, 5', expect: '5' },
    { label: '2 要素で同数', input: '7, 9', expect: '7' },
  ],
  related: ['two-sum', 'subarray-sum-k'],
};
