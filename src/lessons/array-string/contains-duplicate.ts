import type { Lesson } from '../../engine/lesson';
import { arr, ptr, vars, TraceBuilder } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 1, max: 16, name: 'nums' });
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const b = new TraceBuilder();
  const seen = new Set<number>();

  b.push(2, '空の Hash Set を用意する。見た値を記録していく。', {
    arrays: [arr(nums, { label: 'nums' })],
  }, { vars: vars(['seen.size', 0]) });

  for (let i = 0; i < nums.length; i++) {
    const v = nums[i];
    b.push(4, `i=${i}。nums[${i}]=${v} を見る。`, {
      arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'active' }] })],
    }, { vars: vars(['i', i], ['num', v], ['seen.size', seen.size]) });

    if (seen.has(v)) {
      b.push(6, `${v} はすでに Set にある。重複が見つかったので true。`, {
        arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'warn' }] })],
      }, { vars: vars(['i', i], ['num', v, 'warn'], ['答え', 'true', 'done']) });
      return b.done('true');
    }

    seen.add(v);
    b.push(8, `${v} は未登録。Set に追加して次へ進む。`, {
      arrays: [arr(nums, { label: 'nums', pointers: [ptr(i, 'i')], marks: [{ index: i, tone: 'muted' }] })],
    }, { vars: vars(['i', i], ['追加', v, 'compare'], ['seen.size', seen.size]) });
  }

  b.push(12, '最後まで重複は見つからなかった。false を返す。', {
    arrays: [arr(nums, { label: 'nums' })],
  }, { vars: vars(['答え', 'false', 'done']) });
  return b.done('false');
}

export const containsDuplicate: Lesson = {
  id: 'contains-duplicate',
  plate: 101,
  title: 'Contains Duplicate',
  pattern: 'Hash Set',
  category: 'array-string',
  difficulty: 'basic',
  summary: '見た値を Hash Set に記録し、同じ値が再び現れた瞬間に重複と判定する。',
  tags: ['hash-set', 'array', 'duplicate'],
  problem:
    '整数配列 nums が与えられる。どれかの値が 2 回以上現れるなら true を、すべて異なれば false を返せ。出現は 1 回以上で、空配列は与えられない。',
  inputSpec: 'カンマまたは空白区切りの整数列。例: 1, 2, 3, 1',
  outputSpec: '重複があれば true、なければ false。',
  constraints: [
    '1 <= nums.length <= 10^5（可視化入力は 16 個まで）',
    '-10^9 <= nums[i] <= 10^9',
  ],
  applicability: [
    '値の出現有無だけを高速に確認したいとき。',
    '「過去に見たか」を O(1) で判定したいとき。',
  ],
  counterexamples: [
    '配列がソート済みなら隣同士の比較で O(1) 追加メモリでも解ける。',
    '重複の位置や回数も必要なら Map で回数や添字を持つ。',
  ],
  insight:
    '各要素について「以前に見たか」だけ分かればよい。Set は存在確認と追加が平均 O(1) なので、1 回の走査で重複を検出できる。',
  pitfalls: [
    'Set に追加してから has を見ると、常に true になってしまう。確認してから追加する。',
    '値の種類ではなく出現回数が必要な問題では Set では足りない。',
  ],
  complexity: {
    time: 'O(n)',
    space: 'O(n)',
    note: '最悪ですべての要素を Set に保持する。',
  },
  defaultInput: '1, 2, 3, 1',
  presets: [
    { label: '重複あり', input: '1, 2, 3, 1' },
    { label: '重複なし', input: '1, 2, 3, 4' },
    { label: '末尾で重複', input: '5, 6, 7, 5' },
  ],
  code: {
    ts: `function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();

  for (let i = 0; i < nums.length; i++) {
    if (seen.has(nums[i])) {
      return true;
    }
    seen.add(nums[i]);
  }

  return false;
}`,
    python: `def contains_duplicate(nums):
    seen = set()

    for num in nums:
        if num in seen:
            return True
        seen.add(num)

    return False`,
    go: `func containsDuplicate(nums []int) bool {
	seen := make(map[int]struct{})

	for _, num := range nums {
		if _, ok := seen[num]; ok {
			return true
		}
		seen[num] = struct{}{}
	}

	return false
}`,
  },
  run,
  cases: [
    { label: '重複あり', input: '1, 2, 3, 1', expect: 'true' },
    { label: '重複なし', input: '1, 2, 3, 4', expect: 'false' },
    { label: '末尾で重複', input: '5, 6, 7, 5', expect: 'true' },
  ],
};
