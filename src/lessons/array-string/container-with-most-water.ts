import type { Lesson } from '../../engine/lesson';
import { arr, ptr, vars, TraceBuilder } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 2, max: 15, name: 'height' });
}

function run(raw: string): Trace {
  const h = parse(raw);
  const b = new TraceBuilder();
  let l = 0;
  let r = h.length - 1;
  let best = 0;
  let bestPair: [number, number] = [0, h.length - 1];

  b.push(2, `左右の端 l=0, r=${r} から始める。面積 = 幅 * min(height[l], height[r])。`, {
    arrays: [arr(h, { label: 'height', pointers: [ptr(l, 'l'), ptr(r, 'r')] })],
  }, { vars: vars(['l', l], ['r', r], ['best', best]) });

  while (l < r) {
    const width = r - l;
    const minH = Math.min(h[l], h[r]);
    const area = width * minH;
    b.push(6, `幅=${width}, 高さ=min(${h[l]},${h[r]})=${minH} なので面積=${area}。`, {
      arrays: [arr(h, { label: 'height', pointers: [ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: l, tone: 'active' }, { index: r, tone: 'active' }] })],
    }, { vars: vars(['l', l], ['r', r], ['area', area, 'compare'], ['best', best]) });

    if (area > best) {
      best = area;
      bestPair = [l, r];
      b.push(8, `面積 ${area} が最大を更新。best=${best} (l=${l}, r=${r})。`, {
        arrays: [arr(h, { label: 'height', pointers: [ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: l, tone: 'done' }, { index: r, tone: 'done' }] })],
      }, { vars: vars(['best', best, 'done'], ['bestPair', `${l},${r}`]) });
    }

    if (h[l] < h[r]) {
      b.push(12, `左の高さ ${h[l]} < 右の高さ ${h[r]}。低い方の l を右へ動かす。`, {
        arrays: [arr(h, { label: 'height', pointers: [ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: l, tone: 'warn' }, { index: r, tone: 'muted' }] })],
      }, { vars: vars(['move', 'l++']) });
      l++;
    } else {
      b.push(15, `右の高さ ${h[r]} <= 左の高さ ${h[l]}。低い方の r を左へ動かす。`, {
        arrays: [arr(h, { label: 'height', pointers: [ptr(l, 'l'), ptr(r, 'r')], marks: [{ index: l, tone: 'muted' }, { index: r, tone: 'warn' }] })],
      }, { vars: vars(['move', 'r--']) });
      r--;
    }

    if (l < r) {
      b.push(18, `次の組み合わせ l=${l}, r=${r} を調べる。`, {
        arrays: [arr(h, { label: 'height', pointers: [ptr(l, 'l'), ptr(r, 'r')] })],
      }, { vars: vars(['l', l], ['r', r], ['best', best]) });
    }
  }

  b.push(21, `ポインタが交差した。最大面積は ${best} (index ${bestPair[0]}, ${bestPair[1]})。`, {
    arrays: [arr(h, { label: 'height', marks: [{ index: bestPair[0], tone: 'done' }, { index: bestPair[1], tone: 'done' }] })],
  }, { vars: vars(['best', best, 'done']) });
  return b.done(String(best));
}

export const containerWithMostWater: Lesson = {
  id: 'container-with-most-water',
  plate: 107,
  title: 'Container With Most Water',
  pattern: '2ポインタ',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '左右端から2ポインタを狭め、低い方を動かしながら最大面積を更新する。',
  tags: ['two-pointers', 'array', 'greedy'],
  problem:
    '高さ配列 height が与えられる。2 本の線を選んでできる容器に水をためるとき、貯められる水の最大量（面積）を返せ。面積は (j-i) * min(height[i], height[j])。',
  inputSpec: 'カンマまたは空白区切りの整数列。例: 1, 8, 6, 2, 5, 4, 8, 3, 7',
  outputSpec: '最大面積（整数）を返す。',
  constraints: [
    '2 <= height.length <= 10^5（可視化入力は 15 個まで）',
    '0 <= height[i] <= 10^4',
  ],
  applicability: [
    '左右の境界で決まる量を最大化したいとき。',
    '片側を動かしたときの得失が単調に議論できるとき。',
  ],
  counterexamples: [
    '高さではなく底面が不規則な2次元問題にはそのまま使えない。',
    '区間内の総和や最小値など別の指標なら別の手法が必要。',
  ],
  insight:
    '幅はポインタを狭めると必ず減る。したがって面積を増やせる可能性があるのは「低い方の高さを上げる」場合だけ。高い方を動かしても min は下がるか同じで幅だけ減るので、低い方を動かすのが安全。',
  pitfalls: [
    '高い方を動かしてしまうと最適解を取り逃す可能性がある（証明は低い側のみ動かす貪欲法）。',
    '面積計算で min と幅の掛け順は関係ないが、更新判定は毎ステップ行う。',
  ],
  complexity: {
    time: 'O(n)',
    space: 'O(1)',
    note: '左右ポインタが合流するまで各要素は高々1回だけ通過する。',
  },
  defaultInput: '1, 8, 6, 2, 5, 4, 8, 3, 7',
  presets: [
    { label: '基本', input: '1, 8, 6, 2, 5, 4, 8, 3, 7' },
    { label: '最小', input: '1, 1' },
    { label: '山型', input: '2, 3, 10, 5, 7, 8, 9' },
  ],
  code: {
    ts: `function maxArea(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let best = 0;

  while (l < r) {
    const width = r - l;
    const h = Math.min(height[l], height[r]);
    const area = width * h;
    if (area > best) {
      best = area;
    }

    if (height[l] < height[r]) {
      l++;
    } else {
      r--;
    }
  }

  return best;
}`,
    python: `def max_area(height):
    l = 0
    r = len(height) - 1
    best = 0

    while l < r:
        width = r - l
        h = min(height[l], height[r])
        area = width * h
        if area > best:
            best = area

        if height[l] < height[r]:
            l += 1
        else:
            r -= 1

    return best`,
    go: `func maxArea(height []int) int {
	l := 0
	r := len(height) - 1
	best := 0

	for l < r {
		width := r - l
		h := height[l]
		if height[r] < h {
			h = height[r]
		}
		area := width * h
		if area > best {
			best = area
		}

		if height[l] < height[r] {
			l++
		} else {
			r--
		}
	}

	return best
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 8, 6, 2, 5, 4, 8, 3, 7', expect: '49' },
    { label: '最小', input: '1, 1', expect: '1' },
    { label: '山型', input: '2, 3, 10, 5, 7, 8, 9', expect: '36' },
  ],
};
