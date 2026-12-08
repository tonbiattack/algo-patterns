import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  if (raw.trim() === '') return [];
  return parseNumberList(raw, { min: 0, max: 10, name: 'リスト' });
}

function run(raw: string): Trace {
  const values = parse(raw);
  const t = new TraceBuilder();
  const a = values.slice();
  let prev = -1;
  let curr = 0;
  const n = a.length;

  const frame = (p: number, c: number, next: number | null) => {
    const pointers = [];
    if (p >= 0 && p < n) pointers.push(ptr(p, 'prev', 'done'));
    if (c >= 0 && c < n) pointers.push(ptr(c, 'curr', 'active'));
    if (next !== null && next >= 0 && next < n) pointers.push(ptr(next, 'next', 'compare'));
    const marks = a.map((_, i) => {
      if (i === p) return { index: i, tone: 'done' as const };
      if (i === c) return { index: i, tone: 'active' as const };
      if (i < c && c >= 0) return { index: i, tone: 'done' as const };
      return { index: i, tone: 'muted' as const };
    });
    return { arrays: [arr(a, { label: 'ノード列（値）', pointers, marks })] };
  };

  t.push(
    3,
    'prev=null, curr=head から開始する。各ノードの next を前に向け替えていく。',
    frame(prev, curr, curr < n ? curr + 1 < n ? curr + 1 : null : null),
    { vars: vars(['prev', 'null'], ['curr', curr < n ? a[curr] : 'null']) },
  );

  while (curr < n) {
    const next = curr + 1;
    const nextVal = next < n ? a[next] : null;
    t.push(7,
      `next = curr.next（${nextVal === null ? 'null' : nextVal}）を退避する。リンクを切る前に覚えておく。`,
      frame(prev, curr, next < n ? next : null),
      { vars: vars(['curr', a[curr], 'active'], ['next', nextVal === null ? 'null' : nextVal, 'compare']) },
    );

    // conceptual reverse: curr.next = prev (we model by noting)
    t.push(
      8,
      `curr.next を prev（${prev >= 0 ? a[prev] : 'null'}）に向ける。${a[curr]} の矢印が反転した。`,
      frame(prev, curr, next < n ? next : null),
      { vars: vars(['curr', a[curr], 'active'], ['prev', prev >= 0 ? a[prev] : 'null', 'done']) },
    );

    prev = curr;
    curr = next;
    t.push(
      10,
      `prev を curr に、curr を next に進める。次のノードへ。`,
      frame(prev, curr, curr < n ? curr : null),
      { vars: vars(['prev', a[prev], 'done'], ['curr', curr < n ? a[curr] : 'null', curr < n ? 'active' : 'muted']) },
    );
  }

  // build output: reversed
  const reversed = values.slice().reverse();
  const out = reversed.join(' ');
  t.push(14,
    `curr が null になった。prev が新しい先頭。反転結果は「${out}」。`,
    { arrays: [arr(reversed, { label: '反転後のノード列（値）', marks: reversed.map((_, i) => ({ index: i, tone: 'done' as const })) })] },
    { vars: vars(['新しいhead', reversed.length > 0 ? reversed[0] : 'null', 'done'], ['答え', out === '' ? '(空)' : out]) },
  );

  return t.done(out);
}

export const reverseLinkedList: Lesson = {
  id: 'reverse-linked-list',
  plate: 119,
  title: '連結リストを反転する',
  pattern: '3ポインタ反転',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: 'prev/curr/next の3ポインタで、各ノードの next を前に向け替えながら1回走査で反転する。',
  tags: ['連結リスト', 'ポインタ', '反転'],
  problem:
    '単方向連結リストの先頭が与えられる。リンクの向きをすべて逆にして、新しい先頭を返せ。\n\n値だけを並べ替えるのではなく、各ノードの next ポインタを付け替える操作として考える。',
  inputSpec: 'ノードの値を空白またはカンマ区切りで並べる。例: 1, 2, 3, 4, 5',
  outputSpec: '反転後の値を空白区切りで返す。例: 5 4 3 2 1',
  constraints: ['0 ≤ ノード数 ≤ 10', '値は整数'],
  applicability: [
    '単方向リストの向きを反転したい。',
    '追加メモリ O(1) で in-place に付け替えたい。',
    '走査しながら「前のノード」を覚えておける。',
  ],
  counterexamples: [
    'ランダムアクセスが必要なら配列の方が適している。',
    '双方向リストなら prev/next 両方の付け替えが必要（考え方は同じ）。',
  ],
  insight:
    '単方向リストは後ろにしか進めないので、反転するには「次」を失う前に退避し、curr.next を prev に向け、3つのポインタを一歩ずつ前進させる。これを curr が null になるまで繰り返すと、prev が新しい先頭になる。',
  pitfalls: [
    'next を退避する前に curr.next を書き換えると、残りのリストを見失う。',
    'prev の初期値は null（反転後の末尾は null を指す）。',
    'ループ後に返すのは curr ではなく prev。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '各ノードを1回だけ触り、ポインタ3本のみ使用。' },
  bruteForce: {
    name: '配列にコピーして逆順に組み直す',
    time: 'O(n)',
    space: 'O(n)',
    description: '値を配列に集めて逆順に新しいリストを作る。簡単だが追加メモリが O(n)。',
  },
  defaultInput: '1, 2, 3, 4, 5',
  presets: [
    { label: '基本', input: '1, 2, 3, 4, 5' },
    { label: '2要素', input: '1, 2' },
    { label: '1要素', input: '42' },
  ],
  code: {
    ts: `type ListNode = { val: number; next: ListNode | null };

function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr: ListNode | null = head;

  while (curr !== null) {
    const next = curr.next; // 退避
    curr.next = prev;       // 反転
    prev = curr;            // prev を進める
    curr = next;            // curr を進める
  }

  return prev; // 新しい先頭
}`,
    python: `def reverse_list(head):
    prev = None
    curr = head

    while curr is not None:
        nxt = curr.next   # 退避
        curr.next = prev  # 反転
        prev = curr       # prev を進める
        curr = nxt        # curr を進める

    return prev  # 新しい先頭`,
    go: `func reverseList(head *ListNode) *ListNode {
	var prev *ListNode = nil
	curr := head

	for curr != nil {
		next := curr.Next // 退避
		curr.Next = prev  // 反転
		prev = curr       // prev を進める
		curr = next       // curr を進める
	}

	return prev // 新しい先頭
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3, 4, 5', expect: '5 4 3 2 1' },
    { label: '2要素', input: '1, 2', expect: '2 1' },
    { label: '1要素', input: '42', expect: '42' },
    { label: '空', input: '', expect: '' },
  ],
  related: ['merge-two-sorted-lists', 'reorder-list'],
};
