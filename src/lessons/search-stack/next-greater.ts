import type { Lesson } from '../../engine/lesson';
import { arr, ptr, stack, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 14, name: '配列' });
  return nums;
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const n = nums.length;
  const result: number[] = Array.from({ length: n }, () => -1);
  const st: number[] = [];
  const t = new TraceBuilder();

  const frameState = (i: number | null, stackItems: number[], _currentValue: number | null) => ({
    arrays: [
      arr(nums, {
        label: '入力配列 nums',
        pointers: i === null ? [] : [ptr(i, 'i', 'active')],
        marks: i === null ? [] : [{ index: i, tone: 'active' as const }],
        subLabels: nums.map((_, idx) => (result[idx] === -1 ? undefined : `→${result[idx]}`)),
      }),
    ],
    lists: [
      stack(
        stackItems.map((idx) => `idx=${idx} (val=${nums[idx]})`),
        { label: '単調減少スタック（値の降順）' },
      ),
    ],
  });

  t.push(
    2,
    '結果配列を -1 で初期化し、単調減少スタックを空にする。スタックには添字を入れる。',
    frameState(null, [], null),
    { vars: vars(['n', n]) },
  );

  for (let i = 0; i < n; i++) {
    t.push(
      6,
      `i=${i} で nums[${i}]=${nums[i]} を見る。スタック頂上が nums[i] より小さい間、次に大きい要素は nums[i]。`,
      frameState(i, [...st], nums[i]),
      { vars: vars(['i', i], ['値', nums[i]], ['スタック要素数', st.length]) },
    );

    while (st.length > 0 && nums[st[st.length - 1]] < nums[i]) {
      const topIndex = st.pop();
      if (topIndex === undefined) break;
      result[topIndex] = nums[i];
      t.push(
        8,
        `スタックから idx=${topIndex}（値=${nums[topIndex]}）を取り出す。nums[${i}]=${nums[i]} が次に大きい要素なので result[${topIndex}] = ${nums[i]}。`,
        frameState(i, [...st], nums[i]),
        {
          vars: vars(
            ['取り出しidx', topIndex],
            ['取り出し値', nums[topIndex]],
            ['新しい次要素', nums[i], 'done'],
          ),
          detail: `while 条件: nums[${topIndex}]=${nums[topIndex]} < ${nums[i]} なら継続`,
        },
      );
    }

    st.push(i);
    t.push(
      10,
      `i=${i}（値=${nums[i]}）をスタックに積む。右から来た大きい要素を待つ状態になる。`,
      frameState(i, [...st], nums[i]),
      { vars: vars(['push idx', i], ['push 値', nums[i]]) },
    );
  }

  t.push(
    12,
    '走査が終わった。スタックに残った添字は右側により大きい要素が無いので result は -1 のまま。',
    frameState(null, st.map((idx) => idx), null),
    { vars: vars(['残りスタック数', st.length], ['出力', result.join(', ')]) },
  );

  return t.done(result.join(', '));
}

export const nextGreater: Lesson = {
  id: 'next-greater',
  plate: 12,
  title: '次に大きい要素',
  pattern: 'Monotonic Stack',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '右から見ていき、単調減少スタックで「次に大きい値」を見つける。ポップした要素の答えが確定する。',
  tags: ['Monotonic Stack', 'スタック', '次の要素'],
  problem:
    '配列の各要素について、右側で最初に現れるより大きい値を求めよ。存在しなければ -1 とする。入力はカンマ区切りの整数列。出力はカンマ区切りの整数列。',
  inputSpec: 'カンマ区切りの整数列を入力する。例: 2, 1, 2, 4, 3',
  outputSpec: '各要素の「右で最初に大きい値」。無ければ -1 をカンマ区切りで返す。例: 4, 2, 4, -1, -1',
  constraints: ['1 ≤ 配列長 ≤ 10^4', '−10^9 ≤ nums[i] ≤ 10^9（教材例は小さい整数）'],
  applicability: [
    '「右側で最初に条件を満たす要素」を効率よく求めたい。',
    'スタックに入れる要素が単調性を保てる（値が降順に並ぶ）ケース。',
    'ポップした瞬間に答えが確定する問題。',
  ],
  counterexamples: [
    '左側で最初に大きい要素を求める場合は走査方向や判定を変える必要がある。',
    '循環配列で「次に大きい要素」を探す場合は配列を2周するなどの工夫が要る。',
  ],
  insight:
    'スタックにはまだ答えが決まっていない添字を「値が降順になるように」保持する。新しい nums[i] が来たとき、スタック頂上の値 < nums[i] なら、その頂上の「次に大きい要素」は nums[i] で確定する。これを繰り返しポップしてから i を積む。stack レイヤーで添字と値を表示する。',
  pitfalls: [
    'スタックに値を入れるのではなく添字を入れると、後で nums[添字] を参照できる。',
    'while の条件を「<=」にすると、同じ値の扱いで問題が変わる（この問題は「より大きい値」なので「<」）。',
    '右端まで見ても答えが見つからない要素は -1 のままにする。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各要素は高々1回push、1回popされる。' },
  bruteForce: {
    name: '各要素について右側を線形探索',
    time: 'O(n^2)',
    space: 'O(1)',
    description: 'i ごとに j=i+1..n-1 を見て最初に大きい値を探す。配列が長いと遅い。',
  },
  defaultInput: '2, 1, 2, 4, 3',
  presets: [
    { label: '基本', input: '2, 1, 2, 4, 3' },
    { label: '単調増加', input: '1, 2, 3, 4' },
    { label: '単調減少', input: '4, 3, 2, 1' },
    { label: '例', input: '5, 5, 5, 5' },
  ],
  code: {
    ts: `function nextGreater(nums: number[]): number[] {
  const n = nums.length;
  const result = Array(n).fill(-1);
  const stack: number[] = [];
  for (let i = 0; i < n; i++) {
    while (stack.length > 0 && nums[stack[stack.length - 1]] < nums[i]) {
      const idx = stack.pop()!;
      result[idx] = nums[i];
    }
    stack.push(i);
  }
  return result;
}`,
    python: `def next_greater(nums):
    n = len(nums)
    result = [-1] * n
    stack = []
    for i in range(n):
        while stack and nums[stack[-1]] < nums[i]:
            idx = stack.pop()
            result[idx] = nums[i]
        stack.append(i)
    return result`,
    go: `func nextGreater(nums []int) []int {
	n := len(nums)
	result := make([]int, n)
	for i := range result {
		result[i] = -1
	}
	stack := []int{}
	for i := 0; i < n; i++ {
		for len(stack) > 0 && nums[stack[len(stack)-1]] < nums[i] {
			idx := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			result[idx] = nums[i]
		}
		stack = append(stack, i)
	}
	return result
}`,
  },
  run,
  cases: [
    { label: '基本', input: '2, 1, 2, 4, 3', expect: '4, 2, 4, -1, -1' },
    { label: '単調増加', input: '1, 2, 3, 4', expect: '2, 3, 4, -1' },
    { label: '単調減少', input: '4, 3, 2, 1', expect: '-1, -1, -1, -1' },
    { label: '同じ値', input: '5, 5, 5, 5', expect: '-1, -1, -1, -1' },
    { label: '例2', input: '1, 3, 2, 4', expect: '3, 4, 4, -1' },
  ],
  related: ['largest-rectangle', 'binary-search-bound'],
};