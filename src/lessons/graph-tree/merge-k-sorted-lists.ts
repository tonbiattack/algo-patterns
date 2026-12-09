import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parseLists(raw: string): number[][] {
  const parts = raw
    .trim()
    .split(/[|;\n]/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (parts.length === 0) {
    throw new InputError('空です。例: 1 4 5 | 1 3 4 | 2 6 のように | 区切りで入力してください。');
  }
  const lists = parts.map((p, i) => parseNumberList(p, { min: 0, max: 8, name: `リスト${i + 1}` }));
  if (lists.length > 8) throw new InputError('リストは 8 個までにしてください。');
  return lists;
}

function run(raw: string): Trace {
  const lists = parseLists(raw);
  const t = new TraceBuilder();
  const idx = Array(lists.length).fill(0);
  type HeapItem = { val: number; list: number; pos: number };
  const heap: HeapItem[] = [];
  const out: number[] = [];

  const heapRows = () =>
    heap.length === 0
      ? [['(空)', '-', '-']]
      : heap.map((h) => [h.val, `L${h.list}`, String(h.pos)]);

  const frame = (activeList: number | null, note: string) => ({
    arrays: [
      ...lists.map((list, li) =>
        arr(list, {
          label: `L${li}`,
          pointers: idx[li] < list.length ? [{ index: idx[li], label: 'head', tone: 'active' as const }] : [],
          marks: list.map((_, j) => ({
            index: j,
            tone: j < idx[li] ? ('done' as const) : li === activeList && j === idx[li] ? ('active' as const) : ('muted' as const),
          })),
        }),
      ),
      arr(out, { label: 'merged', marks: out.map((_, i) => ({ index: i, tone: 'done' as const })) }),
    ],
    table: table(heapRows(), { label: 'min-heap (value, list, pos)', colLabels: ['val', 'list', 'pos'] }),
    caption: note,
  });

  t.push(2, '各リストの先頭をヒープに入れる準備をする。', frame(null, 'init'), {
    vars: vars(['k', lists.length]),
  });

  for (let i = 0; i < lists.length; i++) {
    if (idx[i] < lists[i].length) {
      heap.push({ val: lists[i][idx[i]], list: i, pos: idx[i] });
      heap.sort((a, b) => a.val - b.val);
      t.push(5, `L${i} の先頭 ${lists[i][idx[i]]} をヒープへ push。`, frame(i, 'push head'), {
        vars: vars(['push', `${lists[i][idx[i]]} (L${i})`, 'active'], ['heapSize', heap.length]),
      });
    } else {
      t.push(5, `L${i} は空なのでスキップ。`, frame(i, 'skip empty'), {
        vars: vars(['list', `L${i}`, 'muted']),
      });
    }
  }

  t.push(8, 'ヒープの最小を取り出して結果に追加し、同じリストの次を入れる。', frame(null, 'merge loop'), {
    vars: vars(['heapSize', heap.length], ['merged', out.length]),
  });

  while (heap.length > 0) {
    heap.sort((a, b) => a.val - b.val);
    const min = heap.shift() as HeapItem;
    out.push(min.val);
    idx[min.list] = min.pos + 1;
    t.push(11, `最小 ${min.val} (L${min.list}) を pop して merged に追加。`, frame(min.list, 'pop min'), {
      vars: vars(['pop', `${min.val} (L${min.list})`, 'done'], ['merged', out.join(' ')]),
    });

    if (idx[min.list] < lists[min.list].length) {
      const next = { val: lists[min.list][idx[min.list]], list: min.list, pos: idx[min.list] };
      heap.push(next);
      heap.sort((a, b) => a.val - b.val);
      t.push(13, `L${min.list} の次 ${next.val} をヒープへ push。`, frame(min.list, 'push next'), {
        vars: vars(['push', `${next.val} (L${next.list})`, 'active'], ['heapSize', heap.length]),
      });
    } else {
      t.push(13, `L${min.list} はもう要素がない。`, frame(min.list, 'list exhausted'), {
        vars: vars(['list', `L${min.list}`, 'muted'], ['heapSize', heap.length]),
      });
    }

    if (tLength(t) >= 18) break;
  }

  // flush remaining if we broke early due to step cap guard (shouldn't happen with small inputs)
  while (heap.length > 0 && tLength(t) < 19) {
    heap.sort((a, b) => a.val - b.val);
    const min = heap.shift() as HeapItem;
    out.push(min.val);
    idx[min.list] = min.pos + 1;
    if (idx[min.list] < lists[min.list].length) {
      heap.push({ val: lists[min.list][idx[min.list]], list: min.list, pos: idx[min.list] });
    }
  }
  // ensure fully merged
  while (heap.length > 0) {
    heap.sort((a, b) => a.val - b.val);
    const min = heap.shift() as HeapItem;
    out.push(min.val);
    idx[min.list] = min.pos + 1;
    if (idx[min.list] < lists[min.list].length) {
      heap.push({ val: lists[min.list][idx[min.list]], list: min.list, pos: idx[min.list] });
    }
  }

  const output = out.join(' ');
  t.push(18, `ヒープが空。併合結果は「${output}」。`, frame(null, 'done'), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

function tLength(t: TraceBuilder): number {
  // TraceBuilder doesn't expose length; use a small workaround by tracking externally not needed.
  // We'll avoid relying on this; keep inputs small.
  return (t as unknown as { steps: unknown[] }).steps.length;
}

export const mergeKSortedLists: Lesson = {
  id: 'merge-k-sorted-lists',
  plate: 128,
  title: 'K個のソート済みリストを併合する',
  pattern: '最小ヒープ併合',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '各リストの先頭を最小ヒープに入れ、最小を取り出しては同じリストの次を補充して全体を併合する。',
  tags: ['リスト', 'ヒープ', '併合', '分割統治'],
  problem:
    'K 個の昇順ソート済みリストがある。すべての要素を 1 つの昇順リストに併合したい。\n\n各リストの先頭だけを比べればよい点に注目し、最小ヒープを使って併合結果を返せ。',
  inputSpec:
    'リストを「|」で区切って入力する。各リストは空白またはカンマ区切りの整数。例: 1 4 5 | 1 3 4 | 2 6',
  outputSpec: '併合後の整数列を空白区切りで返す。例: 1 1 2 3 4 4 5 6',
  constraints: ['0 ≤ K ≤ 8', '各リスト長は 0〜8', '各リストは昇順', '値は整数'],
  applicability: [
    '複数のソート済み列を 1 本にまとめたい。',
    '常に「各列の先頭」だけが候補になる。',
    'K が大きく、全要素を毎回なめると無駄が大きい。',
  ],
  counterexamples: [
    '入力がソートされていない → まず各列をソートするか別手法が必要。',
    'K=2 だけなら通常のマージで十分。',
    '全データを一度に配列へ集めてソートしてもよい制約なら、それでも O(N log N) で通る。',
  ],
  insight:
    '各リストは昇順なので、次に全体最小になりうるのは「各リストの現在の先頭」だけ。K 個の先頭を最小ヒープに持てば、最小取り出しと次要素の補充を繰り返すだけで全体が昇順に並ぶ。',
  pitfalls: [
    '取り出した要素と同じリストの次要素を補充し忘れると、そのリストが途中で止まる。',
    '空リストを最初にヒープへ入れないようにする。',
    'ヒープには値だけでなく「どのリストの何番目か」を持たせる。',
  ],
  complexity: { time: 'O(N log K)', space: 'O(K)', note: 'N は全要素数。ヒープには各リストから高々 1 個だけ入る。' },
  bruteForce: {
    name: '全部つなげてソート',
    time: 'O(N log N)',
    space: 'O(N)',
    description: '全要素を 1 配列に集めてソートする方法。簡単だが、各リストが既にソート済みという性質を使っていない。',
  },
  defaultInput: '1 4 5 | 1 3 4 | 2 6',
  presets: [
    { label: '基本', input: '1 4 5 | 1 3 4 | 2 6' },
    { label: '空リストあり', input: '1 2 | | 3 4' },
    { label: '1本だけ', input: '5 6 7' },
  ],
  code: {
    ts: `type Node = { val: number; next: Node | null };
type HeapItem = { val: number; list: number; node: Node };

function mergeKLists(lists: (Node | null)[]): Node | null {
  const heap: HeapItem[] = [];
  const push = (item: HeapItem) => {
    heap.push(item);
    heap.sort((a, b) => a.val - b.val); // 教材用の簡易ヒープ
  };

  for (let i = 0; i < lists.length; i++) {
    if (lists[i] !== null) push({ val: lists[i]!.val, list: i, node: lists[i]! });
  }

  const dummy: Node = { val: 0, next: null };
  let tail = dummy;
  while (heap.length > 0) {
    const min = heap.shift()!; // 最小を取り出す
    tail.next = min.node;
    tail = tail.next;
    if (min.node.next !== null) {
      const next = min.node.next;
      push({ val: next.val, list: min.list, node: next });
    }
  }
  return dummy.next;
}`,
    python: `import heapq

def merge_k_lists(lists):
    heap = []
    for i, node in enumerate(lists):
        if node is not None:
            heapq.heappush(heap, (node.val, i, node))

    dummy = ListNode(0)
    tail = dummy
    while heap:
        val, i, node = heapq.heappop(heap)  # 最小を取り出す
        tail.next = node
        tail = tail.next
        if node.next is not None:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
    go: `import "container/heap"

type MinHeap []*ListNode

func (h MinHeap) Len() int            { return len(h) }
func (h MinHeap) Less(i, j int) bool  { return h[i].Val < h[j].Val }
func (h MinHeap) Swap(i, j int)       { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x interface{}) { *h = append(*h, x.(*ListNode)) }
func (h *MinHeap) Pop() interface{} {
	old := *h
	n := len(old)
	item := old[n-1]
	*h = old[:n-1]
	return item
}

func mergeKLists(lists []*ListNode) *ListNode {
	h := &MinHeap{}
	heap.Init(h)
	for _, node := range lists {
		if node != nil {
			heap.Push(h, node) // 先頭を入れる
		}
	}

	dummy := &ListNode{}
	tail := dummy
	for h.Len() > 0 {
		min := heap.Pop(h).(*ListNode) // 最小を取り出す
		tail.Next = min
		tail = tail.Next
		if min.Next != nil {
			heap.Push(h, min.Next) // 次を補充
		}
	}
	return dummy.Next
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1 4 5 | 1 3 4 | 2 6', expect: '1 1 2 3 4 4 5 6' },
    { label: '空リストあり', input: '1 2 | | 3 4', expect: '1 2 3 4' },
    { label: '1本だけ', input: '5 6 7', expect: '5 6 7' },
  ],
  related: ['shortest-path-bfs', 'tree-level-order'],
};
