import type { Lesson } from '../../engine/lesson';
import { arr, queue, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface WindowInput {
  nums: number[];
  k: number;
}

function parse(raw: string): WindowInput {
  const [numsPart, kPart] = raw.split('|');
  if (kPart === undefined) {
    throw new InputError('入力は「配列 | 窓の幅」の形式です（例: 1, 3, -1, -3, 5 | 3）。');
  }
  const nums = parseNumberList(numsPart, { name: '配列', min: 1, max: 9 });
  if (nums.some((v) => v < -20 || v > 20)) throw new InputError('値は -20 〜 20 にしてください。');
  const k = parseInteger(kPart, { min: 1, max: nums.length, name: '窓の幅' });
  return { nums, k };
}

function run(raw: string): Trace {
  const { nums, k } = parse(raw);
  const t = new TraceBuilder();
  const deque: number[] = [];
  const result: number[] = [];

  const frame = (i: number) => ({
    arrays: [arr(nums, { label: 'nums', ranges: [range(Math.max(0, i - k + 1), i, undefined, 'compare')] })],
    lists: [queue(deque.map((idx) => idx), { label: 'deque（添字。先頭が窓の最大）' })],
  });

  t.push(2, `空の deque と結果配列を用意する。窓の幅は ${k}。`, frame(0), {
    vars: vars(['k', k], ['deque', '空', 'muted']),
  });

  for (let i = 0; i < nums.length; i += 1) {
    t.push(5, `i = ${i}。窓の左端 ${i - k + 1} より古い添字を先頭から落とす。`, frame(i), {
      vars: vars(['i', i], ['nums[i]', nums[i]]),
    });
    while (deque.length > 0 && deque[0] <= i - k) deque.shift();

    t.push(6, '先頭の値より大きい値が来たら、小さいものはもう最大になり得ないので後ろから捨てる。', frame(i), {
      vars: vars(['nums[i]', nums[i]], ['deque の末尾', deque.length > 0 ? nums[deque[deque.length - 1]] : 'なし']),
    });
    while (deque.length > 0 && nums[deque[deque.length - 1]] <= nums[i]) deque.pop();

    deque.push(i);
    t.push(7, `添字 ${i} を deque の末尾に足す。deque は値の大きい順に並ぶ。`, frame(i), {
      vars: vars(['deque', deque.length, 'active']),
    });

    if (i >= k - 1) {
      result.push(nums[deque[0]]);
      t.push(8, `窓が埋まった。先頭の値 ${nums[deque[0]]} がこの窓の最大値。`, frame(i), {
        vars: vars(['窓の最大', nums[deque[0]], 'done']),
      });
    }
  }

  t.push(10, `各窓の最大値は [${result.join(', ')}]。`, {
    arrays: [arr(nums, { label: 'nums', ranges: [range(nums.length - k, nums.length - 1, undefined, 'done')] })],
    lists: [queue(deque, { label: '最後の deque' })],
  }, { vars: vars(['出力', `[${result.join(', ')}]`, 'done']) });
  return t.done(`[${result.join(', ')}]`);
}

const CODE_TS = `function slidingWindowMax(nums: number[], k: number): number[] {
  const deque: number[] = [];
  const result: number[] = [];
  for (let i = 0; i < nums.length; i += 1) {
    while (deque.length > 0 && deque[0] <= i - k) deque.shift();
    while (deque.length > 0 && nums[deque[deque.length - 1]] <= nums[i]) deque.pop();
    deque.push(i);
    if (i >= k - 1) result.push(nums[deque[0]]);
  }
  return result;
}`;

const CODE_PY = `from collections import deque

def sliding_window_max(nums: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()
    result: list[int] = []
    for i, value in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= value:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result`;

const CODE_GO = `func slidingWindowMax(nums []int, k int) []int {
	deque := make([]int, 0, len(nums))
	result := make([]int, 0, len(nums))
	for i, value := range nums {
		for len(deque) > 0 && deque[0] <= i-k {
			deque = deque[1:]
		}
		for len(deque) > 0 && nums[deque[len(deque)-1]] <= value {
			deque = deque[:len(deque)-1]
		}
		deque = append(deque, i)
		if i >= k-1 {
			result = append(result, nums[deque[0]])
		}
	}
	return result
}`;

export const slidingWindowMax: Lesson = {
  id: 'sliding-window-max',
  plate: 47,
  title: 'スライディングウィンドウ最大',
  pattern: '単調 deque',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '窓を 1 つずつずらしながら、値の大きい順を保つ deque に添字を残すと、各窓の最大値が先頭から O(1) で読める。',
  tags: ['スライディングウィンドウ', 'deque', '単調キュー', '配列'],
  problem:
    '数字の列と窓の幅 `k` が与えられる。列の上を幅 k の窓で左から右へ動かすとき、各位置での窓の中の最大値を順に返そう。',
  inputSpec: '「配列 | 窓の幅」（例: 1, 3, -1, -3, 5 | 3）。',
  outputSpec: '各窓の最大値を `[3, 3, 5]` の形で返す。',
  constraints: ['配列の長さは 1 〜 9', '値は -20 〜 20', '1 ≤ k ≤ 配列の長さ'],
  applicability: [
    '窓をずらしながら最大値・最小値を聞かれる',
    '窓の幅が固定',
    '各窓でなめ直すと O(nk) になってしまう',
  ],
  counterexamples: [
    '窓の幅が毎回変わる → 別のデータ構造（multiset など）',
    '窓の中の和だけ → 累積和',
    '最大値が 1 回だけ → その範囲をなめれば十分',
  ],
  insight:
    'deque に「まだ最大になり得る添字」だけを値の大きい順に残す。新しい値より小さい末尾は、今後その値が勝つことはないので捨ててよい。先頭が窓の外に出たら落とす。',
  pitfalls: [
    '古い添字を落とす条件を `i - k` ではなく `i - k + 1` にしてしまう',
    '等しい値を残すか捨てるかを決めずに、重複した添字が残る',
    'deque の先頭ではなく末尾を最大値として読む',
  ],
  complexity: { time: 'O(n)', space: 'O(k)', note: '各添字は deque に 1 回入り、高々 1 回出る。' },
  defaultInput: '1, 3, -1, -3, 5, 3, 6, 7 | 3',
  presets: [
    { label: '基本', input: '1, 3, -1, -3, 5, 3, 6, 7 | 3' },
    { label: '1 要素', input: '1 | 1' },
    { label: '幅 2', input: '4, 2 | 2' },
    { label: '単調でない', input: '2, 1, 5, 1, 3 | 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 3, -1, -3, 5, 3, 6, 7 | 3', expect: '[3, 3, 5, 5, 6, 7]' },
    { label: '1 要素', input: '1 | 1', expect: '[1]' },
    { label: '幅 2', input: '4, 2 | 2', expect: '[4]' },
    { label: '単調でない', input: '2, 1, 5, 1, 3 | 2', expect: '[2, 5, 5, 3]' },
  ],
  related: ['max-sum-fixed-window', 'largest-rectangle', 'longest-unique-substring'],
};
