import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Input {
  k: number;
  initial: number[];
  ops: Array<{ kind: 'add'; val: number } | { kind: 'kth' }>;
}

function parse(raw: string): Input {
  const lines = raw.replace(/\r\n/g, '\n').split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length === 0) throw new InputError('入力が空です。');
  // format: "k=3\n4 5 8 2\nadd 3\nadd 5\nadd 10\nkth" or "3 | 4,5,8,2 | add 3, add 5, kth"
  let k: number | null = null;
  let initial: number[] = [];
  const ops: Input['ops'] = [];

  if (raw.includes('|')) {
    const parts = raw.split('|').map((s) => s.trim());
    if (parts.length < 2) throw new InputError('「k | 初期配列 | 操作...」の形式にしてください。');
    k = parseInteger(parts[0].replace(/^k\s*=\s*/i, ''), { min: 1, max: 20, name: 'k' });
    initial = parts[1] === '' || parts[1] === '-' ? [] : parseNumberList(parts[1], { min: 0, max: 20, name: '初期配列' });
    for (let i = 2; i < parts.length; i++) {
      const chunk = parts[i];
      if (!chunk) continue;
      const tokens = chunk.split(/[\s,]+/).filter(Boolean);
      for (let j = 0; j < tokens.length; j++) {
        const tok = tokens[j].toLowerCase();
        if (tok === 'add') {
          const v = tokens[j + 1];
          if (v === undefined) throw new InputError('add の後に値が必要です。');
          ops.push({ kind: 'add', val: parseInteger(v, { name: 'add の値' }) });
          j++;
        } else if (tok === 'kth') {
          ops.push({ kind: 'kth' });
        } else if (/^-?\d+$/.test(tok)) {
          // ignore stray numbers
        } else {
          throw new InputError(`不明な操作: ${tok}`);
        }
      }
    }
  } else {
    for (const line of lines) {
      if (/^k\s*=\s*-?\d+$/i.test(line)) {
        k = parseInteger(line.split('=')[1], { min: 1, max: 20, name: 'k' });
        continue;
      }
      if (/^add\s+-?\d+$/i.test(line)) {
        ops.push({ kind: 'add', val: parseInteger(line.split(/\s+/)[1], { name: 'add の値' }) });
        continue;
      }
      if (/^kth$/i.test(line)) {
        ops.push({ kind: 'kth' });
        continue;
      }
      // could be initial array or k alone
      if (k === null && /^-?\d+$/.test(line)) {
        k = parseInteger(line, { min: 1, max: 20, name: 'k' });
        continue;
      }
      if (/^[\d\s,-]+$/.test(line) && line.trim() !== '') {
        if (k === null) {
          k = parseInteger(line.trim(), { min: 1, max: 20, name: 'k' });
        } else {
          initial = parseNumberList(line, { min: 0, max: 20, name: '初期配列' });
        }
        continue;
      }
      throw new InputError(`解釈できない行: "${line}"`);
    }
  }
  if (k === null) throw new InputError('k を指定してください。');
  if (ops.length === 0) throw new InputError('操作（add/kth）を1つ以上入れてください。');
  if (ops.length > 12) throw new InputError('操作は 12 個以下にしてください。');
  return { k, initial, ops };
}

function heapPushMin(h: number[], v: number): void {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (h[p] <= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
function heapPopMin(h: number[]): number {
  const top = h[0];
  const last = h.pop()!;
  if (h.length > 0) {
    h[0] = last;
    let i = 0;
    for (;;) {
      let s = i;
      const l = i * 2 + 1;
      const r = l + 1;
      if (l < h.length && h[l] < h[s]) s = l;
      if (r < h.length && h[r] < h[s]) s = r;
      if (s === i) break;
      [h[i], h[s]] = [h[s], h[i]];
      i = s;
    }
  }
  return top;
}

function run(raw: string): Trace {
  const { k, initial, ops } = parse(raw);
  const t = new TraceBuilder();
  const minHeap: number[] = [];
  const outputs: string[] = [];

  const frame = () => ({
    arrays: [
      arr(initial, { label: '初期配列' }),
      arr([...minHeap], { label: `最小ヒープ（サイズ k=${k}、根が k 番目）` }),
    ],
  });

  t.push(2, `サイズ ${k} の最小ヒープを用意する。ヒープの根が「k 番目に大きい値」になる。`, frame(), {
    vars: vars(['k', k], ['初期要素数', initial.length]),
  });

  const addVal = (val: number, source: string): void => {
    heapPushMin(minHeap, val);
    let note = `${source}${val} を追加。`;
    if (minHeap.length > k) {
      const removed = heapPopMin(minHeap);
      note += ` サイズが ${k} を超えたので最小 ${removed} を捨てる。`;
      const root = minHeap.length > 0 ? minHeap[0] : '-';
      t.push(10, note, frame(), { vars: vars(['追加', val, 'active'], ['捨てた値', removed, 'warn'], ['根(k番目)', root]) });
      return;
    }
    const root = minHeap.length > 0 ? minHeap[0] : '-';
    t.push(7, note + ` サイズは ${minHeap.length}（k 以下）。`, frame(), {
      vars: vars(['追加', val, 'active'], ['サイズ', minHeap.length], ['根(k番目)', root]),
    });
  };

  for (const v of initial) addVal(v, '初期値 ');

  for (const op of ops) {
    if (op.kind === 'add') {
      addVal(op.val, 'add ');
      const kth = minHeap.length >= k ? minHeap[0] : minHeap[0];
      outputs.push(String(kth));
      t.push(14, `add(${op.val}) の結果、現在の k 番目に大きい値は ${kth}。`, frame(), {
        vars: vars(['操作', `add(${op.val})`], ['答え', kth, 'done']),
      });
    } else {
      const kth = minHeap[0];
      outputs.push(String(kth));
      t.push(16, `kth() を返す。ヒープの根 ${kth} が k 番目に大きい値。`, frame(), {
        vars: vars(['操作', 'kth()', 'active'], ['答え', kth, 'done']),
      });
    }
  }

  const out = outputs.join(', ');
  t.push(16, `完了。出力: ${out}。`, frame(), { vars: vars(['出力', out, 'done']) });
  return t.done(out);
}

const CODE_TS = `class KthLargest {
  private k: number;
  private minHeap: number[] = []; // サイズ k の最小ヒープ

  constructor(k: number, nums: number[]) {
    this.k = k;
    for (const n of nums) this.add(n);
  }

  add(val: number): number {
    this.push(val); // まず追加
    if (this.minHeap.length > this.k) {
      this.pop();   // k 個を超えたら最小を捨てる
    }
    return this.minHeap[0]; // 根 = k 番目に大きい値
  }

  private push(v: number): void {
    this.minHeap.push(v);
    let i = this.minHeap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.minHeap[p] <= this.minHeap[i]) break;
      [this.minHeap[p], this.minHeap[i]] = [this.minHeap[i], this.minHeap[p]];
      i = p;
    }
  }

  private pop(): number {
    const top = this.minHeap[0];
    const last = this.minHeap.pop()!;
    if (this.minHeap.length > 0) {
      this.minHeap[0] = last;
      let i = 0;
      for (;;) {
        let s = i, l = i * 2 + 1, r = l + 1;
        if (l < this.minHeap.length && this.minHeap[l] < this.minHeap[s]) s = l;
        if (r < this.minHeap.length && this.minHeap[r] < this.minHeap[s]) s = r;
        if (s === i) break;
        [this.minHeap[i], this.minHeap[s]] = [this.minHeap[s], this.minHeap[i]];
        i = s;
      }
    }
    return top;
  }
}`;

const CODE_PY = `import heapq

class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.min_heap = []  # サイズ k の最小ヒープ
        for n in nums:
            self.add(n)

    def add(self, val):
        heapq.heappush(self.min_heap, val)  # まず追加
        if len(self.min_heap) > self.k:
            heapq.heappop(self.min_heap)     # k 個を超えたら最小を捨てる
        return self.min_heap[0]  # 根 = k 番目に大きい値

# 使い方:
# kth = KthLargest(3, [4, 5, 8, 2])
# kth.add(3)   # 4
# kth.add(5)   # 5
# kth.add(10)  # 5
# kth.add(9)   # 8
# kth.add(4)   # 8`;

const CODE_GO = `import "container/heap"

type MinHeap []int
func (h MinHeap) Len() int            { return len(h) }
func (h MinHeap) Less(i, j int) bool  { return h[i] < h[j] }
func (h MinHeap) Swap(i, j int)       { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x interface{}) { *h = append(*h, x.(int)) }
func (h *MinHeap) Pop() interface{} {
	old := *h
	v := old[len(old)-1]
	*h = old[:len(old)-1]
	return v
}

type KthLargest struct {
	k int
	h *MinHeap // サイズ k の最小ヒープ
}

func Constructor(k int, nums []int) KthLargest {
	h := &MinHeap{}
	heap.Init(h)
	obj := KthLargest{k: k, h: h}
	for _, n := range nums {
		obj.Add(n)
	}
	return obj
}

func (this *KthLargest) Add(val int) int {
	heap.Push(this.h, val) // まず追加
	if this.h.Len() > this.k {
		heap.Pop(this.h) // k 個を超えたら最小を捨てる
	}
	return (*this.h)[0] // 根 = k 番目に大きい値
}`;

export const kthLargestInStream: Lesson = {
  id: 'kth-largest-element-in-a-stream',
  plate: 144,
  title: 'Kth Largest Element in a Stream',
  pattern: 'サイズ k の最小ヒープ',
  category: 'search-stack',
  difficulty: 'basic',
  summary: '大きい方から k 個だけ最小ヒープに残す。根が常に「k 番目に大きい値」になる。',
  tags: ['ヒープ', 'ストリーム', '優先度付きキュー'],
  problem:
    '整数 k と初期配列、そして add(val) / kth() 操作が与えられる。ストリームに値が追加されるたびに、現時点で k 番目に大きい値を返せ。kth() は現在の k 番目に大きい値を返す。',
  inputSpec:
    '「k | 初期配列 | 操作...」形式。操作は add 値 / kth。例: 3 | 4,5,8,2 | add 3 | add 5 | add 10 | kth',
  outputSpec: '各操作後の k 番目に大きい値をカンマ区切りで返す。',
  constraints: ['1 ≤ k ≤ 20（教材例）', '初期配列長 ≤ 20', '操作数 ≤ 12', '値は整数'],
  applicability: [
    'データが逐次追加される中で「上位 k 件の境界」を知りたい。',
    '全体ソートを毎回やりたくない。',
    'k 番目に大きい値だけが必要（全順位は不要）。',
  ],
  counterexamples: [
    'k 番目に小さい値なら最大ヒープ/別の管理が必要。',
    '中央値のように上下両側が必要なら Two Heaps を使う。',
    'k が配列長に近く全件の順序が必要ならソートで十分。',
  ],
  insight:
    '欲しいのは大きい方 k 個だけ。最小ヒープに入れてサイズが k を超えたら最小（= 大きい方 k 個の中で一番小さい）を捨てれば、ヒープには常に大きい方 k 個だけが残る。すると根が k 番目に大きい値。',
  pitfalls: [
    '最大ヒープを使うと全要素を保持してしまい目的がずれる（サイズ k の最小ヒープが要点）。',
    'add のたびに k を超えたか確認して捨てる。',
    '初期配列も add と同じルールで処理する。',
  ],
  complexity: { time: 'O(log k) / add', space: 'O(k)', note: 'ヒープ操作はサイズ k に対して対数時間。' },
  bruteForce: {
    name: '毎回ソート',
    time: 'O(n log n) / add',
    space: 'O(n)',
    description: '追加ごとに全体をソートして k 番目を取る。要素が増えるほど無駄が大きい。',
  },
  defaultInput: '3 | 4,5,8,2 | add 3 | add 5 | add 10 | add 9 | add 4',
  presets: [
    { label: '基本', input: '3 | 4,5,8,2 | add 3 | add 5 | add 10 | add 9 | add 4' },
    { label: 'k=1', input: '1 | - | add 5 | add 2 | add 8 | add 1' },
    { label: '同値あり', input: '2 | 0 | add -1 | add 1 | add -2 | add -4 | add 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '3 | 4,5,8,2 | add 3 | add 5 | add 10 | add 9 | add 4', expect: '4, 5, 5, 8, 8' },
    { label: 'k=1', input: '1 | - | add 5 | add 2 | add 8 | add 1', expect: '5, 5, 8, 8' },
    { label: '同値あり', input: '2 | 0 | add -1 | add 1 | add -2 | add -4 | add 3', expect: '-1, 0, 0, 0, 1' },
  ],
  related: ['top-k-frequent', 'median-stream'],
};
