import type { Lesson } from '../../engine/lesson';
import { arr, vars, TraceBuilder } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 0, max: 16, name: 'nums' });
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const b = new TraceBuilder();
  const set = new Set<number>(nums);
  const unique = Array.from(set.values());
  let bestLen = 0;
  let bestStart: number | null = null;

  b.push(2, `配列から Set を作る。重複は消え、存在確認が O(1) になる。`, {
    arrays: [arr(nums, { label: 'nums' }), arr(unique, { label: 'set (values)' })],
  }, { vars: vars(['n', nums.length], ['unique', unique.length]) });

  for (let idx = 0; idx < nums.length; idx++) {
    const x = nums[idx];
    const isStart = !set.has(x - 1);
    b.push(5, `x=${x} を見る。x-1=${x - 1} が無ければここが連鎖の起点。`, {
      arrays: [
        arr(nums, { label: 'nums', pointers: [{ index: idx, label: 'i' }], marks: [{ index: idx, tone: isStart ? 'active' : 'muted' }] }),
        arr(unique, { label: 'set (values)' }),
      ],
    }, { vars: vars(['x', x], ['x-1', x - 1], ['isStart', String(isStart)]) });

    if (!isStart) {
      b.push(7, `${x - 1} があるので ${x} は起点ではない。スキップして二重カウントを防ぐ。`, {
        arrays: [arr(nums, { label: 'nums', pointers: [{ index: idx, label: 'i' }], marks: [{ index: idx, tone: 'warn' }] })],
      }, { vars: vars(['x', x, 'warn']) });
      continue;
    }

    let length = 1;
    let cur = x;
    b.push(11, `${x} は起点。${x}, ${x + 1}, ... と連続する値がある限り伸ばす。`, {
      arrays: [arr(nums, { label: 'nums', pointers: [{ index: idx, label: 'start' }], marks: [{ index: idx, tone: 'active' }] })],
    }, { vars: vars(['start', x, 'active'], ['length', length]) });

    while (set.has(cur + 1)) {
      cur += 1;
      length += 1;
      b.push(14, `${cur} が存在するので連鎖を延長。現在の長さは ${length}。`, {
        arrays: [arr(nums, { label: 'nums', pointers: [{ index: idx, label: 'start' }], marks: [{ index: idx, tone: 'active' }] })],
      }, { vars: vars(['start', x], ['cur', cur, 'compare'], ['length', length, 'compare']) });
    }

    const improved = length > bestLen;
    if (improved) {
      bestLen = length;
      bestStart = x;
    }
    b.push(18, `起点 ${x} の連鎖は長さ ${length}（${x}..${cur}）。最長は ${bestLen}。`, {
      arrays: [arr(nums, { label: 'nums', pointers: [{ index: idx, label: 'start' }], marks: [{ index: idx, tone: improved ? 'done' : 'muted' }] })],
    }, { vars: vars(['chain', `${x}..${cur}`], ['length', length], ['bestLen', bestLen, improved ? 'done' : 'muted']) });
  }

  const output = String(bestLen);
  const detail = bestStart === null ? '要素が無いので 0。' : `最長連鎖は ${bestStart} から長さ ${bestLen}。`;
  b.push(22, `走査完了。${detail}`, {
    arrays: [arr(nums, { label: 'nums' })],
  }, { vars: vars(['bestLen', bestLen, 'done']) });

  return b.done(output);
}

export const longestConsecutiveSequence: Lesson = {
  id: 'longest-consecutive-sequence',
  plate: 105,
  title: 'Longest Consecutive Sequence',
  pattern: 'Hash Set で連鎖の起点を探す',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '未ソート配列から、連続する整数列の最長長を O(n) で求める。Set で存在確認し、起点からだけ伸ばす。',
  tags: ['hash-set', 'sequence', 'array'],
  problem:
    '未ソートの整数配列 nums が与えられる。要素を並べ替えて作れる「連続する整数の列」のうち、最長の長さを返せ。アルゴリズムは O(n) で動くこと。',
  inputSpec: 'カンマまたは空白区切りの整数列。例: 100, 4, 200, 1, 3, 2',
  outputSpec: '最長の連続列の長さ（整数）を返す。',
  constraints: [
    '0 <= nums.length <= 10^5（可視化入力は 16 個まで）',
    '-10^9 <= nums[i] <= 10^9',
  ],
  applicability: [
    '値の存在だけが重要で、元の順序は関係ないとき。',
    'ソート O(n log n) を避けたいとき。',
    '「連続しているか」を隣接値の存在確認で判定できるとき。',
  ],
  counterexamples: [
    '連続の定義が「差が 1」ではなく別条件なら、この起点判定は使えない。',
    '配列が小さく実装単純さ優先なら、ソートして走査する方が読みやすい。',
  ],
  insight:
    '各数 x について x-1 が Set に無ければ、x は連続列の先頭になりうる。先頭からだけ x+1, x+2... を伸ばすと、各連続列は一度だけ走査され、全体で O(n) になる。',
  pitfalls: [
    '全要素から無条件に伸ばすと同じ列を何度も数えて O(n^2) になる。',
    '重複要素は長さに影響しないが、Set 化しないと無駄な確認が増える。',
    '空配列の答えは 0。',
  ],
  complexity: {
    time: 'O(n)',
    space: 'O(n)',
    note: 'Set 構築に O(n)。各要素は「起点チェック」で1回、連鎖の延長で高々1回だけ訪れる。',
  },
  defaultInput: '100, 4, 200, 1, 3, 2',
  presets: [
    { label: '基本', input: '100, 4, 200, 1, 3, 2' },
    { label: '重複あり', input: '0, 3, 7, 2, 5, 8, 4, 6, 0, 1' },
    { label: '空/単一', input: '9' },
  ],
  code: {
    ts: `function longestConsecutive(nums: number[]): number {
  const set = new Set<number>(nums);
  let best = 0;

  for (const x of set) {
    if (set.has(x - 1)) {
      continue;
    }

    let length = 1;
    let cur = x;
    while (set.has(cur + 1)) {
      cur += 1;
      length += 1;
    }

    if (length > best) {
      best = length;
    }
  }

  return best;
}`,
    python: `def longest_consecutive(nums):
    values = set(nums)
    best = 0

    for x in values:
        if x - 1 in values:
            continue

        length = 1
        cur = x
        while cur + 1 in values:
            cur += 1
            length += 1

        if length > best:
            best = length

    return best`,
    go: `func longestConsecutive(nums []int) int {
	set := make(map[int]struct{}, len(nums))
	for _, x := range nums {
		set[x] = struct{}{}
	}

	best := 0
	for x := range set {
		if _, ok := set[x-1]; ok {
			continue
		}

		length := 1
		cur := x
		for {
			if _, ok := set[cur+1]; !ok {
				break
			}
			cur++
			length++
		}

		if length > best {
			best = length
		}
	}

	return best
}`,
  },
  run,
  cases: [
    { label: '基本', input: '100, 4, 200, 1, 3, 2', expect: '4' },
    { label: '重複あり', input: '0, 3, 7, 2, 5, 8, 4, 6, 0, 1', expect: '9' },
    { label: '単一要素', input: '9', expect: '1' },
  ],
};
