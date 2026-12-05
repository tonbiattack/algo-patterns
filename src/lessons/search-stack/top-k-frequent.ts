import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface TopKFrequentInput {
  nums: number[];
  k: number;
}

function parse(raw: string): TopKFrequentInput {
  const [listPart, kPart] = raw.split('|');
  if (kPart === undefined) {
    throw new InputError('入力は「配列 | k」の形式です（例: 1, 1, 1, 2, 2, 3 | 2）。');
  }
  const nums = parseNumberList(listPart, { min: 1, max: 14, name: '配列' });
  const k = parseInteger(kPart, { min: 1, name: 'k' });
  return { nums, k };
}

function run(raw: string): Trace {
  const { nums, k } = parse(raw);
  const t = new TraceBuilder();
  const freqMap = new Map<number, number>();

  const mapEntries = () => Array.from(freqMap.entries()).map(([key, value]) => [key, value] as [number, number]);
  const freqList = () => {
    const arrList: [number, number][] = [];
    for (const [num, count] of freqMap.entries()) {
      arrList.push([num, count]);
    }
    arrList.sort((a, b) => b[1] - a[1]);
    return arrList;
  };

  const frameFreqMap = (highlightKey: number | null) => ({
    arrays: [
      arr(nums, {
        label: '入力配列 nums',
      }),
    ],
    maps: [
      mapOf(
        mapEntries().map(([key, value]) => [key, value, highlightKey !== null && key === highlightKey ? 'active' : undefined]),
        { label: 'Map: 値 → 頻度' },
      ),
    ],
  });

  const frameHeapView = (topList: [number, number][]) => ({
    arrays: [
      arr(nums, {
        label: '入力配列 nums',
      }),
    ],
    maps: [mapOf(mapEntries(), { label: 'Map: 値 → 頻度' })],
    lists: [
      {
        kind: 'list' as const,
        style: 'stack' as const,
        label: '頻度の高い順リスト（可視化用）',
        items: topList.map(([num, count]) => `${num}(${count})`),
      },
    ],
  });

  t.push(
    2,
    '空の Map を用意する。各要素の出現回数を数える。',
    frameFreqMap(null),
    { vars: vars(['k', k]) },
  );

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    const prev = freqMap.get(num) ?? 0;
    freqMap.set(num, prev + 1);
    t.push(
      4,
      `nums[${i}]=${num} を処理。Map の ${num} の頻度を ${prev} から ${prev + 1} に更新する。`,
      frameFreqMap(num),
      { vars: vars(['i', i], ['num', num], ['頻度', prev + 1]) },
    );
  }

  const sorted = freqList();
  if (k > sorted.length) {
    throw new InputError(`k はユニークな要素数（${sorted.length}）以下にしてください。`);
  }
  t.push(
    7,
    '頻度を降順にソートしたリストを作る（可視化用）。上位 k 件を選ぶ。',
    frameHeapView(sorted),
    { vars: vars(['ユニーク数', sorted.length]) },
  );

  const result = sorted.slice(0, k).map(([num]) => num);
  t.push(
    8,
    `上位 ${k} 件を取り出す。出力は ${result.join(', ')}。`,
    frameHeapView(sorted.slice(0, k)),
    { vars: vars(['結果', result.join(', '), 'done']) },
  );

  return t.done(result.join(', '));
}

export const topKFrequent: Lesson = {
  id: 'top-k-frequent',
  plate: 14,
  title: '頻度上位 k 件',
  pattern: 'Hash Map + Heap',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: 'Map で各値の出現頻度を数え、頻度順に並べて上位 k 件を選ぶ。ここでは可視化のため頻度リストを表示する。',
  tags: ['Hash Map', '頻度', '上位k件'],
  problem:
    '整数配列と k が与えられる。最も頻度が高い要素を上位 k 件返せ。入力は「配列 | k」。出力はカンマ区切り（例: 1,1,1,2,2,3 | 2 → 1,2）。',
  inputSpec: 'カンマ区切りの整数列と「|」の後に k を書く。例: 1, 1, 1, 2, 2, 3 | 2',
  outputSpec: '頻度上位 k 件をカンマ区切りで返す（順序は任意だが、この教材では頻度降順）。',
  constraints: ['1 ≤ 配列長 ≤ 10^5（教材例は小さい）', '1 ≤ k ≤ ユニーク要素数'],
  applicability: [
    '要素の出現回数を数えて上位を選びたい。',
    '頻度による優先順位付けが必要。',
  ],
  counterexamples: [
    'k が非常に大きい場合は全要素を返すだけ。負の値や0も扱える。',
    '出現回数が同じ要素の順序は問題によって異なるが、この教材では頻度降順で表す。',
  ],
  insight:
    'まず Map で値→頻度を集計する。次に頻度の高い順に上位 k 件を取る。実装ではヒープ（優先度付きキュー）を使うと効率的だが、教材では頻度リストを可視化する。list レイヤーで頻度の高い順リストを表示する。',
  pitfalls: [
    'k がユニーク要素数より大きい場合はエラーにするか全件返すかを明確にする。',
    'Map の更新は「既存値を取り出して+1」または get/put のパターンで行う。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: 'Map集計はO(n)、ソートはO(m log m)（mはユニーク数）。ヒープならO(n log k)。' },
  bruteForce: {
    name: '全要素を数えて全体ソート',
    time: 'O(n log n)',
    space: 'O(n)',
    description: '頻度を数えた後、全体をソートする。k が小さければヒープの方が効率的。',
  },
  defaultInput: '1, 1, 1, 2, 2, 3 | 2',
  presets: [
    { label: '基本', input: '1, 1, 1, 2, 2, 3 | 2' },
    { label: 'k=1', input: '4, 1, -1, 2, -1, 2, 3 | 1' },
    { label: '全て同じ', input: '5, 5, 5 | 1' },
    { label: '例', input: '1, 2 | 2' },
  ],
  code: {
    ts: `function topKFrequent(nums: number[], k: number): number[] {
  const freq = new Map<number, number>();
  for (const n of nums) {
    freq.set(n, (freq.get(n) ?? 0) + 1);
  }
  const sorted = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]);
  return sorted.slice(0, k).map(([num]) => num);
}`,
    python: `def top_k_frequent(nums, k):
    from collections import Counter
    freq = Counter(nums)
    items = sorted(freq.items(), key=lambda pair: -pair[1])
    return [num for num, _ in items[:k]]`,
    go: `func topKFrequent(nums []int, k int) []int {
	freq := make(map[int]int)
	for _, n := range nums {
		freq[n]++
	}
	type pair struct {
		num int
		cnt int
	}
	seen := make(map[int]bool)
	list := make([]pair, 0, len(freq))
	for _, n := range nums {
		if !seen[n] {
			seen[n] = true
			list = append(list, pair{n, freq[n]})
		}
	}
	sort.SliceStable(list, func(i, j int) bool { return list[i].cnt > list[j].cnt })
	res := make([]int, 0, k)
	for i := 0; i < k && i < len(list); i++ {
		res = append(res, list[i].num)
	}
	return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 1, 1, 2, 2, 3 | 2', expect: '1, 2' },
    { label: 'k=1', input: '4, 1, -1, 2, -1, 2, 3 | 1', expect: '-1' },
    { label: '全て同じ', input: '5, 5, 5 | 1', expect: '5' },
    { label: '例', input: '1, 2 | 2', expect: '1, 2' },
    { label: '3要素', input: '1, 1, 2, 2, 3 | 2', expect: '1, 2' },
  ],
  related: ['merge-intervals', 'binary-search-answer'],
};