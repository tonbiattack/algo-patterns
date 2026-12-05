import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';

const CODE_TS = `function nextPermutation(nums: number[]): number[] {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) {
    i--;
  }
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) {
      j--;
    }
    const tmp = nums[i];
    nums[i] = nums[j];
    nums[j] = tmp;
  }
  let left = i + 1;
  let right = nums.length - 1;
  while (left < right) {
    const tmp = nums[left];
    nums[left] = nums[right];
    nums[right] = tmp;
    left++;
    right--;
  }
  return nums;
}`;

const CODE_PYTHON = `def next_permutation(nums):
    i = len(nums) - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = len(nums) - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    left = i + 1
    right = len(nums) - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1
    return nums`;

const CODE_GO = `func nextPermutation(nums []int) []int {
	i := len(nums) - 2
	for i >= 0 && nums[i] >= nums[i+1] {
		i--
	}
	if i >= 0 {
		j := len(nums) - 1
		for nums[j] <= nums[i] {
			j--
		}
		tmp := nums[i]
		nums[i] = nums[j]
		nums[j] = tmp
	}
	left := i + 1
	right := len(nums) - 1
	for left < right {
		tmp := nums[left]
		nums[left] = nums[right]
		nums[right] = tmp
		left++
		right--
	}
	return nums
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 10, name: '配列' });
  return nums;
}

function fmt(nums: number[]): string {
  return '[' + nums.join(', ') + ']';
}

function run(raw: string) {
  const nums = parse(raw);
  const t = new TraceBuilder();
  const work = nums.slice();

  t.push(2, '右端から見て、初めて「右より小さい」位置 i（ピボット）を探す。', {
    arrays: [arr(work, { label: 'nums' })],
  }, { vars: vars(['n', work.length]) });

  let i = work.length - 2;
  while (i >= 0 && work[i] >= work[i + 1]) {
    t.push(3, 'i=' + String(i) + ': nums[' + String(i) + ']=' + String(work[i]) + ' >= nums[' + String(i + 1) + ']=' + String(work[i + 1]) + ' なので、まだ降順。左へ進む。', {
      arrays: [arr(work, { label: 'nums', pointers: [ptr(i, 'i', 'compare')], marks: [{ index: i, tone: 'compare' as const }, { index: i + 1, tone: 'muted' as const }] })],
    }, { vars: vars(['i', i]) });
    i--;
  }

  if (i >= 0) {
    t.push(5, 'ピボット i=' + String(i) + '（値 ' + String(work[i]) + '）が見つかった。ここを少しだけ大きくする。', {
      arrays: [arr(work, { label: 'nums', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' as const }] })],
    }, { vars: vars(['i', i, 'active'], ['pivot', work[i]]) });

    let j = work.length - 1;
    while (work[j] <= work[i]) {
      j--;
    }
    t.push(7, '右端から pivot より大きい最小の要素 j=' + String(j) + '（値 ' + String(work[j]) + '）を探す。', {
      arrays: [arr(work, { label: 'nums', pointers: [ptr(i, 'i', 'active'), ptr(j, 'j', 'compare')], marks: [{ index: i, tone: 'active' as const }, { index: j, tone: 'compare' as const }] })],
    }, { vars: vars(['i', i], ['j', j], ['nums[j]', work[j], 'compare']) });

    const tmp = work[i];
    work[i] = work[j];
    work[j] = tmp;
    t.push(10, 'pivot と nums[j] を交換する。', {
      arrays: [arr(work, { label: 'nums', pointers: [ptr(i, 'i', 'done'), ptr(j, 'j', 'done')], marks: [{ index: i, tone: 'done' as const }, { index: j, tone: 'done' as const }] })],
    }, { vars: vars(['swap', String(work[j]) + '<->' + String(work[i])]) });
  } else {
    t.push(5, 'ピボットが見つからない（全体が降順）。これは最後の順列なので、先頭に戻す。', {
      arrays: [arr(work, { label: 'nums', ranges: [range(0, work.length - 1, '降順', 'warn')] })],
    }, { vars: vars(['i', -1, 'warn']) });
  }

  let left = i + 1;
  let right = work.length - 1;
  t.push(13, 'i+1 以降は降順になっているので、反転して最小の並び（辞書順で次）にする。', {
    arrays: [arr(work, { label: 'nums', ranges: [range(left, right, '反転する尾部', 'active')] })],
  }, { vars: vars(['left', left], ['right', right]) });

  while (left < right) {
    const tmp = work[left];
    work[left] = work[right];
    work[right] = tmp;
    left++;
    right--;
  }
  t.push(19, '尾部を反転した結果が次の順列。', {
    arrays: [arr(work, { label: 'nums', marks: work.map((_, idx) => ({ index: idx, tone: 'done' as const })) })],
  }, { vars: vars(['結果', fmt(work), 'done']) });

  return t.done(fmt(work));
}

export const nextPermutationLesson: Lesson = {
  id: 'next-permutation',
  plate: 59,
  title: '次の順列',
  pattern: 'Permutation — ピボットと反転',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '右からピボットを見つけて交換し、尾部を反転して辞書順で次の順列を作る。',
  tags: ['配列', '順列', '辞書順'],
  problem:
    '整数配列 nums が表す順列（または並び）について、辞書順で次に大きい並びに並べ替えよ。次が存在しない場合は、最小の並び（昇順）に戻せ。結果の配列を返す。',
  inputSpec: '整数列をカンマ区切りで 1 行で与える。例: 1, 2, 3',
  outputSpec: '次の順列（例: [1, 3, 2]）。最後なら昇順に戻した配列。',
  constraints: ['1 ≤ nums.length ≤ 100（図では 10 要素まで）', '要素は整数（重複を含んでもよい）'],
  applicability: [
    '辞書順で「次の並び」をその場で生成したい。',
    '順列を 1 つずつ列挙するアルゴリズムの 1 ステップとして使う。',
    '重複要素がある並びでも、辞書順の次を定義したい。',
  ],
  counterexamples: [
    'ランダムな順列が 1 つ欲しいだけなら、Fisher-Yates シャッフルの方が適切。',
    'すべての順列を保持してソートする方法はメモリと時間が無駄に大きい。',
  ],
  insight:
    '辞書順で次にするには、できるだけ右側で「少しだけ大きく」する。右から見て最初に増加が崩れる位置 i がピボットで、右側の「pivot より大きい最小の値」と交換し、尾部を反転すると最小の増加になる。',
  pitfalls: [
    'ピボット探索は「>=」で降順を飛ばす。重複があるとき「>」だと同じ順列を返すことがある。',
    '交換後の尾部は必ず降順になっているので、反転すると昇順（最小）になる。',
    'ピボットが無い（全体が降順）場合は配列全体を反転して先頭に戻す。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '走査と反転は高々数回。' },
  bruteForce: {
    name: '全順列を列挙して次を探す',
    time: 'O(n! * n)',
    space: 'O(n! * n)',
    description: 'すべての順列を作ってソートし、現在の並びの次を返す。n が少しでも大きいと現実的でない。',
  },
  defaultInput: '1, 2, 3',
  presets: [
    { label: '基本', input: '1, 2, 3' },
    { label: '末尾から戻る', input: '3, 2, 1' },
    { label: '重複あり', input: '1, 1, 5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3', expect: '[1, 3, 2]' },
    { label: '末尾から戻る', input: '3, 2, 1', expect: '[1, 2, 3]' },
    { label: '途中', input: '1, 3, 2', expect: '[2, 1, 3]' },
    { label: '重複あり', input: '1, 1, 5', expect: '[1, 5, 1]' },
  ],
  related: ['rotate-array', 'permutations'],
};
