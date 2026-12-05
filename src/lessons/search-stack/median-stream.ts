import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { min: 1, max: 14, name: '数列' });
  return nums;
}

function medianOf(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n % 2 === 1) {
    return sorted[Math.floor(n / 2)];
  }
  const mid1 = sorted[n / 2 - 1];
  const mid2 = sorted[n / 2];
  return (mid1 + mid2) / 2;
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  const lower: number[] = [];
  const upper: number[] = [];

  const frameState = (i: number | null, _med: number | null) => ({
    arrays: [
      arr(nums, {
        label: '入力ストリーム nums',
        pointers: i === null ? [] : [{ index: i, label: 'i', tone: 'active' as const }],
        marks: i === null ? [] : [{ index: i, tone: 'active' as const }],
      }),
    ],
    lists: [
      {
        kind: 'list' as const,
        style: 'stack' as const,
        label: 'lower（下側、大きい方が上）可視化',
        items: lower.slice().sort((a, b) => b - a).map((v) => String(v)),
      },
      {
        kind: 'list' as const,
        style: 'stack' as const,
        label: 'upper（上側、小さい方が上）可視化',
        items: upper.slice().sort((a, b) => a - b).map((v) => String(v)),
      },
    ],
  });

  t.push(
    2,
    '下側ヒープ lower（最大ヒープ相当）と上側ヒープ upper（最小ヒープ相当）を用意する。中央値は lower の最大と upper の最小から求める。',
    frameState(null, null),
    { vars: vars(['説明', '2つのヒープで中央値を維持']) },
  );

  const medians: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    const val = nums[i];
    lower.push(val);
    lower.sort((a, b) => b - a);
    t.push(
      6,
      `val=${val} を下側に追加し、下側を降順ソート（最大を先頭に）する。`,
      frameState(i, null),
      { vars: vars(['i', i], ['追加', val], ['lower', lower.join(', ')]) },
    );

    const maxLower = lower.shift();
    if (maxLower !== undefined) {
      upper.push(maxLower);
      upper.sort((a, b) => a - b);
    }
    t.push(
      7,
      `ヒープの先頭（下側の最大 ${maxLower}）を上側ヒープへ移す。`,
      frameState(i, null),
      { vars: vars(['移動', maxLower ?? 'なし'], ['upper', upper.join(', ')]) },
    );

    if (upper.length > lower.length) {
      const minUpper = upper.shift();
      if (minUpper !== undefined) {
        lower.push(minUpper);
        lower.sort((a, b) => b - a);
      }
      t.push(
        9,
        `上側が多くなったので、上側の最小 ${minUpper} を下側へ戻して釣り合いを取る。`,
        frameState(i, null),
        { vars: vars(['調整後 lower', lower.join(', ')], ['調整後 upper', upper.join(', ')]) },
      );
    }

    const combined = [...lower].sort((a, b) => a - b).concat([...upper].sort((a, b) => a - b));
    const currentMedian = medianOf(combined);
    medians.push(currentMedian);
    t.push(
      14,
      `現在の中央値は ${currentMedian}。これまでの中央値列: ${medians.join(', ')}。`,
      frameState(i, currentMedian),
      { vars: vars(['i', i], ['中央値', currentMedian, 'done'], ['中央値列', medians.join(', ')]) },
    );
  }

  return t.done(medians.join(', '));
}

export const medianStream: Lesson = {
  id: 'median-stream',
  plate: 15,
  title: 'ストリームの中央値',
  pattern: 'Two Heaps',
  category: 'search-stack',
  difficulty: 'advanced',
  summary: '下側（最大ヒープ）と上側（最小ヒープ）の2つでバランスを取り、常に中央値を O(log n) で求める。',
  tags: ['Two Heaps', '中央値', 'ストリーム'],
  problem:
    '整数が一つずつ与えられる。各時点で、これまでに与えられた数の中央値を求めよ。入力はカンマ区切りの整数列。出力は各時点の中央値をカンマ区切りで返す。',
  inputSpec: 'カンマ区切りの整数列を入力する。例: 5, 3, 8, 1, 9',
  outputSpec: '各時点（1つ目追加後、2つ目追加後...）の中央値をカンマ区切りで返す。例: 5, 4, 5, 4, 5',
  constraints: ['1 ≤ 配列長 ≤ 10^4（教材例は小さい）'],
  applicability: [
    'データがストリームで来る場合に中央値を動的に求めたい。',
    '中間値の探索を O(log n) にしたい。',
  ],
  counterexamples: [
    '小さい配列なら毎回ソートしてもよいが、ストリームでは非効率。',
    '中央値が小数になる場合（偶数個）は平均を返す必要がある。',
  ],
  insight:
    '下側ヒープは小さい半分を保持（最大値が中央値候補）、上側ヒープは大きい半分を保持（最小値が中央値候補）。要素追加後にサイズの差が 2 以上にならないよう調整する。図では lower / upper の中身を整列して表示する（ヒープの内部配列の順序とは異なる）。',
  pitfalls: [
    '奇数個と偶数個で中央値の定義が異なる（奇数は中央、偶数は中央2つの平均）。',
    'ヒープのバランス調整を忘れると中央値が取れない。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: '各要素の追加でヒープ操作O(log n)。' },
  bruteForce: {
    name: '毎回ソートして中央値を取る',
    time: 'O(n^2 log n)',
    space: 'O(n)',
    description: '要素を追加するたびに全体をソートする。非効率。',
  },
  defaultInput: '5, 3, 8, 1, 9',
  presets: [
    { label: '基本', input: '5, 3, 8, 1, 9' },
    { label: '昇順', input: '1, 2, 3, 4' },
    { label: '降順', input: '4, 3, 2, 1' },
    { label: '例', input: '1, 2, 3' },
  ],
  code: {
    ts: `class MedianFinder {
  private lower: number[] = []; // 負値で持つ最大ヒープ
  private upper: number[] = []; // 最小ヒープ

  addNum(val: number): void {
    push(this.lower, -val, (a, b) => a < b);
    push(this.upper, -pop(this.lower, (a, b) => a < b), (a, b) => a < b);
    if (this.upper.length > this.lower.length) {
      push(this.lower, -pop(this.upper, (a, b) => a < b), (a, b) => a < b);
    }
  }

  findMedian(): number {
    if (this.lower.length > this.upper.length) {
      return -this.lower[0];
    }
    return (-this.lower[0] + this.upper[0]) / 2;
  }
}

function push(heap: number[], value: number, less: (a: number, b: number) => boolean): void {
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (!less(heap[i], heap[parent])) break;
    [heap[i], heap[parent]] = [heap[parent], heap[i]];
    i = parent;
  }
}

function pop(heap: number[], less: (a: number, b: number) => boolean): number {
  const top = heap[0];
  const last = heap.pop()!;
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const left = i * 2 + 1;
      const right = left + 1;
      let smallest = i;
      if (left < heap.length && less(heap[left], heap[smallest])) smallest = left;
      if (right < heap.length && less(heap[right], heap[smallest])) smallest = right;
      if (smallest === i) break;
      [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
      i = smallest;
    }
  }
  return top;
}`,
    python: `import heapq

class MedianFinder:
    def __init__(self):
        self.lower = []  # 負値で持つ最大ヒープ
        self.upper = []

    def add_num(self, val):
        heapq.heappush(self.lower, -val)
        heapq.heappush(self.upper, -heapq.heappop(self.lower))
        if len(self.upper) > len(self.lower):
            heapq.heappush(self.lower, -heapq.heappop(self.upper))

    def find_median(self):
        if len(self.lower) > len(self.upper):
            return -self.lower[0]
        return (-self.lower[0] + self.upper[0]) / 2`,
    go: `import "container/heap"

type maxHeap []int

func (h maxHeap) Len() int           { return len(h) }
func (h maxHeap) Less(i, j int) bool { return h[i] > h[j] }
func (h maxHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *maxHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *maxHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

type minHeap []int

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *minHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

type MedianFinder struct {
	lower maxHeap
	upper minHeap
}

func (m *MedianFinder) AddNum(val int) {
	heap.Push(&m.lower, val)
	heap.Push(&m.upper, heap.Pop(&m.lower))
	if m.upper.Len() > m.lower.Len() {
		heap.Push(&m.lower, heap.Pop(&m.upper))
	}
}

func (m *MedianFinder) FindMedian() float64 {
	if m.lower.Len() > m.upper.Len() {
		return float64(m.lower[0])
	}
	return float64(m.lower[0]+m.upper[0]) / 2
}`,
  },
  run,
  cases: [
    { label: '基本', input: '5, 3, 8, 1, 9', expect: '5, 4, 5, 4, 5' },
    { label: '昇順', input: '1, 2, 3, 4', expect: '1, 1.5, 2, 2.5' },
    { label: '降順', input: '4, 3, 2, 1', expect: '4, 3.5, 3, 2.5' },
    { label: '例', input: '1, 2, 3', expect: '1, 1.5, 2' },
  ],
  related: ['top-k-frequent', 'binary-search-answer'],
};