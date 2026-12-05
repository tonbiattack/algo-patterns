import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface BinarySearchAnswerInput {
  nums: number[];
  k: number;
}

function parse(raw: string): BinarySearchAnswerInput {
  const [listPart, kPart] = raw.split('|');
  if (kPart === undefined) {
    throw new InputError('入力は「配列 | 分割数 k」の形式です（例: 7, 2, 5, 10, 8 | 2）。');
  }
  const nums = parseNumberList(listPart, { min: 1, max: 14, name: '配列' });
  const k = parseInteger(kPart, { min: 1, name: '分割数 k' });
  if (k > nums.length) {
    throw new InputError('分割数 k は配列の長さ以下にしてください。');
  }
  return { nums, k };
}

function canSplit(nums: number[], _k: number, limit: number): number {
  let parts = 1;
  let sum = 0;
  for (const value of nums) {
    if (sum + value <= limit) {
      sum += value;
    } else {
      parts += 1;
      sum = value;
    }
  }
  return parts;
}

function run(raw: string): Trace {
  const { nums, k } = parse(raw);
  const t = new TraceBuilder();

  const maxValue = Math.max(...nums);
  const totalSum = nums.reduce((acc, value) => acc + value, 0);
  let lo = maxValue;
  let hi = totalSum;

  const frameState = (mid: number | null, feasible: boolean | null, parts: number | null) => ({
    arrays: [
      arr(nums, {
        label: '配列 nums',
      }),
    ],
    table: table(
      [
        [
          lo,
          hi,
          mid === null ? '—' : mid,
          feasible === null ? '—' : (feasible ? 'true' : 'false'),
          parts === null ? '—' : parts,
        ],
      ],
      {
        label: '答えの二分探索',
        colLabels: ['lo', 'hi', 'mid(limit)', 'feasible', '必要分割数'],
        cellWidth: 96,
      },
    ),
  });

  t.push(
    2,
    `lo を配列の最大値 ${maxValue}、hi を配列の合計 ${totalSum} に設定する。各部分和の最大値はこの範囲にある。`,
    frameState(null, null, null),
    { vars: vars(['lo', lo], ['hi', hi], ['k', k]) },
  );

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const neededParts = canSplit(nums, k, mid);
    const feasible = neededParts <= k;

    t.push(
      18,
      `mid=${mid} を上限 limit として判定する。貪欲に左から積み、${mid} を超えたら新しい部分にする。`,
      frameState(mid, feasible, neededParts),
      {
        vars: vars(
          ['mid', mid],
          ['必要分割数', neededParts],
          ['k', k],
          ['feasible', feasible ? 'true' : 'false', feasible ? 'done' : 'warn'],
        ),
      },
    );

    if (feasible) {
      t.push(
        20,
        `feasible(${mid}) は true（必要分割数 ${neededParts} ≤ k=${k}）。上限を下げられるので hi = ${mid} にする。`,
        frameState(mid, true, neededParts),
        { vars: vars(['mid', mid], ['hi', mid, 'compare']) },
      );
      hi = mid;
    } else {
      t.push(
        22,
        `feasible(${mid}) は false（必要分割数 ${neededParts} > k=${k}）。上限が小さすぎるので lo = ${mid + 1} にする。`,
        frameState(mid, false, neededParts),
        { vars: vars(['mid', mid], ['lo', mid + 1, 'warn']) },
      );
      lo = mid + 1;
    }
  }

  const finalParts = canSplit(nums, k, lo);
  t.push(
    25,
    `lo == hi になった。limit=${lo} で k=${k} 分割できる。答えは ${lo}。`,
    frameState(lo, true, finalParts),
    { vars: vars(['答え', lo, 'done']) },
  );

  return t.done(String(lo));
}

export const binarySearchAnswer: Lesson = {
  id: 'binary-search-answer',
  plate: 11,
  title: '答えを二分探索する',
  pattern: 'Binary Search on Answer',
  category: 'search-stack',
  difficulty: 'advanced',
  summary: '「最大部分和の最小値」という答えの範囲に単調性がある。limit を固定して feasible(limit) を判定し、境界を二分探索で絞る。',
  tags: ['Binary Search', '判定問題', '単調性'],
  problem:
    '配列を k 個の連続部分に分ける。各部分の和のうち最大のものを S とするとき、S を最小化せよ。入力は「配列 | 分割数 k」。この例では 7,2,5,10,8 を 2 分割すると 18 が最小。',
  inputSpec: 'カンマ区切りの整数列と、区切り「|」の後に分割数 k を書く。例: 7, 2, 5, 10, 8 | 2',
  outputSpec: '分割後の各部分和の最大値の最小値（文字列）。例: 18',
  constraints: ['1 ≤ 配列長 ≤ 10^4', '1 ≤ k ≤ 配列長', '配列要素は正の整数（想定）'],
  applicability: [
    '答え x について「x 以下なら条件を満たす、x+1 でも満たすならさらに x+2 でも満たす」という単調性がある。',
    '与えられた上限 limit が条件を満たすかを比較的速く判定できる（feasible）。',
    '最小化したい値に対して「〜以下にできるか？」の判定問題に変換できる。',
  ],
  counterexamples: [
    '単調性が無い（limit を増やしても feasible が振動する）と二分探索は使えない。',
    'feasible の判定が遅すぎると全体が遅くなる。貪欲判定で O(n) に抑える必要がある。',
  ],
  insight:
    'limit が大きいほど k 分割しやすく、limit が小さいほど難しい。この単調性により、feasible(limit) が true になる最小の limit を探せばよい。feasible は左から順に和を積み、limit を超えたら分割数を増やす貪欲で判定する。table レイヤーで lo/hi/mid と判定結果を可視化する。',
  pitfalls: [
    'lo の初期値を 0 にすると、配列の最大要素を単独で含められないケースで失敗する。lo は max(nums) から始める。',
    '分割数の数え方（部分の個数）を誤ると判定が狂う。1 つ目を 1 部分として数え、limit 超過時に新しい部分を作る。',
    'k > 配列長は分割できないので入力チェックが必要。',
  ],
  complexity: { time: 'O(n log S)', space: 'O(1)', note: 'S は合計和。log S 回の二分探索で各回 O(n) の判定。' },
  bruteForce: {
    name: '全パターンを試す',
    time: '指数的',
    space: 'O(k)',
    description: '全ての分割位置を列挙する。配列長や k が大きいと現実的でない。',
  },
  defaultInput: '7, 2, 5, 10, 8 | 2',
  presets: [
    { label: '基本', input: '7, 2, 5, 10, 8 | 2' },
    { label: 'k=1', input: '7, 2, 5, 10, 8 | 1' },
    { label: '分割多め', input: '1, 2, 3, 4, 5 | 3' },
    { label: '例', input: '1, 4, 4 | 3' },
  ],
  code: {
    ts: `function splitArray(nums: number[], k: number): number {
  let lo = Math.max(...nums);
  let hi = nums.reduce((a, b) => a + b, 0);
  const feasible = (limit: number) => {
    let parts = 1;
    let sum = 0;
    for (const v of nums) {
      if (sum + v <= limit) {
        sum += v;
      } else {
        parts += 1;
        sum = v;
      }
    }
    return parts <= k;
  };
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (feasible(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}`,
    python: `def split_array(nums, k):
    lo, hi = max(nums), sum(nums)
    def feasible(limit):
        parts, s = 1, 0
        for v in nums:
            if s + v <= limit:
                s += v
            else:
                parts += 1
                s = v
        return parts <= k
    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    go: `func splitArray(nums []int, k int) int {
	lo, hi := 0, 0
	for _, v := range nums {
		if v > lo {
			lo = v
		}
		hi += v
	}
	feasible := func(limit int) bool {
		parts, sum := 1, 0
		for _, v := range nums {
			if sum+v <= limit {
				sum += v
			} else {
				parts++
				sum = v
			}
		}
		return parts <= k
	}
	for lo < hi {
		mid := (lo + hi) / 2
		if feasible(mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}`,
  },
  run,
  cases: [
    { label: '基本 k=2', input: '7, 2, 5, 10, 8 | 2', expect: '18' },
    { label: 'k=1', input: '7, 2, 5, 10, 8 | 1', expect: '32' },
    { label: '分割多め', input: '1, 2, 3, 4, 5 | 3', expect: '6' },
    { label: '例', input: '1, 4, 4 | 3', expect: '4' },
    { label: 'kと同数', input: '1, 2, 3 | 3', expect: '3' },
  ],
  related: ['search-rotated', 'median-stream'],
};