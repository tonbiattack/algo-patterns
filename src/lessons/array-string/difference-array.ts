import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface DiffInput {
  nums: number[];
  updates: [number, number, number][];
}

function parseUpdates(raw: string, n: number): [number, number, number][] {
  const text = raw.trim();
  if (text === '' || text === '-') return [];
  return text.split(',').map((token) => {
    const part = token.trim();
    const match = part.match(/^(-?\d+)\s*(?:-|–|—|\.\.|〜|~)\s*(-?\d+)\s*:\s*(-?\d+)$/);
    if (!match) {
      throw new InputError(`「${part}」を更新として読めません（例: 1-3:2）。`);
    }
    const l = Number(match[1]);
    const r = Number(match[2]);
    const delta = Number(match[3]);
    if (l < 0 || r < 0 || l >= n || r >= n) {
      throw new InputError(`区間 ${l}-${r} は配列の範囲 0..${n - 1} に収めてください。`);
    }
    if (l > r) {
      throw new InputError(`区間 ${l}-${r} は左が右以下になるようにしてください。`);
    }
    return [l, r, delta];
  });
}

function parse(raw: string): DiffInput {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「配列 | 更新リスト」の形式です（例: 1, 2, 3, 4 | 1-2:3, 0-1:-1）。');
  }
  const nums = parseNumberList(parts[0], { min: 1, max: 10, name: '配列' });
  const updates = parseUpdates(parts[1], nums.length);
  if (updates.length > 6) {
    throw new InputError('更新は 6 件までにしてください。');
  }
  return { nums, updates };
}

const CODE_TS = `function differenceArray(
  nums: number[],
  updates: [number, number, number][]
): number[] {
  const n = nums.length;
  const diff: number[] = new Array(n + 1).fill(0);
  for (const [l, r, delta] of updates) {
    diff[l] += delta;
    if (r + 1 < n) diff[r + 1] -= delta;
  }
  let running = 0;
  const result: number[] = [];
  for (let i = 0; i < n; i++) {
    running += diff[i];
    result.push(nums[i] + running);
  }
  return result;
}`;

const CODE_PY = `def difference_array(nums, updates):
    n = len(nums)
    diff = [0] * (n + 1)
    for l, r, delta in updates:
        diff[l] += delta
        if r + 1 < n:
            diff[r + 1] -= delta
    running = 0
    result = []
    for i in range(n):
        running += diff[i]
        result.append(nums[i] + running)
    return result`;

const CODE_GO = `func differenceArray(nums []int, updates [][3]int) []int {
	n := len(nums)
	diff := make([]int, n+1)
	for _, u := range updates {
		l, r, delta := u[0], u[1], u[2]
		diff[l] += delta
		if r+1 < n {
			diff[r+1] -= delta
		}
	}
	running := 0
	result := make([]int, 0, n)
	for i := 0; i < n; i++ {
		running += diff[i]
		result = append(result, nums[i]+running)
	}
	return result
}`;

function fmt(nums: number[]): string {
  return nums.join(', ');
}

function run(raw: string): Trace {
  const { nums, updates } = parse(raw);
  const t = new TraceBuilder();
  const n = nums.length;
  const diff: number[] = new Array(n + 1).fill(0);

  const frame = (phase: string, i: number | null, l: number | null, r: number | null, result: number[]) => ({
    arrays: [
      arr(nums, { label: 'nums', size: 'sm' as const }),
      arr(diff, {
        label: 'diff（長さ n+1）',
        pointers: i === null ? [] : [ptr(i, 'i', 'active')],
        marks:
          l !== null && r !== null
            ? [
                { index: l, tone: 'active' as const },
                ...(r + 1 < diff.length ? [{ index: r + 1, tone: 'warn' as const }] : []),
              ]
            : i !== null
              ? [{ index: i, tone: 'active' as const }]
              : [],
      }),
      arr(result, { label: 'result', marks: result.map((_, idx) => ({ index: idx, tone: 'done' as const })) }),
    ],
    caption: phase,
  });

  t.push(5, '配列長 n を確認し、差分配列 diff を 0 で初期化する。', frame('初期化', null, null, null, []), {
    vars: vars(['n', n]),
  });

  for (let ui = 0; ui < updates.length; ui++) {
    const [l, r, delta] = updates[ui];
    t.push(7, `更新 ${ui + 1}: 区間 [${l}, ${r}] に ${delta >= 0 ? '+' : ''}${delta} を加える。`, frame(`更新 ${ui + 1} を読む`, null, l, r, []), {
      vars: vars(['l', l], ['r', r], ['delta', delta, delta >= 0 ? 'active' : 'warn']),
      detail: '差分配列では区間の始点に +delta、終点の次に -delta を置く。',
    });
    diff[l] += delta;
    t.push(8, `diff[${l}] に ${delta} を足して ${diff[l]} にする。`, frame(`始点に +${delta}`, l, l, r, []), {
      vars: vars([`diff[${l}]`, diff[l], 'active']),
    });
    if (r + 1 < n) {
      diff[r + 1] -= delta;
      t.push(9, `diff[${r + 1}] に ${-delta} を足して ${diff[r + 1]} にする（区間の外で打ち消す）。`, frame('終点の次で打ち消す', r + 1, l, r, []), {
        vars: vars([`diff[${r + 1}]`, diff[r + 1], 'warn']),
      });
    } else {
      t.push(9, 'r+1 が配列末尾の外なので、打ち消しは不要。', frame('末尾まで有効', null, l, r, []), {
        vars: vars(['r+1', r + 1]),
      });
    }
  }

  let running = 0;
  const result: number[] = [];
  t.push(11, 'running = 0 で累積を始める。diff を左から足していく。', frame('累積フェーズ開始', null, null, null, result), {
    vars: vars(['running', 0]),
  });

  for (let i = 0; i < n; i++) {
    running += diff[i];
    t.push(14, `running += diff[${i}] で running = ${running}。この位置に効く増減が分かる。`, frame(`i=${i} の増減を確定`, i, null, null, result.slice()), {
      vars: vars(['i', i], ['diff[i]', diff[i]], ['running', running, 'active']),
    });
    result.push(nums[i] + running);
    t.push(15, `result[${i}] = nums[${i}] + running = ${nums[i]} + ${running} = ${result[i]}。`, frame(`i=${i} の結果を確定`, i, null, null, result.slice()), {
      vars: vars(['nums[i]', nums[i]], ['running', running], ['result[i]', result[i], 'done']),
    });
  }

  t.push(17, `すべての更新を反映した結果は [${fmt(result)}]。`, frame('完了', null, null, null, result), {
    vars: vars(['答え', fmt(result), 'done']),
  });

  return t.done(fmt(result));
}

export const differenceArray: Lesson = {
  id: 'difference-array',
  plate: 41,
  title: '差分配列で区間加算',
  pattern: 'Difference Array — 区間加算',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '区間への加算を始点と終点の差分だけで記録し、最後に累積して元の配列へ反映する。',
  tags: ['Difference Array', '区間更新', '累積和'],
  problem:
    'イベント期間ごとの参加人数の増減が分かっているとき、各日の最終的な人数をまとめて求めたい。整数配列 nums と、区間 [l, r] に delta を加える更新が複数与えられる。すべての更新を反映した配列を返せ。',
  inputSpec: '「配列 | l-r:delta, ...」の形式。更新が無いときは右側を - にする。例: 1, 2, 3, 4 | 1-2:3, 0-1:-1',
  outputSpec: '更新後の配列をカンマ区切りで返す。',
  constraints: ['1 ≤ 配列長 ≤ 10,000（教材例は短い）', '0 ≤ l ≤ r < n', '更新回数は 0 以上'],
  applicability: [
    '同じ配列に対して区間加算が何回も入る。',
    '更新はまとめて処理でき、最後に最終結果だけ見ればよい。',
    '各更新を区間全体に素直に足すと重複作業になる。',
  ],
  counterexamples: [
    '更新のたびに途中結果をすぐ返す必要があるなら、その場で処理するか別のデータ構造を考える。',
    '区間の最小値や最大値を聞く問題には、そのままでは使えない。',
    '1 点更新だけなら、単純な代入で十分なことが多い。',
  ],
  insight:
    '区間 [l, r] に +delta を足すと、影響は l で始まり r+1 で終わる。だから diff[l] に +delta、diff[r+1] に -delta を置き、最後に左から累積すれば全更新の重なりが一度に反映される。',
  pitfalls: [
    '終点の次 r+1 に打ち消しを置く。r に置くと 1 要素分ずれる。',
    'r が末尾のとき r+1 は配列外なので、打ち消しは不要。',
    'diff の累積値は「元の値への増減」であり、nums[i] そのものではない。',
  ],
  complexity: { time: 'O(n + q)', space: 'O(n)', note: 'q は更新回数。各更新は 2 箇所の書き換えだけで済む。' },
  bruteForce: {
    name: '更新ごとに区間をなめる',
    time: 'O(nq)',
    space: 'O(1)',
    description: '各更新で l から r まで足し直す。更新が多いと同じ要素を何度も触る。',
  },
  defaultInput: '1, 2, 3, 4 | 1-2:3, 0-1:-1',
  presets: [
    { label: '基本', input: '1, 2, 3, 4 | 1-2:3, 0-1:-1' },
    { label: '末尾まで', input: '5, 5, 5 | 1-2:2' },
    { label: '更新なし', input: '3, 1, 4 | -' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3, 4 | 1-2:3, 0-1:-1', expect: '0, 4, 6, 4' },
    { label: '末尾まで', input: '5, 5, 5 | 1-2:2', expect: '5, 7, 7' },
    { label: '更新なし', input: '3, 1, 4 | -', expect: '3, 1, 4' },
    { label: '重なる更新', input: '0, 0, 0, 0 | 0-2:1, 1-3:2', expect: '1, 3, 3, 2' },
  ],
  related: ['range-sum-query', 'max-sum-fixed-window'],
};