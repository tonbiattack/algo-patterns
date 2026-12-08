import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 0, max: 10, name: '石の重さ' });
}

function heapPushMax(h: number[], v: number): void {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (h[p] >= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
function heapPopMax(h: number[]): number {
  const top = h[0];
  const last = h.pop()!;
  if (h.length > 0) {
    h[0] = last;
    let i = 0;
    for (;;) {
      let s = i;
      const l = i * 2 + 1;
      const r = l + 1;
      if (l < h.length && h[l] > h[s]) s = l;
      if (r < h.length && h[r] > h[s]) s = r;
      if (s === i) break;
      [h[i], h[s]] = [h[s], h[i]];
      i = s;
    }
  }
  return top;
}

function run(raw: string): Trace {
  const stones = parse(raw);
  const t = new TraceBuilder();
  const h: number[] = [];

  const frame = () => ({
    arrays: [
      arr(stones, { label: '元の石' }),
      arr([...h], { label: '最大ヒープ（根が最も重い）' }),
    ],
  });

  t.push(3, '全ての石を最大ヒープに入れる。根が常に最も重い石。', frame(), {
    vars: vars(['石の数', stones.length]),
  });

  for (const s of stones) heapPushMax(h, s);
  t.push(4, `ヒープ構築完了。根は ${h[0] ?? 0}。`, frame(), {
    vars: vars(['根', h[0] ?? 0, 'active']),
  });

  let step = 0;
  while (h.length > 1 && step < 20) {
    const y = heapPopMax(h); // heaviest
    const x = heapPopMax(h); // second
    step++;
    if (y === x) {
      t.push(9, `最も重い ${y} と次の ${x} をぶつける。同じ重さなので両方消える。`, frame(), {
        vars: vars(['y(最大)', y], ['x(次)', x], ['結果', '消滅', 'warn']),
      });
    } else {
      const remain = y - x;
      heapPushMax(h, remain);
      t.push(11, `最も重い ${y} と次の ${x} をぶつける。残り ${remain} をヒープに戻す。`, frame(), {
        vars: vars(['y(最大)', y], ['x(次)', x], ['残り', remain, 'active']),
      });
    }
  }

  const ans = h.length === 0 ? 0 : h[0];
  t.push(15, `終了。残った石の重さは ${ans}。`, frame(), {
    vars: vars(['答え', ans, 'done']),
  });
  return t.done(String(ans));
}

const CODE_TS = `function lastStoneWeight(stones: number[]): number {
  // 最大ヒープ（簡易実装）
  const h: number[] = [];
  const push = (v: number) => {
    h.push(v);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p] >= h[i]) break;
      [h[p], h[i]] = [h[i], h[p]];
      i = p;
    }
  };
  const pop = (): number => {
    const top = h[0];
    const last = h.pop()!;
    if (h.length > 0) {
      h[0] = last;
      let i = 0;
      for (;;) {
        let s = i, l = i * 2 + 1, r = l + 1;
        if (l < h.length && h[l] > h[s]) s = l;
        if (r < h.length && h[r] > h[s]) s = r;
        if (s === i) break;
        [h[i], h[s]] = [h[s], h[i]];
        i = s;
      }
    }
    return top;
  };

  for (const s of stones) push(s);
  while (h.length > 1) {
    const y = pop(); // 最も重い
    const x = pop(); // 次に重い
    if (y !== x) push(y - x); // 残りを戻す
  }
  return h.length === 0 ? 0 : h[0];
}`;

const CODE_PY = `import heapq

def last_stone_weight(stones):
    # Python の heapq は最小ヒープなので負値で最大ヒープにする
    h = [-s for s in stones]
    heapq.heapify(h)
    while len(h) > 1:
        y = -heapq.heappop(h)  # 最も重い
        x = -heapq.heappop(h)  # 次に重い
        if y != x:
            heapq.heappush(h, -(y - x))  # 残りを戻す
    return -h[0] if h else 0

# 例:
# last_stone_weight([2, 7, 4, 1, 8, 1]) -> 1`;

const CODE_GO = `import "container/heap"

type MaxHeap []int
func (h MaxHeap) Len() int            { return len(h) }
func (h MaxHeap) Less(i, j int) bool  { return h[i] > h[j] } // 最大ヒープ
func (h MaxHeap) Swap(i, j int)       { h[i], h[j] = h[j], h[i] }
func (h *MaxHeap) Push(x interface{}) { *h = append(*h, x.(int)) }
func (h *MaxHeap) Pop() interface{} {
	old := *h
	v := old[len(old)-1]
	*h = old[:len(old)-1]
	return v
}

func lastStoneWeight(stones []int) int {
	h := &MaxHeap{}
	for _, s := range stones {
		*h = append(*h, s)
	}
	heap.Init(h)
	for h.Len() > 1 {
		y := heap.Pop(h).(int) // 最も重い
		x := heap.Pop(h).(int) // 次に重い
		if y != x {
			heap.Push(h, y-x) // 残りを戻す
		}
	}
	if h.Len() == 0 {
		return 0
	}
	return (*h)[0]
}`;

export const lastStoneWeightLg: Lesson = {
  id: 'last-stone-weight',
  plate: 145,
  title: 'Last Stone Weight',
  pattern: '最大ヒープのシミュレーション',
  category: 'search-stack',
  difficulty: 'basic',
  summary: '最も重い2つの石を毎回取り出してぶつける。最大ヒープで取り出しを O(log n) にする。',
  tags: ['ヒープ', 'シミュレーション', '優先度付きキュー'],
  problem:
    '石の重さの配列 stones が与えられる。毎回もっとも重い2つの石 x ≤ y を選ぶ。x == y なら両方消える。x != y なら重さ y-x の石が残る。最後に残る石の重さを返せ（なければ 0）。',
  inputSpec: 'カンマ/空白区切りの整数列。例: 2, 7, 4, 1, 8, 1',
  outputSpec: '最後に残る石の重さ。なければ 0。',
  constraints: ['1 ≤ stones.length ≤ 10（教材例）', '1 ≤ stones[i] ≤ 1000'],
  applicability: [
    '毎回「最大（または最小）を2つ取り出す」操作が必要。',
    '取り出しと再挿入を繰り返すシミュレーション。',
    'ソートし直すよりヒープが自然。',
  ],
  counterexamples: [
    '取り出す個数が固定で最大/最小だけならヒープが最適。',
    'ランダムアクセスや順序統計が必要なら別の構造を考える。',
  ],
  insight:
    '毎回全体をソートし直す必要はない。必要なのは「今の最大2つ」だけなので最大ヒープが合う。2つ取り出して結果を戻す操作を、ヒープが空か1個になるまで繰り返す。',
  pitfalls: [
    'Python の heapq は最小ヒープなので符号反転が必要。',
    '同じ重さのときは何も戻さない（0 を push しない）。',
    'ヒープが1個以下になったら終了。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: '各石は高々定数回 push/pop される。' },
  bruteForce: {
    name: '毎回ソート',
    time: 'O(n^2 log n)',
    space: 'O(n)',
    description: '毎ステップ配列をソートして末尾2つを処理する。簡単だが無駄が多い。',
  },
  defaultInput: '2, 7, 4, 1, 8, 1',
  presets: [
    { label: '基本', input: '2, 7, 4, 1, 8, 1' },
    { label: '全部消える', input: '2, 2' },
    { label: '1つだけ', input: '1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '2, 7, 4, 1, 8, 1', expect: '1' },
    { label: '全部消える', input: '2, 2', expect: '0' },
    { label: '1つだけ', input: '1', expect: '1' },
    { label: '差が残る', input: '9, 3, 2, 10', expect: '0' },
  ],
  related: ['kth-largest-element-in-a-stream', 'top-k-frequent'],
};
