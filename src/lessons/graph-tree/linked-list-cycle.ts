import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface CycleInput {
  values: number[];
  pos: number; // -1 means no cycle
}

function parse(raw: string): CycleInput {
  const parts = raw.split('|');
  const values = parseNumberList(parts[0], { min: 1, max: 12, name: 'リスト' });
  let pos = -1;
  if (parts.length > 1 && parts[1].trim() !== '') {
    pos = parseInteger(parts[1], { min: -1, max: values.length - 1, name: 'cyclePos' });
  }
  return { values, pos };
}

function nextIndex(i: number, n: number, pos: number): number | null {
  if (i < 0) return null;
  if (i < n - 1) return i + 1;
  // at tail
  if (pos >= 0) return pos;
  return null;
}

function run(raw: string): Trace {
  const { values, pos } = parse(raw);
  const n = values.length;
  const t = new TraceBuilder();

  const frame = (slow: number | null, fast: number | null) => {
    const pointers = [];
    if (slow !== null && slow >= 0 && slow < n) pointers.push(ptr(slow, 'slow', 'active'));
    if (fast !== null && fast >= 0 && fast < n && fast !== slow) pointers.push(ptr(fast, 'fast', 'compare'));
    if (fast !== null && fast === slow && slow >= 0) {
      // show single pointer with both labels by pushing both
      // but ptr() takes one index; keep both
    }
    const marks = values.map((_, i) => {
      if (i === slow && i === fast) return { index: i, tone: 'warn' as const };
      if (i === slow) return { index: i, tone: 'active' as const };
      if (i === fast) return { index: i, tone: 'compare' as const };
      return { index: i, tone: 'muted' as const };
    });
    const label = pos >= 0 ? `ノード列（末尾→index ${pos} に循環）` : 'ノード列（循環なし）';
    return { arrays: [arr(values, { label, pointers, marks })] };
  };

  let slow: number | null = 0;
  let fast: number | null = 0;

  t.push(
    3,
    `slow=head, fast=head から開始。cyclePos=${pos >= 0 ? pos : 'なし'}。`,
    frame(slow, fast),
    { vars: vars(['slow', values[0]], ['fast', values[0]], ['cyclePos', pos >= 0 ? pos : 'none']) },
  );

  let stepCount = 0;
  const limit = n * n + 5;
  while (stepCount < limit) {
    // advance fast one
    const fast1 = fast === null ? null : nextIndex(fast, n, pos);
    if (fast1 === null) {
      t.push(7,
        'fast.next が null。終端に到達したので循環はない。',
        frame(slow, fast),
        { vars: vars(['fast.next', 'null', 'done'], ['結果', 'false', 'done']) },
      );
      return t.done('false');
    }
    const fast2 = nextIndex(fast1, n, pos);
    if (fast2 === null) {
      t.push(7,
        'fast.next.next が null。終端に到達したので循環はない。',
        frame(slow, fast1),
        { vars: vars(['fast.next.next', 'null', 'done'], ['結果', 'false', 'done']) },
      );
      return t.done('false');
    }

    slow = nextIndex(slow as number, n, pos);
    fast = fast2;
    stepCount++;

    t.push(
      8,
      `slow を1歩、fast を2歩進める。slow=${values[slow as number]}, fast=${values[fast as number]}。`,
      frame(slow, fast),
      { vars: vars(['slow', values[slow as number], 'active'], ['fast', values[fast as number], 'compare'], ['step', stepCount]) },
    );

    if (slow === fast) {
      t.push(
        10,
        `slow と fast が index ${slow}（値 ${values[slow as number]}）で一致。循環がある。`,
        frame(slow, fast),
        { vars: vars(['一致位置', slow as number, 'warn'], ['値', values[slow as number]], ['結果', 'true', 'done']) },
      );
      return t.done('true');
    }

    if (stepCount > n + 2) {
      // safety, though should not happen
      break;
    }
  }

  t.push(14, '安全上限に達した（想定外）。', frame(slow, fast), { vars: vars(['結果', 'true', 'warn']) });
  return t.done('true');
}

export const linkedListCycle: Lesson = {
  id: 'linked-list-cycle',
  plate: 121,
  title: '連結リストの循環を検出する',
  pattern: 'Floyd の循環検出',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: 'slow を1歩、fast を2歩進める。循環があれば必ずどこかで一致し、なければ fast が終端に着く。',
  tags: ['連結リスト', 'Floyd', '2ポインタ', '循環検出'],
  problem:
    '単方向連結リストの先頭が与えられる。リスト内に循環（どこかのノードの next が以前のノードを指す）があるか判定せよ。\n\n追加メモリ O(1) で判定したい。',
  inputSpec: '「値リスト | cyclePos」の形式。cyclePos は末尾が指す先のインデックス（0始まり）。循環がなければ省略または -1。例: 3, 2, 0, -4 | 1',
  outputSpec: '循環があれば "true"、なければ "false"。',
  constraints: ['1 ≤ ノード数 ≤ 12', 'cyclePos は -1 または有効なインデックス', '値は整数'],
  applicability: [
    '連結構造に循環があるかを O(1) 追加メモリで知りたい。',
    '「速いポインタと遅いポインタ」が追いつく性質を使える。',
  ],
  counterexamples: [
    '循環の開始位置も求めたい場合は、一致後にもう一段階（片方をheadに戻して同速で進める）が必要。',
    '訪問済み集合を使えるなら HashSet でも判定できるが追加メモリは O(n)。',
  ],
  insight:
    'fast は slow より1歩ずつ差を縮める（循環内では相対速度1）。循環があれば有限ステップで必ず一致する。循環がなければ fast が先に null に到達する。トラックを周回する速い走者が遅い走者に追いつくのと同じ原理。',
  pitfalls: [
    'fast.next と fast.next.next の両方が null でないことを確認してから2歩進める。',
    '空リストや1要素（自己ループなし）は循環なし。',
    '一致判定は「進めた後」に行う（初期状態は同じ場所なので最初から一致扱いにしない）。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: 'slow/fast の2ポインタのみ。循環があれば高々 n ステップで一致。' },
  bruteForce: {
    name: '訪問済み集合に記録する',
    time: 'O(n)',
    space: 'O(n)',
    description: '訪問したノード参照を Set に入れ、再訪問したら循環あり。分かりやすいがメモリを使う。',
  },
  defaultInput: '3, 2, 0, -4 | 1',
  presets: [
    { label: '循環あり', input: '3, 2, 0, -4 | 1' },
    { label: '循環なし', input: '1, 2, 3, 4 | -1' },
    { label: '末尾が先頭へ', input: '1, 2 | 0' },
  ],
  code: {
    ts: `type ListNode = { val: number; next: ListNode | null };

function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;

  while (fast !== null && fast.next !== null) {
    slow = slow!.next;       // 1歩
    fast = fast.next.next;   // 2歩
    if (slow === fast) {
      return true; // 一致 = 循環あり
    }
  }

  return false; // 終端に到達 = 循環なし
}`,
    python: `def has_cycle(head):
    slow = head
    fast = head

    while fast is not None and fast.next is not None:
        slow = slow.next        # 1歩
        fast = fast.next.next   # 2歩
        if slow is fast:
            return True  # 一致 = 循環あり

    return False  # 終端に到達 = 循環なし`,
    go: `func hasCycle(head *ListNode) bool {
	slow := head
	fast := head

	for fast != nil && fast.Next != nil {
		slow = slow.Next      // 1歩
		fast = fast.Next.Next // 2歩
		if slow == fast {
			return true // 一致 = 循環あり
		}
	}

	return false // 終端に到達 = 循環なし
}`,
  },
  run,
  cases: [
    { label: '循環あり', input: '3, 2, 0, -4 | 1', expect: 'true' },
    { label: '循環なし', input: '1, 2, 3, 4 | -1', expect: 'false' },
    { label: '末尾が先頭へ', input: '1, 2 | 0', expect: 'true' },
    { label: '1要素（循環なし）', input: '1 | -1', expect: 'false' },
  ],
  related: ['reverse-linked-list', 'reorder-list'],
};
