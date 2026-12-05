import type { Lesson } from '../../engine/lesson';
import { arr, stack, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 14, name: 'ヒストグラム高さ' });
  for (const h of nums) {
    if (h < 0) {
      throw new InputError('高さは0以上の整数で入力してください。');
    }
  }
  return nums;
}

function run(raw: string): Trace {
  const heights = parse(raw);
  const t = new TraceBuilder();
  const st: number[] = [];
  const heightsWithSentinel = [...heights, 0];
  let maxArea = 0;

  const frameState = (i: number | null, stackItems: number[], _currentHeight: number | null, noteStack: string) => ({
    arrays: [
      arr(heightsWithSentinel.map((h, idx) => (idx === heights.length ? '0*' : h)), {
        label: '高さ配列（末尾に番兵0）',
        pointers: i === null ? [] : [{ index: i, label: 'i', tone: 'active' as const }],
        marks: i === null ? [] : [{ index: i, tone: 'active' as const }],
        subLabels: heightsWithSentinel.map((_, idx) => (idx < stackItems.length ? undefined : undefined)),
      }),
    ],
    lists: [
      stack(
        stackItems.map((idx) => `h[${idx}]=${heightsWithSentinel[idx]}`),
        { label: noteStack },
      ),
    ],
  });

  t.push(
    2,
    '高さ配列の末尾に番兵 0 を追加する。これによりループ終了後も残っているバーをまとめて処理できる。',
    frameState(null, [], null, '単調増加スタック（高さの添字）'),
    { vars: vars(['元配列長', heights.length], ['番兵後長', heightsWithSentinel.length]) },
  );

  for (let i = 0; i < heightsWithSentinel.length; i++) {
    const h = heightsWithSentinel[i];
    t.push(
      7,
      `i=${i} で高さ h=${i === heights.length ? '0(番兵)' : h} を見る。スタック頂上が h より大きい間は面積を確定する。`,
      frameState(i, [...st], h, '単調増加スタック（高さの添字）'),
      { vars: vars(['i', i], ['h', h], ['maxArea', maxArea]) },
    );

    while (st.length > 0 && heightsWithSentinel[st[st.length - 1]] > h) {
      const top = st.pop();
      if (top === undefined) break;
      const height = heightsWithSentinel[top];
      const left = st.length === 0 ? 0 : st[st.length - 1] + 1;
      const width = i - left;
      const area = height * width;
      if (area > maxArea) {
        maxArea = area;
      }
      t.push(
        11,
        `h[${top}]=${height} を取り出す。高さ ${height} の長方形は幅 ${width}（left=${left}, i=${i}）で面積 ${area}。maxArea=${maxArea}。`,
        frameState(i, [...st], h, '単調増加スタック（高さの添字）'),
        {
          vars: vars(['top', top], ['height', height], ['width', width], ['area', area], ['maxArea', maxArea, area >= maxArea && area === height * width ? 'done' : undefined]),
          detail: `面積 = height * (i - left)。left はスタック頂上+1、空なら0。番兵により最後まで処理される。`,
        },
      );
    }

    st.push(i);
    t.push(
      13,
      `i=${i}（h=${h}）をスタックに積む。単調増加を保つために大きいものは既に処理済み。`,
      frameState(i, [...st], h, '単調増加スタック（高さの添字）'),
      { vars: vars(['push i', i], ['push h', h]) },
    );
  }

  t.push(
    15,
    `処理完了。最大長方形の面積は ${maxArea}。`,
    frameState(null, [...st], null, '単調増加スタック（高さの添字）'),
    { vars: vars(['最大面積', maxArea, 'done']) },
  );

  return t.done(String(maxArea));
}

export const largestRectangle: Lesson = {
  id: 'largest-rectangle',
  plate: 13,
  title: 'ヒストグラムの最大長方形',
  pattern: 'Monotonic Stack',
  category: 'search-stack',
  difficulty: 'advanced',
  summary: '高さごとに「左右に伸ばせる幅」を単調増加スタックで求め、退避時に面積を計算する。末尾番兵で残りを一括処理する。',
  tags: ['Monotonic Stack', 'ヒストグラム', '面積'],
  problem:
    'ヒストグラムの各棒の高さが配列で与えられる。隣接する棒をいくつか使って作れる長方形の最大面積を求めよ。入力例: 2,1,5,6,2,3 の出力は 10。',
  inputSpec: 'カンマ区切りの0以上の整数（各棒の高さ）を入力する。例: 2, 1, 5, 6, 2, 3',
  outputSpec: '最大長方形の面積（整数）。',
  constraints: ['1 ≤ 配列長 ≤ 10^4', '0 ≤ heights[i] ≤ 10^4（教材例は小さい値）'],
  applicability: [
    '各要素を「最小高さ」とする長方形の左右境界を効率よく求めたい。',
    '単調増加スタックで「次に小さい要素」を見つける問題の変形。',
    '退避するタイミングで幅を確定できる。',
  ],
  counterexamples: [
    '高さが負になる場合は別問題。0 を挟むと分割できる。',
    '2次元（最大長方形 in histogram を応用する1つの形）は別だが、基本はこの1次元。',
  ],
  insight:
    'スタックに高さが単調増加になるよう添字を入れる。新しい h[i] が来てスタック頂上の高さ > h[i] なら、頂上の高さを最小とする長方形の右端は i-1、左端はスタックの新しい頂上+1（なければ0）で確定する。面積 = height * width を計算して最大を更新する。最後に番兵0を入れることで、残った要素も同じ処理で確定する。detail で番兵の役割を説明する。',
  pitfalls: [
    '幅の計算で i - left を使う。left は「現在の頂上+1」で、空の場合は 0。',
    '同じ高さが連続する場合の扱いに注意するが、この実装では厳密に大きい場合に処理する。',
    '番兵を入れ忘れると、スタックに残った要素が処理されない。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各添字は高々1回push/popされる。' },
  bruteForce: {
    name: '全区間の最小高さ×幅',
    time: 'O(n^2)',
    space: 'O(1)',
    description: '全ての区間を試す。配列が長いと遅い。',
  },
  defaultInput: '2, 1, 5, 6, 2, 3',
  presets: [
    { label: '基本', input: '2, 1, 5, 6, 2, 3' },
    { label: '単調増加', input: '1, 2, 3, 4' },
    { label: '単調減少', input: '4, 3, 2, 1' },
    { label: '例', input: '2, 4' },
  ],
  code: {
    ts: `function largestRectangleArea(heights: number[]): number {
  const stack: number[] = [];
  let maxArea = 0;
  const hs = [...heights, 0];
  for (let i = 0; i < hs.length; i++) {
    while (stack.length > 0 && hs[stack[stack.length - 1]] > hs[i]) {
      const top = stack.pop()!;
      const height = hs[top];
      const left = stack.length === 0 ? 0 : stack[stack.length - 1] + 1;
      const width = i - left;
      maxArea = Math.max(maxArea, height * width);
    }
    stack.push(i);
  }
  return maxArea;
}`,
    python: `def largest_rectangle_area(heights):
    stack = []
    max_area = 0
    hs = heights + [0]
    for i, h in enumerate(hs):
        while stack and hs[stack[-1]] > h:
            top = stack.pop()
            height = hs[top]
            left = stack[-1] + 1 if stack else 0
            width = i - left
            max_area = max(max_area, height * width)
        stack.append(i)
    return max_area`,
    go: `func largestRectangleArea(heights []int) int {
	stack := []int{}
	maxArea := 0
	hs := append([]int{}, heights...)
	hs = append(hs, 0)
	for i, h := range hs {
		for len(stack) > 0 && hs[stack[len(stack)-1]] > h {
			top := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			height := hs[top]
			left := 0
			if len(stack) > 0 {
				left = stack[len(stack)-1] + 1
			}
			width := i - left
			if height*width > maxArea {
				maxArea = height * width
			}
		}
		stack = append(stack, i)
	}
	return maxArea
}`,
  },
  run,
  cases: [
    { label: '基本', input: '2, 1, 5, 6, 2, 3', expect: '10' },
    { label: '単調増加', input: '1, 2, 3, 4', expect: '6' },
    { label: '単調減少', input: '4, 3, 2, 1', expect: '6' },
    { label: '例', input: '2, 4', expect: '4' },
    { label: '高さ0含む', input: '2, 0, 2', expect: '2' },
  ],
  related: ['next-greater', 'binary-search-answer'],
};