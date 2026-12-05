import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';

const CODE_TS = `function mergeSortedArrays(a: number[], b: number[]): number[] {
  const merged: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      merged.push(a[i]);
      i++;
    } else {
      merged.push(b[j]);
      j++;
    }
  }
  while (i < a.length) {
    merged.push(a[i]);
    i++;
  }
  while (j < b.length) {
    merged.push(b[j]);
    j++;
  }
  return merged;
}`;

const CODE_PYTHON = `def merge_sorted_arrays(a, b):
    merged = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    while i < len(a):
        merged.append(a[i])
        i += 1
    while j < len(b):
        merged.append(b[j])
        j += 1
    return merged`;

const CODE_GO = `func mergeSortedArrays(a []int, b []int) []int {
	merged := []int{}
	i := 0
	j := 0
	for i < len(a) && j < len(b) {
		if a[i] <= b[j] {
			merged = append(merged, a[i])
			i++
		} else {
			merged = append(merged, b[j])
			j++
		}
	}
	for i < len(a) {
		merged = append(merged, a[i])
		i++
	}
	for j < len(b) {
		merged = append(merged, b[j])
		j++
	}
	return merged
}`;

interface Input {
  a: number[];
  b: number[];
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「配列A | 配列B」の形式です（例: 1, 3, 5 | 2, 4, 6）。');
  }
  const parseSide = (text: string, name: string): number[] => {
    const t = text.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
    if (t === '' || t === '-') return [];
    const values = t.split(/[\s,]+/).filter(Boolean).map((part) => {
      if (!/^-?\d+$/.test(part)) throw new InputError(`「${part}」は整数ではありません。`);
      return Number(part);
    });
    if (values.length > 10) throw new InputError(`${name}は 10 個までにしてください。`);
    for (let i = 1; i < values.length; i++) {
      if (values[i] < values[i - 1]) throw new InputError(`${name}は昇順に並べてください。`);
    }
    return values;
  };
  return { a: parseSide(parts[0], '配列A'), b: parseSide(parts[1], '配列B') };
}

function fmt(nums: number[]): string {
  return '[' + nums.join(', ') + ']';
}

function run(raw: string) {
  const { a, b } = parse(raw);
  const t = new TraceBuilder();
  const merged: number[] = [];
  let i = 0;
  let j = 0;

  t.push(2, '結果を入れる空の配列 merged を用意する。', {
    arrays: [
      arr(a, { label: 'A' }),
      arr(b, { label: 'B' }),
      arr(merged, { label: 'merged' }),
    ],
  }, { vars: vars(['i', i], ['j', j]) });

  while (i < a.length && j < b.length) {
    t.push(5, 'A[' + String(i) + ']=' + String(a[i]) + ' と B[' + String(j) + ']=' + String(b[j]) + ' を比べる。', {
      arrays: [
        arr(a, { label: 'A', pointers: [ptr(i, 'i', 'compare')], marks: [{ index: i, tone: 'compare' as const }] }),
        arr(b, { label: 'B', pointers: [ptr(j, 'j', 'compare')], marks: [{ index: j, tone: 'compare' as const }] }),
        arr(merged, { label: 'merged' }),
      ],
    }, { vars: vars(['i', i], ['j', j], ['A[i]', a[i]], ['B[j]', b[j]]) });

    if (a[i] <= b[j]) {
      merged.push(a[i]);
      t.push(7, 'A[i] の方が小さい（同じなら A を優先）ので merged に追加する。', {
        arrays: [
          arr(a, { label: 'A', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'done' as const }] }),
          arr(b, { label: 'B', pointers: [ptr(j, 'j', 'muted')], marks: [{ index: j, tone: 'muted' as const }] }),
          arr(merged, { label: 'merged', marks: [{ index: merged.length - 1, tone: 'active' as const }] }),
        ],
      }, { vars: vars(['追加', a[i], 'active'], ['merged長', merged.length]) });
      i++;
      t.push(8, 'i を進める。', {
        arrays: [
          arr(a, { label: 'A', pointers: i < a.length ? [ptr(i, 'i', 'active')] : [], marks: a.map((_, idx) => ({ index: idx, tone: idx < i ? 'done' as const : 'muted' as const })) }),
          arr(b, { label: 'B', pointers: j < b.length ? [ptr(j, 'j', 'compare')] : [] }),
          arr(merged, { label: 'merged' }),
        ],
      }, { vars: vars(['i', i], ['j', j]) });
    } else {
      merged.push(b[j]);
      t.push(10, 'B[j] の方が小さいので merged に追加する。', {
        arrays: [
          arr(a, { label: 'A', pointers: [ptr(i, 'i', 'muted')], marks: [{ index: i, tone: 'muted' as const }] }),
          arr(b, { label: 'B', pointers: [ptr(j, 'j', 'active')], marks: [{ index: j, tone: 'done' as const }] }),
          arr(merged, { label: 'merged', marks: [{ index: merged.length - 1, tone: 'active' as const }] }),
        ],
      }, { vars: vars(['追加', b[j], 'active'], ['merged長', merged.length]) });
      j++;
      t.push(11, 'j を進める。', {
        arrays: [
          arr(a, { label: 'A', pointers: i < a.length ? [ptr(i, 'i', 'compare')] : [] }),
          arr(b, { label: 'B', pointers: j < b.length ? [ptr(j, 'j', 'active')] : [], marks: b.map((_, idx) => ({ index: idx, tone: idx < j ? 'done' as const : 'muted' as const })) }),
          arr(merged, { label: 'merged' }),
        ],
      }, { vars: vars(['i', i], ['j', j]) });
    }
  }

  while (i < a.length) {
    merged.push(a[i]);
    t.push(15, 'A の残り ' + String(a[i]) + ' をそのまま merged に追加する。', {
      arrays: [
        arr(a, { label: 'A', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' as const }] }),
        arr(b, { label: 'B' }),
        arr(merged, { label: 'merged', marks: [{ index: merged.length - 1, tone: 'active' as const }] }),
      ],
    }, { vars: vars(['i', i], ['追加', a[i]]) });
    i++;
  }
  while (j < b.length) {
    merged.push(b[j]);
    t.push(19, 'B の残り ' + String(b[j]) + ' をそのまま merged に追加する。', {
      arrays: [
        arr(a, { label: 'A' }),
        arr(b, { label: 'B', pointers: [ptr(j, 'j', 'active')], marks: [{ index: j, tone: 'active' as const }] }),
        arr(merged, { label: 'merged', marks: [{ index: merged.length - 1, tone: 'active' as const }] }),
      ],
    }, { vars: vars(['j', j], ['追加', b[j]]) });
    j++;
  }

  t.push(22, '両方の要素を使い切ったので merged が答え。', {
    arrays: [
      arr(a, { label: 'A' }),
      arr(b, { label: 'B' }),
      arr(merged, { label: 'merged', marks: merged.map((_, idx) => ({ index: idx, tone: 'done' as const })) }),
    ],
  }, { vars: vars(['長さ', merged.length, 'done']) });

  return t.done(fmt(merged));
}

export const mergeSortedArraysLesson: Lesson = {
  id: 'merge-sorted-arrays',
  plate: 56,
  title: '2 つの整列配列の併合',
  pattern: 'Two Pointers — 併合',
  category: 'array-string',
  difficulty: 'basic',
  summary: '2 本のポインタで先頭同士を比べ、小さい方から取り出して 1 本に併合する。',
  tags: ['Two Pointers', '配列', 'マージ'],
  problem:
    '昇順に整列した 2 つの整数配列 A, B が与えられる。2 つの要素をすべて含む、昇順に整列した 1 つの配列を返せ。A と B はそれぞれすでに整列していることを利用する。',
  inputSpec: '配列Aと配列Bを「|」で区切って 1 行で与える。空の配列は「-」と書ける。例: 1, 3, 5 | 2, 4, 6',
  outputSpec: '併合後の配列を JSON 風の文字列で返す（例: [1, 2, 3, 4, 5, 6]）。',
  constraints: ['0 ≤ A.length, B.length ≤ 10^4（図では各 10 要素まで）', 'A, B はそれぞれ昇順に整列している', '要素は整数（負数も可）'],
  applicability: [
    '2 つの入力がすでに整列しており、その順序を保ったまま統合したい。',
    '先頭から見て小さい方を確定できる（マージソートの併合ステップ）。',
    '追加のランダムアクセスやソートをせず、線形時間で済ませたい。',
  ],
  counterexamples: [
    '入力が整列していないなら、まず整列するか別の方法が必要。',
    '片方をもう片方の末尾領域に in-place で書き戻す問題では、後ろから詰める書き方が必要になる。',
  ],
  insight:
    '両方とも昇順なので、次に来る最小の候補は常に A[i] か B[j] のどちらか。小さい方を出せば残りも同じ条件が保たれ、全体を 1 回の走査で併合できる。',
  pitfalls: [
    'どちらかが尽きたら、残りは比較なしでそのまま追加できる。',
    '同値のときどちらを先に出すかで安定性が変わる（この実装は A を優先）。',
    '空配列を入力として許すか、境界条件を確認する。',
  ],
  complexity: { time: 'O(n + m)', space: 'O(n + m)', note: 'n, m は各配列の長さ。出力配列ぶんの追加領域が必要。' },
  bruteForce: {
    name: '連結してからソートする',
    time: 'O((n+m) log (n+m))',
    space: 'O(n+m)',
    description: '2 つをつなげて一般のソートをかける。入力が整列済みという性質を使っていない。',
  },
  defaultInput: '1, 3, 5 | 2, 4, 6',
  presets: [
    { label: '基本', input: '1, 3, 5 | 2, 4, 6' },
    { label: '片方が空', input: '- | 1, 2, 3' },
    { label: '重なりなし', input: '1, 2 | 5, 6, 7' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 3, 5 | 2, 4, 6', expect: '[1, 2, 3, 4, 5, 6]' },
    { label: '片方が空', input: '- | 1, 2, 3', expect: '[1, 2, 3]' },
    { label: '重複あり', input: '1, 2, 2 | 2, 3', expect: '[1, 2, 2, 2, 3]' },
    { label: '重なりなし', input: '4, 5 | 1, 2', expect: '[1, 2, 4, 5]' },
  ],
  related: ['two-sum-sorted', 'merge-intervals'],
};
