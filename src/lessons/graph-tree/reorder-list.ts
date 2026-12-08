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
  const n = values.length;

  if (n <= 1) {
    const out = values.join(' ');
    t.push(2, '要素が0個または1個なので、そのまま。', { arrays: [arr(values.slice(), { label: 'リスト' })] }, { vars: vars(['答え', out || '(空)', 'done']) });
    return t.done(out);
  }

  // find middle (slow/fast)
  let slow = 0;
  let fast = 0;
  t.push(
    4,
    'ステップ1: slow/fast で中点を探す。slow を1歩、fast を2歩進める。',
    { arrays: [arr(values, { label: '元のリスト', pointers: [ptr(slow, 'slow', 'active'), ptr(fast, 'fast', 'compare')] })] },
    { vars: vars(['slow', values[slow]], ['fast', values[fast]]) },
  );

  while (fast + 1 < n && fast + 2 < n) {
    slow = slow + 1;
    fast = fast + 2;
    t.push(7,
      `slow=${values[slow]}, fast=${values[fast]} に進んだ。fast がまだ進めるか確認。`,
      { arrays: [arr(values, { label: '元のリスト', pointers: [ptr(slow, 'slow', 'active'), ptr(fast, 'fast', 'compare')], marks: values.map((_, i) => ({ index: i, tone: i <= slow ? 'active' as const : 'muted' as const })) })] },
      { vars: vars(['slowIndex', slow], ['fastIndex', fast]) },
    );
  }
  const mid = slow;
  t.push(
    9,
    `中点は index ${mid}（値 ${values[mid]}）。ここから後半を切り離して反転する。`,
    { arrays: [arr(values, { label: '元のリスト', pointers: [ptr(mid, 'mid', 'warn')], marks: values.map((_, i) => ({ index: i, tone: i <= mid ? 'done' as const : 'compare' as const })) })] },
    { vars: vars(['mid', mid, 'warn'], ['前半', values.slice(0, mid + 1).join(' ')], ['後半', values.slice(mid + 1).join(' ')]) },
  );

  // reverse second half
  const second = values.slice(mid + 1);
  const rev = second.slice().reverse();
  t.push(
    12,
    `後半 [${second.join(', ')}] を反転して [${rev.join(', ')}] にする。`,
    {
      arrays: [
        arr(values.slice(0, mid + 1), { label: '前半（そのまま）', marks: values.slice(0, mid + 1).map((_, i) => ({ index: i, tone: 'done' as const })) }),
        arr(rev, { label: '後半（反転後）', marks: rev.map((_, i) => ({ index: i, tone: 'compare' as const })) }),
      ],
    },
    { vars: vars(['後半反転', rev.join(' ') || '(空)', 'compare']) },
  );

  // merge alternating
  const merged: number[] = [];
  const first = values.slice(0, mid + 1);
  let i = 0;
  let j = 0;
  while (i < first.length || j < rev.length) {
    if (i < first.length) {
      merged.push(first[i]);
      t.push(
        16,
        `前半から ${first[i]} を追加する。`,
        {
          arrays: [
            arr(first, { label: '前半', pointers: [ptr(i, 'i', 'active')], marks: first.map((_, k) => ({ index: k, tone: k < i ? 'done' as const : k === i ? 'active' as const : 'muted' as const })) }),
            arr(rev, { label: '後半（反転）', pointers: j < rev.length ? [ptr(j, 'j', 'compare')] : [], marks: rev.map((_, k) => ({ index: k, tone: k < j ? 'done' as const : 'muted' as const })) }),
            arr(merged.slice(), { label: '結果', marks: merged.map((_, k) => ({ index: k, tone: k === merged.length - 1 ? 'done' as const : 'muted' as const })) }),
          ],
        },
        { vars: vars(['追加', first[i], 'active'], ['i', i], ['j', j]) },
      );
      i++;
    }
    if (j < rev.length) {
      merged.push(rev[j]);
      t.push(
        20,
        `後半（反転）から ${rev[j]} を追加する。`,
        {
          arrays: [
            arr(first, { label: '前半', pointers: i < first.length ? [ptr(i, 'i', 'active')] : [], marks: first.map((_, k) => ({ index: k, tone: k < i ? 'done' as const : 'muted' as const })) }),
            arr(rev, { label: '後半（反転）', pointers: [ptr(j, 'j', 'compare')], marks: rev.map((_, k) => ({ index: k, tone: k < j ? 'done' as const : k === j ? 'compare' as const : 'muted' as const })) }),
            arr(merged.slice(), { label: '結果', marks: merged.map((_, k) => ({ index: k, tone: k === merged.length - 1 ? 'done' as const : 'muted' as const })) }),
          ],
        },
        { vars: vars(['追加', rev[j], 'compare'], ['i', i], ['j', j]) },
      );
      j++;
    }
  }

  const out = merged.join(' ');
  t.push(23,
    `交互に併合完了。結果は「${out}」。`,
    { arrays: [arr(merged, { label: '並べ替え後', marks: merged.map((_, k) => ({ index: k, tone: 'done' as const })) })] },
    { vars: vars(['答え', out, 'done']) },
  );
  return t.done(out);
}

export const reorderList: Lesson = {
  id: 'reorder-list',
  plate: 122,
  title: '連結リストを並べ替える',
  pattern: '中点＋反転＋併合',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'リストを中点で2つに分け、後半を反転し、前半と後半を交互に併合して L0→Ln→L1→Ln-1… を作る。',
  tags: ['連結リスト', '2ポインタ', '反転', '併合'],
  problem:
    '単方向連結リスト L0→L1→…→Ln-1 が与えられる。ノードの値を変えずに、L0→Ln-1→L1→Ln-2→… の順に並べ替えよ。\n\n中点を見つけ、後半を反転し、2つを交互に編み込む。',
  inputSpec: 'ノードの値を空白またはカンマ区切りで並べる。例: 1, 2, 3, 4',
  outputSpec: '並べ替え後の値を空白区切りで返す。例: 1 4 2 3',
  constraints: ['0 ≤ ノード数 ≤ 10', '値は整数'],
  applicability: [
    'リストの前と後ろから交互に取りたい。',
    '中点検出（slow/fast）・反転・併合という基本操作を組み合わせられる。',
  ],
  counterexamples: [
    '配列ならインデックスで直接並べ替えられるので、この3段構えは不要。',
    'ランダムアクセスが必要な操作が多いなら連結リスト自体が不向き。',
  ],
  insight:
    '目標の順序は「前半の先頭から」と「後半の末尾から」を交互に取る形。後半の末尾から取るには後半を反転すれば先頭から取れるようになる。だから「中点で分割 → 後半反転 → 交互マージ」の3段になる。',
  pitfalls: [
    '中点で切るとき、前半の末尾の next を null にしてループを断つ（概念上重要）。',
    '後半の長さは前半と同じか1少ない。併合ループの条件に注意。',
    'slow/fast の止め方で中点の位置がずれる。前半を長めにしたいなら fast が2歩進めなくなったら止める。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '中点検出・反転・併合はいずれも線形走査で、追加ポインタのみ。' },
  bruteForce: {
    name: '配列に出して両端から詰める',
    time: 'O(n)',
    space: 'O(n)',
    description: '値を配列にコピーし、左右のインデックスで交互に並べ直す。簡単だが O(n) 追加メモリ。',
  },
  defaultInput: '1, 2, 3, 4',
  presets: [
    { label: '偶数個', input: '1, 2, 3, 4' },
    { label: '奇数個', input: '1, 2, 3, 4, 5' },
    { label: '2要素', input: '1, 2' },
  ],
  code: {
    ts: `type ListNode = { val: number; next: ListNode | null };

function reorderList(head: ListNode | null): void {
  if (!head || !head.next) return;

  // 1. 中点を探す
  let slow: ListNode | null = head;
  let fast: ListNode | null = head;
  while (fast.next && fast.next.next) {
    slow = slow!.next;
    fast = fast.next.next;
  }

  // 2. 後半を反転
  let prev: ListNode | null = null;
  let curr: ListNode | null = slow!.next;
  slow!.next = null; // 前半を切る
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  // 3. 交互に併合
  let p1: ListNode | null = head;
  let p2: ListNode | null = prev;
  while (p2) {
    const n1 = p1!.next;
    const n2 = p2.next;
    p1!.next = p2;
    p2.next = n1;
    p1 = n1;
    p2 = n2;
  }
}`,
    python: `def reorder_list(head):
    if not head or not head.next:
        return

    # 1. 中点を探す
    slow, fast = head, head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next

    # 2. 後半を反転
    prev, curr = None, slow.next
    slow.next = None  # 前半を切る
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt

    # 3. 交互に併合
    p1, p2 = head, prev
    while p2:
        n1, n2 = p1.next, p2.next
        p1.next = p2
        p2.next = n1
        p1, p2 = n1, n2`,
    go: `func reorderList(head *ListNode) {
	if head == nil || head.Next == nil { return }

	// 1. 中点を探す
	slow, fast := head, head
	for fast.Next != nil && fast.Next.Next != nil {
		slow = slow.Next
		fast = fast.Next.Next
	}

	// 2. 後半を反転
	var prev *ListNode
	curr := slow.Next
	slow.Next = nil // 前半を切る
	for curr != nil {
		next := curr.Next
		curr.Next = prev
		prev = curr
		curr = next
	}

	// 3. 交互に併合
	p1, p2 := head, prev
	for p2 != nil {
		n1, n2 := p1.Next, p2.Next
		p1.Next = p2
		p2.Next = n1
		p1, p2 = n1, n2
	}
}`,
  },
  run,
  cases: [
    { label: '偶数個', input: '1, 2, 3, 4', expect: '1 4 2 3' },
    { label: '奇数個', input: '1, 2, 3, 4, 5', expect: '1 5 2 4 3' },
    { label: '2要素', input: '1, 2', expect: '1 2' },
    { label: '1要素', input: '1', expect: '1' },
  ],
  related: ['reverse-linked-list', 'merge-two-sorted-lists', 'linked-list-cycle'],
};
