import type { Lesson } from '../../engine/lesson';
import { arr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';

const CODE_TS = `function rotateArray(nums: number[], k: number): number[] {
  const n = nums.length;
  if (n === 0) return nums;
  k = ((k % n) + n) % n;
  reverse(nums, 0, n - 1);
  reverse(nums, 0, k - 1);
  reverse(nums, k, n - 1);
  return nums;
}

function reverse(nums: number[], left: number, right: number): void {
  while (left < right) {
    const tmp = nums[left];
    nums[left] = nums[right];
    nums[right] = tmp;
    left++;
    right--;
  }
}`;

const CODE_PYTHON = `def rotate_array(nums, k):
    n = len(nums)
    if n == 0:
        return nums
    k = k % n

    def reverse(left, right):
        while left < right:
            nums[left], nums[right] = nums[right], nums[left]
            left += 1
            right -= 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
    return nums`;

const CODE_GO = `func rotateArray(nums []int, k int) []int {
	n := len(nums)
	if n == 0 {
		return nums
	}
	k = ((k % n) + n) % n
	reverse(nums, 0, n-1)
	reverse(nums, 0, k-1)
	reverse(nums, k, n-1)
	return nums
}

func reverse(nums []int, left int, right int) {
	for left < right {
		tmp := nums[left]
		nums[left] = nums[right]
		nums[right] = tmp
		left++
		right--
	}
}`;

interface Input {
  nums: number[];
  k: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「配列 | k」の形式です（例: 1, 2, 3, 4, 5, 6, 7 | 3）。');
  }
  const t = parts[0].trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  const nums = t === '' || t === '-' ? [] : parseNumberList(t, { min: 1, max: 12, name: '配列' });
  const k = parseInteger(parts[1], { name: 'k' });
  if (k < 0) throw new InputError('k は 0 以上にしてください。');
  return { nums, k };
}

function fmt(nums: number[]): string {
  return '[' + nums.join(', ') + ']';
}

function reverse(nums: number[], left: number, right: number): void {
  while (left < right) {
    const tmp = nums[left];
    nums[left] = nums[right];
    nums[right] = tmp;
    left++;
    right--;
  }
}

function run(raw: string) {
  const { nums, k: kRaw } = parse(raw);
  const t = new TraceBuilder();
  const work = nums.slice();
  const n = work.length;
  if (n === 0) {
    t.push(2, '配列が空なので、そのまま返す。', { arrays: [arr([], { label: 'nums' })] }, { vars: vars(['答え', '[]', 'done']) });
    return t.done('[]');
  }
  const k = ((kRaw % n) + n) % n;

  t.push(4, 'k=' + String(kRaw) + ' を配列長 ' + String(n) + ' で割った余りに正規化する。実質 k=' + String(k) + '。', {
    arrays: [arr(work, { label: 'nums' })],
  }, { vars: vars(['n', n], ['k(元)', kRaw], ['k', k, 'active']) });

  // step 1 reverse all
  reverse(work, 0, n - 1);
  t.push(5, '配列全体を反転する。', {
    arrays: [arr(work, { label: 'nums', ranges: [range(0, n - 1, '全体反転', 'active')] })],
  }, { vars: vars(['範囲', '0..' + String(n - 1)]) });

  // step 2 reverse first k
  if (k > 0) {
    reverse(work, 0, k - 1);
    t.push(6, '先頭 k=' + String(k) + ' 要素を反転して、回転後の前半を元の順に戻す。', {
      arrays: [arr(work, { label: 'nums', ranges: [range(0, k - 1, '前半', 'done'), ...(k < n ? [range(k, n - 1, '後半', 'muted')] : [])] })],
    }, { vars: vars(['k', k], ['前半', fmt(work.slice(0, k)), 'done']) });
  } else {
    t.push(6, 'k=0 なので前半の反転は不要。', { arrays: [arr(work, { label: 'nums' })] }, { vars: vars(['k', k]) });
  }

  // step 3 reverse rest
  if (k < n) {
    reverse(work, k, n - 1);
    t.push(7, '残りの後半を反転して、元の順に戻す。', {
      arrays: [arr(work, { label: 'nums', ranges: [range(0, k - 1, '前半', 'done'), range(k, n - 1, '後半', 'done')] })],
    }, { vars: vars(['後半', fmt(work.slice(k)), 'done']) });
  } else {
    t.push(7, '後半は空なので反転不要。', { arrays: [arr(work, { label: 'nums' })] }, { vars: vars() });
  }

  t.push(8, '完成。右に ' + String(k) + ' 回転した結果は ' + fmt(work) + '。', {
    arrays: [arr(work, { label: 'nums', marks: work.map((_, i) => ({ index: i, tone: 'done' as const })) })],
  }, { vars: vars(['結果', fmt(work), 'done']) });

  return t.done(fmt(work));
}

export const rotateArrayLesson: Lesson = {
  id: 'rotate-array',
  plate: 58,
  title: '配列の右回転',
  pattern: 'Reverse — 3 回の反転',
  category: 'array-string',
  difficulty: 'basic',
  summary: '全体反転・前半反転・後半反転の 3 手で、配列を右に k 回転させる。',
  tags: ['配列', '反転', 'in-place'],
  problem:
    '整数配列 nums と非負整数 k が与えられる。配列を右に k 回転させた結果を返せ。右回転とは末尾の要素が先頭に回る操作で、これを k 回行う。追加配列を使わない反転法で考える。',
  inputSpec: '配列と k を「|」で区切って 1 行で与える。例: 1, 2, 3, 4, 5, 6, 7 | 3',
  outputSpec: '回転後の配列（例: [5, 6, 7, 1, 2, 3, 4]）。',
  constraints: ['0 ≤ nums.length ≤ 10^5（図では 12 要素まで）', '0 ≤ k ≤ 10^9', '要素は整数（負数も可）'],
  applicability: [
    '配列を一定回数シフトした結果が欲しい。',
    'k が配列長より大きくなりうる（剰余で正規化する）。',
    '追加メモリを O(1) に抑えたい。',
  ],
  counterexamples: [
    '回転ではなく「k 番目の要素を取る」だけなら、インデックス計算だけで十分。',
    '連結リストの回転はポインタ付け替えが中心で、配列の反転法とは手順が違う。',
  ],
  insight:
    '全体を反転すると末尾側が前に来るが順序が逆になる。そこで前半 k 個と後半をそれぞれ反転して元の順に戻すと、ちょうど右回転になる。k は n で割った余りだけが意味を持つ。',
  pitfalls: [
    'k が n より大きいので必ず k % n で正規化する。n=0 のときは何もしない。',
    'k=0 や k が n の倍数のときは配列が変わらない。',
    '「左回転」か「右回転」かで k の意味が逆になる。問題文の向きを確認する。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '各要素は高々定数回のスワップで動く。' },
  bruteForce: {
    name: '1 回ずつ右にずらす',
    time: 'O(n * k)',
    space: 'O(1)',
    description: '末尾を取って先頭に挿入する操作を k 回繰り返す。k が大きいと遅い。',
  },
  defaultInput: '1, 2, 3, 4, 5, 6, 7 | 3',
  presets: [
    { label: '基本', input: '1, 2, 3, 4, 5, 6, 7 | 3' },
    { label: 'k が長さより大きい', input: '1, 2, 3, 4, 5 | 7' },
    { label: 'k=0', input: '9, 8, 7 | 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3, 4, 5, 6, 7 | 3', expect: '[5, 6, 7, 1, 2, 3, 4]' },
    { label: 'k が長さより大きい', input: '1, 2, 3, 4, 5 | 7', expect: '[4, 5, 1, 2, 3]' },
    { label: 'k=0', input: '9, 8, 7 | 0', expect: '[9, 8, 7]' },
    { label: '1 要素', input: '42 | 100', expect: '[42]' },
  ],
  related: ['remove-duplicates', 'next-permutation'],
};
