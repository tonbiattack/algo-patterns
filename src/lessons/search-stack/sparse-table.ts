import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';

const CODE_TS = `function sparseTableMin(nums: number[], left: number, right: number): number {
  const n = nums.length;
  const log: number[] = Array(n + 1).fill(0);
  for (let i = 2; i <= n; i++) {
    log[i] = log[Math.floor(i / 2)] + 1;
  }
  const kMax = log[n];
  const st: number[][] = Array.from({ length: kMax + 1 }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    st[0][i] = nums[i];
  }
  for (let k = 1; k <= kMax; k++) {
    const len = 1 << k;
    const half = len >> 1;
    for (let i = 0; i + len <= n; i++) {
      st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + half]);
    }
  }
  const k = log[right - left + 1];
  const len = 1 << k;
  return Math.min(st[k][left], st[k][right - len + 1]);
}`;

const CODE_PYTHON = `def sparse_table_min(nums, left, right):
    n = len(nums)
    log = [0] * (n + 1)
    for i in range(2, n + 1):
        log[i] = log[i // 2] + 1
    k_max = log[n]
    st = [[0] * n for _ in range(k_max + 1)]
    for i in range(n):
        st[0][i] = nums[i]
    for k in range(1, k_max + 1):
        length = 1 << k
        half = length >> 1
        for i in range(n - length + 1):
            st[k][i] = min(st[k - 1][i], st[k - 1][i + half])
    k = log[right - left + 1]
    length = 1 << k
    return min(st[k][left], st[k][right - length + 1])`;

const CODE_GO = `func sparseTableMin(nums []int, left int, right int) int {
	n := len(nums)
	log := make([]int, n+1)
	for i := 2; i <= n; i++ {
		log[i] = log[i/2] + 1
	}
	kMax := log[n]
	st := make([][]int, kMax+1)
	for k := 0; k <= kMax; k++ {
		st[k] = make([]int, n)
	}
	for i := 0; i < n; i++ {
		st[0][i] = nums[i]
	}
	for k := 1; k <= kMax; k++ {
		length := 1 << k
		half := length >> 1
		for i := 0; i+length <= n; i++ {
			a := st[k-1][i]
			b := st[k-1][i+half]
			if a < b {
				st[k][i] = a
			} else {
				st[k][i] = b
			}
		}
	}
	k := log[right-left+1]
	length := 1 << k
	a := st[k][left]
	b := st[k][right-length+1]
	if a < b {
		return a
	}
	return b
}`;

interface Input {
  nums: number[];
  left: number;
  right: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 3) {
    throw new InputError('入力は「数列 | 左 | 右」の形式です（例: 3, 1, 4, 1, 5 | 1 | 3）。');
  }
  const nums = parseNumberList(parts[0], { min: 1, max: 8, name: '数列' });
  const left = parseInteger(parts[1], { name: '左' });
  const right = parseInteger(parts[2], { name: '右' });
  if (left < 0 || right < 0 || left >= nums.length || right >= nums.length) {
    throw new InputError('左と右は 0 以上 ' + String(nums.length - 1) + ' 以下にしてください。');
  }
  if (left > right) {
    throw new InputError('左は右以下にしてください。');
  }
  return { nums, left, right };
}

function run(raw: string) {
  const { nums, left, right } = parse(raw);
  const t = new TraceBuilder();
  const n = nums.length;
  const log: number[] = Array(n + 1).fill(0);
  for (let i = 2; i <= n; i++) {
    log[i] = log[Math.floor(i / 2)] + 1;
  }
  const kMax = log[n];
  const st: number[][] = Array.from({ length: kMax + 1 }, () => Array(n).fill(0));

  t.push(3, 'log[i] = floor(log2(i)) を前計算する。区間の長さから使う段を決める表。', {
    arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, 'query', 'done')] })],
  }, { vars: vars(['n', n], ['kMax', kMax]) });

  for (let i = 0; i < n; i++) {
    st[0][i] = nums[i];
  }
  t.push(10, 'k=0（長さ 1）の行は、各要素そのもの。', {
    arrays: [
      arr(nums, { label: 'nums' }),
      arr(st[0], { label: 'st[0]（長さ 1）' }),
    ],
  }, { vars: vars(['k', 0]) });

  for (let k = 1; k <= kMax; k++) {
    const len = 1 << k;
    const half = len >> 1;
    t.push(12, 'k=' + String(k) + '（長さ ' + String(len) + '）の行を作る。2 つの半分の最小値を比べる。', {
      arrays: [
        arr(nums, { label: 'nums' }),
        arr(st[k - 1], { label: 'st[' + String(k - 1) + ']（長さ ' + String(half) + '）' }),
      ],
    }, { vars: vars(['k', k], ['len', len], ['half', half]) });
    for (let i = 0; i + len <= n; i++) {
      const a = st[k - 1][i];
      const b = st[k - 1][i + half];
      st[k][i] = Math.min(a, b);
      t.push(16, 'st[' + String(k) + '][' + String(i) + '] = min(st[' + String(k - 1) + '][' + String(i) + ']=' + String(a) + ', st[' + String(k - 1) + '][' + String(i + half) + ']=' + String(b) + ') = ' + String(st[k][i]) + '。', {
        arrays: [
          arr(nums, { label: 'nums', ranges: [range(i, i + len - 1, 'len=' + String(len), 'active')] }),
          arr(st[k], { label: 'st[' + String(k) + ']（長さ ' + String(len) + '）', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' as const }] }),
        ],
      }, { vars: vars(['k', k], ['i', i], ['左半分', a], ['右半分', b], ['最小', st[k][i], 'done']) });
    }
  }

  const k = log[right - left + 1];
  const len = 1 << k;
  const leftBlock = st[k][left];
  const rightBlock = st[k][right - len + 1];
  const ans = Math.min(leftBlock, rightBlock);
  t.push(19, '区間長 ' + String(right - left + 1) + ' に対して k=' + String(k) + '（長さ ' + String(len) + '）のブロックを 2 つ重ねて覆う。', {
    arrays: [
      arr(nums, {
        label: 'nums',
        ranges: [
          range(left, left + len - 1, '左ブロック', 'compare'),
          range(right - len + 1, right, '右ブロック', 'active'),
        ],
        marks: nums.map((_, i) => ({ index: i, tone: i >= left && i <= right ? 'done' as const : 'muted' as const })),
      }),
    ],
  }, { vars: vars(['left', left], ['right', right], ['k', k], ['len', len]) });

  t.push(21, '答えは min(st[' + String(k) + '][' + String(left) + ']=' + String(leftBlock) + ', st[' + String(k) + '][' + String(right - len + 1) + ']=' + String(rightBlock) + ') = ' + String(ans) + '。', {
    arrays: [
      arr(nums, {
        label: 'nums',
        ranges: [range(left, right, 'query', 'done')],
        marks: nums.map((_, i) => ({ index: i, tone: i >= left && i <= right ? 'done' as const : 'muted' as const })),
      }),
    ],
  }, { vars: vars(['左ブロック', leftBlock, 'compare'], ['右ブロック', rightBlock, 'compare'], ['答え', ans, 'done']) });

  return t.done(String(ans));
}

export const sparseTableLesson: Lesson = {
  id: 'sparse-table',
  plate: 51,
  title: 'Sparse Table で区間最小',
  pattern: 'Sparse Table — 区間最小',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '2 のべき乗長の最小値を前計算し、重なる 2 ブロックで区間最小を O(1) で求める。',
  tags: ['Sparse Table', '区間最小', '前計算'],
  problem:
    '整数列 nums と区間 [left, right]（0 始まり、両端を含む）が与えられる。配列は更新されない。この区間に含まれる値の最小値を返せ。前計算を使って、問い合わせを引き算のように軽くする方法を考える。',
  inputSpec: '数列、左端、右端を「|」で区切って 1 行で与える。例: 3, 1, 4, 1, 5, 9, 2, 6 | 2 | 7',
  outputSpec: '区間 [left, right] の最小値（整数）。',
  constraints: ['1 ≤ nums.length ≤ 10^5（図では 8 要素まで）', '0 ≤ left ≤ right < nums.length', '配列は更新されない（静的）'],
  applicability: [
    '同じ配列に対して区間最小（または最大・GCD など）を何度も聞かれる。',
    '配列が更新されない静的な問題。',
    'min のように「重ねて覆っても答えが変わらない」演算（冪等）を扱う。',
  ],
  counterexamples: [
    '区間和は重ねると二重に数えるので、この「重ねる 2 ブロック」方式は使えない（累積和を使う）。',
    '配列が頻繁に更新されるなら、Segment Tree や Fenwick Tree を考える。',
  ],
  insight:
    '長さが 2^k の区間の最小値は、長さ 2^(k-1) の 2 区間の最小値から作れる。任意の区間は同じ長さ 2^k のブロック 2 つで重ねて覆え、min は重なっても壊れないので O(1) で答えが出る。',
  pitfalls: [
    'k は区間長の floor(log2) で選ぶ。right-len+1 が左ブロックと重なっても、min なら問題ない。',
    'log 配列は 1 始まりで作る（log[1]=0, log[2]=1）。0 除算を避ける。',
    '和のクエリにこの重ね方を使うと誤りになる。重ねてよい演算かを確認する。',
  ],
  complexity: { time: 'O(n log n) 構築 / O(1) クエリ', space: 'O(n log n)', note: 'log 表の前計算は O(n)。' },
  bruteForce: {
    name: '区間を毎回走査する',
    time: 'O(n) / クエリ',
    space: 'O(1)',
    description: '問い合わせごとに left から right まで見て最小を探す。クエリが多いと同じ走査を繰り返す。',
  },
  defaultInput: '3, 1, 4, 1, 5, 9, 2, 6 | 2 | 7',
  presets: [
    { label: '基本', input: '3, 1, 4, 1, 5, 9, 2, 6 | 2 | 7' },
    { label: '全体', input: '7, 2, 5, 1, 6 | 0 | 4' },
    { label: '1 要素', input: '4, 8, 3 | 1 | 1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '3, 1, 4, 1, 5, 9, 2, 6 | 2 | 7', expect: '1' },
    { label: '全体', input: '7, 2, 5, 1, 6 | 0 | 4', expect: '1' },
    { label: '1 要素', input: '4, 8, 3 | 1 | 1', expect: '8' },
    { label: '左端', input: '2, 9, 1, 7 | 0 | 2', expect: '1' },
  ],
  related: ['range-sum-query', 'prefix-sum-2d'],
};
