import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function ternarySearchPeak(nums: number[]): number {
  let left = 0;
  let right = nums.length - 1;
  while (right - left > 2) {
    const m1 = left + Math.floor((right - left) / 3);
    const m2 = right - Math.floor((right - left) / 3);
    if (nums[m1] < nums[m2]) {
      left = m1;
    } else {
      right = m2;
    }
  }
  let best = left;
  for (let i = left + 1; i <= right; i++) {
    if (nums[i] > nums[best]) best = i;
  }
  return best;
}`;

const CODE_PYTHON = `def ternary_search_peak(nums):
    left = 0
    right = len(nums) - 1
    while right - left > 2:
        m1 = left + (right - left) // 3
        m2 = right - (right - left) // 3
        if nums[m1] < nums[m2]:
            left = m1
        else:
            right = m2
    best = left
    for i in range(left + 1, right + 1):
        if nums[i] > nums[best]:
            best = i
    return best`;

const CODE_GO = `func ternarySearchPeak(nums []int) int {
	left := 0
	right := len(nums) - 1
	for right-left > 2 {
		m1 := left + (right-left)/3
		m2 := right - (right-left)/3
		if nums[m1] < nums[m2] {
			left = m1
		} else {
			right = m2
		}
	}
	best := left
	for i := left + 1; i <= right; i++ {
		if nums[i] > nums[best] {
			best = i
		}
	}
	return best
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 3, max: 15, name: '数列' });
  let peaks = 0;
  let peakIndex = -1;
  for (let i = 0; i < nums.length; i++) {
    const leftOk = i === 0 || nums[i] > nums[i - 1];
    const rightOk = i === nums.length - 1 || nums[i] > nums[i + 1];
    if (leftOk && rightOk) {
      peaks++;
      peakIndex = i;
    }
  }
  // 単峰性: 増加してから減少する（最大はちょうど 1 つ、端は除く厳密な山）
  let up = true;
  let sawDown = false;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) throw new InputError('隣り合う値が同じです。単峰（上って下る）になるようにしてください。');
    if (up) {
      if (nums[i] < nums[i - 1]) {
        up = false;
        sawDown = true;
      }
    } else {
      if (nums[i] > nums[i - 1]) {
        throw new InputError('上がり下がりが 2 回以上あります。山が 1 つの単峰列にしてください。');
      }
      sawDown = true;
    }
  }
  if (peaks !== 1 || peakIndex === 0 || peakIndex === nums.length - 1) {
    throw new InputError('最大値が端にあるか、山が 1 つではありません。内側に頂点が 1 つある単峰列にしてください。');
  }
  if (!sawDown) throw new InputError('まだ上り続けています。頂点のあとに下りが必要です。');
  return nums;
}

function run(raw: string) {
  const nums = parse(raw);
  const t = new TraceBuilder();
  let left = 0;
  let right = nums.length - 1;

  t.push(2, '探索範囲 [left, right] を配列全体に置く。', {
    arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, '探索範囲', 'active')], pointers: [ptr(left, 'L', 'active'), ptr(right, 'R', 'active')] })],
  }, { vars: vars(['left', left], ['right', right]) });

  while (right - left > 2) {
    const m1 = left + Math.floor((right - left) / 3);
    const m2 = right - Math.floor((right - left) / 3);
    t.push(4, '範囲を 3 等分する 2 点 m1=' + String(m1) + ', m2=' + String(m2) + ' を取る。', {
      arrays: [arr(nums, {
        label: 'nums',
        ranges: [range(left, right, '探索範囲', 'active')],
        pointers: [ptr(m1, 'm1', 'compare'), ptr(m2, 'm2', 'compare')],
        marks: [{ index: m1, tone: 'compare' as const }, { index: m2, tone: 'compare' as const }],
      })],
    }, { vars: vars(['left', left], ['right', right], ['m1', m1], ['m2', m2], ['nums[m1]', nums[m1]], ['nums[m2]', nums[m2]]) });

    if (nums[m1] < nums[m2]) {
      left = m1;
      t.push(7, 'nums[m1] < nums[m2] なので頂点は m1 より右にある。左端を m1 に寄せる。', {
        arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, '残す範囲', 'active')], pointers: [ptr(m1, 'm1', 'muted'), ptr(m2, 'm2', 'done')] })],
      }, { vars: vars(['left', left, 'active'], ['right', right]) });
    } else {
      right = m2;
      t.push(9, 'nums[m1] >= nums[m2] なので頂点は m2 より左にある。右端を m2 に寄せる。', {
        arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, '残す範囲', 'active')], pointers: [ptr(m1, 'm1', 'done'), ptr(m2, 'm2', 'muted')] })],
      }, { vars: vars(['left', left], ['right', right, 'active']) });
    }
  }

  t.push(12, '範囲が十分小さくなったので、残りを素直に走査して最大を取る。', {
    arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, '最終確認', 'compare')], pointers: [ptr(left, 'L', 'compare'), ptr(right, 'R', 'compare')] })],
  }, { vars: vars(['left', left], ['right', right]) });

  let best = left;
  for (let i = left + 1; i <= right; i++) {
    if (nums[i] > nums[best]) best = i;
  }
  t.push(14, '残った範囲の最大値は index ' + String(best) + '（値 ' + String(nums[best]) + '）。', {
    arrays: [arr(nums, { label: 'nums', pointers: [ptr(best, 'best', 'done')], marks: [{ index: best, tone: 'done' as const }] })],
  }, { vars: vars(['best', best, 'done'], ['値', nums[best], 'done']) });

  return t.done(String(best));
}

export const ternarySearchLesson: Lesson = {
  id: 'ternary-search',
  plate: 52,
  title: '三分探索で山の頂点を探す',
  pattern: 'Ternary Search — 単峰最大',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '上って下る単峰列で 2 点を比べ、頂点のない側を捨てて最大位置を絞り込む。',
  tags: ['三分探索', '単峰関数', '探索'],
  problem:
    '整数列 nums はある位置まで厳密に増加し、その後は厳密に減少する（単峰）。最大値の添字（0 始まり）を返せ。値の比較だけで、全探索より少ない回数で頂点にたどり着くことを考える。',
  inputSpec: '単峰な整数列をカンマ区切りで 1 行で与える。例: 1, 3, 8, 12, 9, 5, 2',
  outputSpec: '最大値の添字（0 始まりの整数）。',
  constraints: ['3 ≤ nums.length ≤ 10^5（図では 15 要素まで）', '最大値は端ではなく内側に 1 つだけ', '隣り合う値は等しくない'],
  applicability: [
    '列（または関数）が単峰：ある点まで増加し、その後減少する。',
    '傾きは分からないが、2 点の値の大小は比較できる。',
    '最大値（または最小値に反転した形）の位置だけ分かればよい。',
  ],
  counterexamples: [
    '山が複数ある（増減を繰り返す）列には使えない。局所最大を捨て間違える。',
    '平坦な区間（同じ値が続く）があると、どちらへ捨てるか決められず壊れる。',
    '単調増加/減少だけなら二分探索や線形走査の方が素直。',
  ],
  insight:
    '単峰列では m1 < m2 なら m1 は頂点より左側（まだ上り坂）にあり、頂点は m1 より右にしかない。逆なら m2 より右は下り坂なので捨てられる。1 回の比較で範囲を約 2/3 に縮められる。',
  pitfalls: [
    '離散列では区間が小さくなったら最後に数個を直接確認する（端の計算で同点に迷わないため）。',
    '「m1 と m2 のどちらが大きいか」だけで捨てる側を決める。値の差の大きさは使わない。',
    '最小値を探す問題は符号を反転するか、不等号を逆にして同じ形にできる。',
  ],
  complexity: { time: 'O(log n)', space: 'O(1)', note: '1 回で候補が約 2/3 に縮む。' },
  bruteForce: {
    name: '全探索で最大を探す',
    time: 'O(n)',
    space: 'O(1)',
    description: '先頭から順に最大値を更新する。単峰という性質を使っていない。',
  },
  defaultInput: '1, 3, 8, 12, 9, 5, 2',
  presets: [
    { label: '基本', input: '1, 3, 8, 12, 9, 5, 2' },
    { label: '頂点が左寄り', input: '2, 9, 7, 5, 3, 1' },
    { label: '頂点が右寄り', input: '1, 2, 4, 7, 9, 6' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 3, 8, 12, 9, 5, 2', expect: '3' },
    { label: '頂点が左寄り', input: '2, 9, 7, 5, 3, 1', expect: '1' },
    { label: '頂点が右寄り', input: '1, 2, 4, 7, 9, 6', expect: '4' },
    { label: '最小サイズ', input: '1, 5, 2', expect: '1' },
  ],
  related: ['binary-search-bound', 'search-rotated'],
};
