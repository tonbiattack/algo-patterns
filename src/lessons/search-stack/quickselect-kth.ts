import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Input {
  nums: number[];
  k: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「数列 | k」の形式です（例: 7, 2, 1, 8, 6, 3, 5, 4 | 3）。');
  }
  const nums = parseNumberList(parts[0], { min: 1, max: 10, name: '数列' });
  const k = parseInteger(parts[1], { name: 'k' });
  if (k < 1 || k > nums.length) {
    throw new InputError(`k は 1 以上 ${nums.length} 以下にしてください。`);
  }
  return { nums, k };
}

const CODE_TS = `function quickselectKth(nums: number[], k: number): number {
  let left = 0;
  let right = nums.length - 1;
  const target = k - 1;
  while (left <= right) {
    const pivot = nums[right];
    let store = left;
    for (let i = left; i < right; i++) {
      if (nums[i] <= pivot) {
        [nums[store], nums[i]] = [nums[i], nums[store]];
        store++;
      }
    }
    [nums[store], nums[right]] = [nums[right], nums[store]];
    if (store === target) return nums[store];
    if (store < target) left = store + 1;
    else right = store - 1;
  }
  return nums[left];
}`;

const CODE_PY = `def quickselect_kth(nums, k):
    left = 0
    right = len(nums) - 1
    target = k - 1
    while left <= right:
        pivot = nums[right]
        store = left
        for i in range(left, right):
            if nums[i] <= pivot:
                nums[store], nums[i] = nums[i], nums[store]
                store += 1
        nums[store], nums[right] = nums[right], nums[store]
        if store == target:
            return nums[store]
        if store < target:
            left = store + 1
        else:
            right = store - 1
    return nums[left]`;

const CODE_GO = `func quickselectKth(nums []int, k int) int {
	left := 0
	right := len(nums) - 1
	target := k - 1
	for left <= right {
		pivot := nums[right]
		store := left
		for i := left; i < right; i++ {
			if nums[i] <= pivot {
				nums[store], nums[i] = nums[i], nums[store]
				store++
			}
		}
		nums[store], nums[right] = nums[right], nums[store]
		if store == target {
			return nums[store]
		}
		if store < target {
			left = store + 1
		} else {
			right = store - 1
		}
	}
	return nums[left]
}`;

function run(raw: string): Trace {
  const { nums, k } = parse(raw);
  const a = nums.slice();
  const t = new TraceBuilder();
  let left = 0;
  let right = a.length - 1;
  const target = k - 1;

  const frame = (lo: number, hi: number, i: number | null, store: number | null, pivotIdx: number | null) => ({
    arrays: [
      arr(a, {
        label: 'nums',
        ranges: [range(lo, hi, '探索範囲', 'compare')],
        pointers: [
          ...(i !== null ? [ptr(i, 'i', 'active')] : []),
          ...(store !== null ? [ptr(store, 'store', 'warn')] : []),
          ...(pivotIdx !== null ? [ptr(pivotIdx, 'pivot', 'done')] : []),
        ],
        marks:
          store !== null && i !== null && i !== store
            ? [
                { index: store, tone: 'warn' as const },
                { index: i, tone: 'active' as const },
              ]
            : [],
      }),
    ],
    caption: `範囲 [${lo}, ${hi}]`,
  });

  t.push(2, `k=${k} 番目に小さい要素（0 始まりで index ${target}）を探す。`, frame(0, a.length - 1, null, null, null), {
    vars: vars(['k', k], ['target', target]),
  });

  while (left <= right) {
    const pivot = a[right];
    t.push(6, `範囲 [${left}, ${right}] の右端 ${pivot} をピボットにする。`, frame(left, right, null, left, right), {
      vars: vars(['left', left], ['right', right], ['pivot', pivot, 'done']),
    });
    let store = left;
    for (let i = left; i < right; i++) {
      t.push(8, `i=${i} の値 ${a[i]} を pivot ${pivot} と比べる。`, frame(left, right, i, store, right), {
        vars: vars(['i', i], ['nums[i]', a[i]], ['pivot', pivot], ['store', store]),
      });
      if (a[i] <= pivot) {
        [a[store], a[i]] = [a[i], a[store]];
        t.push(10, `${a[store]} <= ${pivot} なので store=${store} と交換し、store を進める。`, frame(left, right, i, store + 1, right), {
          vars: vars(['swap', `${i}<->${store}`], ['store', store + 1, 'active']),
        });
        store++;
      }
    }
    [a[store], a[right]] = [a[right], a[store]];
    t.push(14, `ピボットを store=${store} に置く。ピボットの確定位置が分かった。`, frame(left, right, null, store, store), {
      vars: vars(['store', store, 'done'], ['pivot', a[store], 'done']),
      detail: 'store の左は pivot 以下、右は pivot より大きい（この分割方式の場合）。',
    });

    if (store === target) {
      t.push(15, `store が target ${target} と一致。答えは ${a[store]}。`, frame(left, right, null, store, store), {
        vars: vars(['答え', a[store], 'done']),
      });
      return t.done(String(a[store]));
    }
    if (store < target) {
      t.push(16, `store ${store} < target ${target} なので右側だけ探す。`, frame(left, right, null, store, store), {
        vars: vars(['left', store + 1], ['target', target]),
      });
      left = store + 1;
    } else {
      t.push(17, `store ${store} > target ${target} なので左側だけ探す。`, frame(left, right, null, store, store), {
        vars: vars(['right', store - 1], ['target', target]),
      });
      right = store - 1;
    }
  }

  t.push(19, `探索終了。答えは ${a[left]}。`, frame(left, Math.min(right, a.length - 1), null, left, left), {
    vars: vars(['答え', a[left], 'done']),
  });
  return t.done(String(a[left]));
}

export const quickselectKth: Lesson = {
  id: 'quickselect-kth',
  plate: 48,
  title: 'クイックセレクトで k 番目',
  pattern: 'Quickselect — 部分的な分割',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: 'クイックソートの分割だけを使い、k 番目が入る側だけを再帰的に絞る。',
  tags: ['Quickselect', '分割', '選択'],
  problem:
    'テスト結果の点数から「小さい方から k 番目」の点数だけ知りたい。整数列 nums と k（1 始まり）が与えられる。配列を完全にソートせずに、k 番目に小さい値を返せ。',
  inputSpec: '「数列 | k」の形式。例: 7, 2, 1, 8, 6, 3, 5, 4 | 3',
  outputSpec: 'k 番目に小さい値（整数）。',
  constraints: ['1 ≤ k ≤ nums.length ≤ 10^4（教材例は短い）', '値は整数（重複あり可）', 'k は 1 始まり'],
  applicability: [
    '中央値や k 番目など、1 つの順位だけ欲しい。',
    '全体ソートは情報が過剰。',
    '分割後に答えが入る片側だけ残せる。',
  ],
  counterexamples: [
    '全要素の順序が必要なら、結局ソートが必要。',
    '最悪計算量を強く避けたい場合はピボット選択や別手法の検討が要る。',
    '重複が多いデータで 3-way partition を使わない実装は遅くなることがある。',
  ],
  insight:
    '分割（partition）が終わると、ピボットは最終的な正しい位置に置かれる。欲しいのがその位置なら終了、左なら左側だけ、右なら右側だけを見ればよい。',
  pitfalls: [
    'k は 1 始まりだが、配列添字は 0 始まり。target = k-1 を使う。',
    '分割後に探索範囲を片側へ絞るのを忘れると、ただの遅い分割になる。',
    'ピボットを範囲の右端に固定するこの実装は分かりやすいが、偏った入力で遅くなりうる。',
  ],
  complexity: { time: '平均 O(n)、最悪 O(n^2)', space: 'O(1)', note: '毎回片側だけに進めば平均で線形。ピボットが偏ると悪化する。' },
  bruteForce: {
    name: 'ソートして k 番目を返す',
    time: 'O(n log n)',
    space: 'O(1)〜O(n)',
    description: '配列全体を並べ替えてから取り出す。簡単だが必要以上に並べる。',
  },
  defaultInput: '7, 2, 1, 8, 6, 3, 5, 4 | 3',
  presets: [
    { label: '基本', input: '7, 2, 1, 8, 6, 3, 5, 4 | 3' },
    { label: '最小', input: '5, 1, 5, 2 | 1' },
    { label: '重複あり', input: '3, 2, 1, 2, 3 | 4' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '7, 2, 1, 8, 6, 3, 5, 4 | 3', expect: '3' },
    { label: '最小', input: '5, 1, 5, 2 | 1', expect: '1' },
    { label: '最大', input: '5, 1, 5, 2 | 4', expect: '5' },
    { label: '重複あり', input: '3, 2, 1, 2, 3 | 4', expect: '3' },
  ],
  related: ['top-k-frequent', 'binary-search-answer'],
};