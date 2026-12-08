import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Point {
  x: number;
  y: number;
  d: number;
}

interface Input {
  points: Point[];
  k: number;
}

function parse(raw: string): Input {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) throw new InputError('入力が空です。');
  let pointsPart = normalized;
  let kPart = '';
  if (normalized.includes('|')) {
    const parts = normalized.split('|').map((s) => s.trim());
    if (parts.length !== 2) throw new InputError('「点リスト | k」の形式にしてください。');
    [pointsPart, kPart] = parts;
  } else {
    const lines = normalized.split('\n').map((s) => s.trim()).filter(Boolean);
    if (lines.length >= 2 && /^k\s*=\s*\d+$/i.test(lines[lines.length - 1])) {
      kPart = lines[lines.length - 1].split('=')[1];
      pointsPart = lines.slice(0, -1).join(' ');
    } else {
      const m = normalized.match(/^(.*)\s+(\d+)$/s);
      if (!m) throw new InputError('「(x,y)... | k」の形式にしてください。例: (1,3),(3,4),(2,-1) | 2');
      pointsPart = m[1];
      kPart = m[2];
    }
  }
  const k = Number(kPart);
  if (!Number.isInteger(k) || k < 1) throw new InputError('k は 1 以上の整数にしてください。');
  const points: Point[] = [];
  const re = /\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(pointsPart)) !== null) {
    const x = Number(match[1]);
    const y = Number(match[2]);
    points.push({ x, y, d: x * x + y * y });
  }
  if (points.length === 0) {
    // try space separated pairs like "1 3  3 4"
    const nums = pointsPart.match(/-?\d+/g)?.map(Number) ?? [];
    if (nums.length >= 2 && nums.length % 2 === 0) {
      for (let i = 0; i < nums.length; i += 2) {
        const x = nums[i];
        const y = nums[i + 1];
        points.push({ x, y, d: x * x + y * y });
      }
    }
  }
  if (points.length === 0) throw new InputError('点が見つかりません。例: (1,3),(3,4),(2,-1) | 2');
  if (points.length > 12) throw new InputError('点は 12 個以下にしてください。');
  if (k > points.length) throw new InputError(`k は点の数（${points.length}）以下にしてください。`);
  return { points, k };
}

function fmt(p: Point): string {
  return `(${p.x},${p.y})`;
}

function run(raw: string): Trace {
  const { points, k } = parse(raw);
  const t = new TraceBuilder();
  // max-heap by distance, keep size k
  const h: Point[] = [];
  const lessByFarther = (a: Point, b: Point) => a.d > b.d || (a.d === b.d && (a.x > b.x || (a.x === b.x && a.y > b.y)));

  const pushMax = (p: Point) => {
    h.push(p);
    let i = h.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!lessByFarther(h[i], h[parent])) break;
      [h[parent], h[i]] = [h[i], h[parent]];
      i = parent;
    }
  };
  const popMax = (): Point => {
    const top = h[0];
    const last = h.pop()!;
    if (h.length > 0) {
      h[0] = last;
      let i = 0;
      for (;;) {
        let s = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l < h.length && lessByFarther(h[l], h[s])) s = l;
        if (r < h.length && lessByFarther(h[r], h[s])) s = r;
        if (s === i) break;
        [h[i], h[s]] = [h[s], h[i]];
        i = s;
      }
    }
    return top;
  };

  const frame = (highlight: number | null) => ({
    arrays: [
      arr(points.map((p) => `${fmt(p)} d2=${p.d}`), {
        label: 'points（距離^2）',
        pointers: highlight === null ? [] : [{ index: highlight, label: 'i', tone: 'active' as const }],
        marks: highlight === null ? [] : [{ index: highlight, tone: 'active' as const }],
      }),
      arr(h.map((p) => `${fmt(p)}:${p.d}`), { label: `最大ヒープ（サイズ ${k}、遠い順）` }),
    ],
  });

  t.push(3, `原点からの距離^2 = x*x + y*y を使う（sqrt は不要）。サイズ ${k} の最大ヒープを維持する。`, frame(null), {
    vars: vars(['k', k], ['点の数', points.length]),
  });

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    pushMax(p);
    let note = `${fmt(p)} (d2=${p.d}) をヒープに追加。`;
    if (h.length > k) {
      const removed = popMax();
      note += ` サイズが ${k} を超えたので最も遠い ${fmt(removed)} (d2=${removed.d}) を捨てる。`;
      t.push(9, note, frame(i), {
        vars: vars(['i', i], ['追加', fmt(p), 'active'], ['捨てた', fmt(removed), 'warn']),
      });
    } else {
      t.push(7, note + ` サイズ ${h.length} (<= ${k})。`, frame(i), {
        vars: vars(['i', i], ['追加', fmt(p), 'active'], ['サイズ', h.length]),
      });
    }
  }

  const result = h
    .slice()
    .sort((a, b) => a.d - b.d || a.x - b.x || a.y - b.y)
    .map(fmt);
  const out = result.join(', ');
  t.push(13, `ヒープに残った ${k} 個が原点に最も近い点。結果: ${out}`, frame(null), {
    vars: vars(['結果', out, 'done']),
  });
  return t.done(out);
}

const CODE_TS = `function kClosest(points: number[][], k: number): number[][] {
  // 最大ヒープ: 距離が遠いものを根に置く（サイズ k を維持）
  const heap: number[][] = [];
  const dist = (p: number[]) => p[0] * p[0] + p[1] * p[1];

  const swap = (i: number, j: number) => { [heap[i], heap[j]] = [heap[j], heap[i]]; };
  const push = (p: number[]) => {
    heap.push(p);
    let i = heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (dist(heap[parent]) >= dist(heap[i])) break;
      swap(parent, i);
      i = parent;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        let s = i, l = i * 2 + 1, r = l + 1;
        if (l < heap.length && dist(heap[l]) > dist(heap[s])) s = l;
        if (r < heap.length && dist(heap[r]) > dist(heap[s])) s = r;
        if (s === i) break;
        swap(i, s); i = s;
      }
    }
    return top;
  };

  for (const p of points) {
    push(p);
    if (heap.length > k) pop(); // 最も遠い点を捨てる
  }
  return heap; // k 個が残る
}`;

const CODE_PY = `import heapq

def k_closest(points, k):
    # 最大ヒープ（距離, 点）を負で表現。サイズ k を維持
    h = []
    for x, y in points:
        d = x * x + y * y
        heapq.heappush(h, (-d, x, y))
        if len(h) > k:
            heapq.heappop(h)  # 最も遠い点を捨てる
    return [(x, y) for _, x, y in h]

# 例:
# k_closest([[1,3],[-2,2]], 1) -> [(-2, 2)]`;

const CODE_GO = `import "container/heap"

type Point struct{ x, y, d int }
type MaxHeap []Point

func (h MaxHeap) Len() int            { return len(h) }
func (h MaxHeap) Less(i, j int) bool  { return h[i].d > h[j].d } // 遠い順
func (h MaxHeap) Swap(i, j int)       { h[i], h[j] = h[j], h[i] }
func (h *MaxHeap) Push(x interface{}) { *h = append(*h, x.(Point)) }
func (h *MaxHeap) Pop() interface{} {
	old := *h
	v := old[len(old)-1]
	*h = old[:len(old)-1]
	return v
}

func kClosest(points [][]int, k int) [][]int {
	h := &MaxHeap{}
	for _, p := range points {
		x, y := p[0], p[1]
		heap.Push(h, Point{x, y, x*x + y*y})
		if h.Len() > k {
			heap.Pop(h) // 最も遠い点を捨てる
		}
	}
	res := make([][]int, 0, k)
	for _, p := range *h {
		res = append(res, []int{p.x, p.y})
	}
	return res
}`;

export const kClosestPoints: Lesson = {
  id: 'k-closest-points-to-origin',
  plate: 146,
  title: 'K Closest Points to Origin',
  pattern: '距離のヒープ/ソート',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '原点からの距離^2で比較し、サイズ k の最大ヒープを保つ。遠い点を捨てて近い k 個だけ残す。',
  tags: ['ヒープ', 'ソート', '幾何'],
  problem:
    '点の配列 points と整数 k が与えられる。原点 (0,0) から最も近い k 個の点を返せ。距離はユークリッド距離で比較する（sqrt は不要）。',
  inputSpec: '「(x,y),(x,y),... | k」の形式。例: (1,3),(3,4),(2,-1) | 2',
  outputSpec: '近い順（距離昇順）で点をカンマ区切りで返す。例: (2,-1), (1,3)',
  constraints: ['1 ≤ k ≤ points.length ≤ 12（教材例）', '-100 ≤ x,y ≤ 100'],
  applicability: [
    '距離やスコアで上位/下位 k 件を取りたい。',
    '全件ソートより k 個維持の方が軽い場合がある。',
    '比較は距離^2で十分（単調性が同じ）。',
  ],
  counterexamples: [
    'k が n に近いならソートで十分シンプル。',
    '正確な距離値そのものが必要な場面では sqrt を使う（比較だけなら不要）。',
  ],
  insight:
    '近い k 個を残したいので、最大ヒープ（遠いものが根）をサイズ k に保つ。新しい点を入れて k を超えたら根（最も遠い）を捨てれば、最後に残るのが近い k 個。比較は x*x+y*y でよい。',
  pitfalls: [
    '最小ヒープだと近いものが捨てられてしまう。最大ヒープで「遠いものを捨てる」。',
    'sqrt は浮動小数の誤差や不要計算になるので距離^2で比較する。',
    'k が points.length と同じ場合は全件が答え。',
  ],
  complexity: { time: 'O(n log k)', space: 'O(k)', note: '全件ソートなら O(n log n)。k が小さいとヒープが有利。' },
  bruteForce: {
    name: '距離で全件ソート',
    time: 'O(n log n)',
    space: 'O(n)',
    description: '全点を距離順にソートして先頭 k 件を返す。実装は簡単。',
  },
  defaultInput: '(1,3),(3,4),(2,-1) | 2',
  presets: [
    { label: '基本', input: '(1,3),(3,4),(2,-1) | 2' },
    { label: 'k=1', input: '(1,3),(-2,2) | 1' },
    { label: '負の座標', input: '(-5,4),(-6,-5),(4,6) | 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '(1,3),(3,4),(2,-1) | 2', expect: '(2,-1), (1,3)' },
    { label: 'k=1', input: '(1,3),(-2,2) | 1', expect: '(-2,2)' },
    { label: '負の座標', input: '(-5,4),(-6,-5),(4,6) | 2', expect: '(-5,4), (4,6)' },
  ],
  related: ['top-k-frequent', 'kth-largest-element-in-a-stream'],
};
