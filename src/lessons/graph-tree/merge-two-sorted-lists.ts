import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface MergeInput {
  a: number[];
  b: number[];
}

function parse(raw: string): MergeInput {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「リストA | リストB」の形式です（例: 1, 2, 4 | 1, 3, 4）。');
  }
  const a = parts[0].trim() === '' ? [] : parseNumberList(parts[0], { min: 0, max: 10, name: 'リストA' });
  const b = parts[1].trim() === '' ? [] : parseNumberList(parts[1], { min: 0, max: 10, name: 'リストB' });
  return { a, b };
}

function run(raw: string): Trace {
  const { a, b } = parse(raw);
  const t = new TraceBuilder();
  let i = 0;
  let j = 0;
  const out: number[] = [];

  const frame = (pi: number, pj: number, picked: 'a' | 'b' | null) => {
    const aPtrs = pi < a.length ? [ptr(pi, 'i', picked === 'a' ? 'done' : 'active')] : [];
    const bPtrs = pj < b.length ? [ptr(pj, 'j', picked === 'b' ? 'done' : 'active')] : [];
    return {
      arrays: [
        arr(a, { label: 'リストA', pointers: aPtrs, marks: a.map((_, k) => ({ index: k, tone: k < pi ? 'done' as const : k === pi ? 'active' as const : 'muted' as const })) }),
        arr(b, { label: 'リストB', pointers: bPtrs, marks: b.map((_, k) => ({ index: k, tone: k < pj ? 'done' as const : k === pj ? 'active' as const : 'muted' as const })) }),
        arr(out.slice(), { label: '併合結果（dummy の次から）', marks: out.map((_, k) => ({ index: k, tone: k === out.length - 1 ? 'done' as const : 'muted' as const })) }),
      ],
    };
  };

  t.push(
    4,
    'ダミーノードを用意し、tail を dummy に置く。i=0, j=0 から小さい方をつなぐ。',
    frame(i, j, null),
    { vars: vars(['i', i], ['j', j], ['結果', '(空)']) },
  );

  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      out.push(a[i]);
      t.push(9,
        `A[${i}]=${a[i]} <= B[${j}]=${b[j]}。A のノードを tail.next につなぎ、i と tail を進める。`,
        frame(i, j, 'a'),
        { vars: vars(['選ぶ', `A[${i}]=${a[i]}`, 'done'], ['i', i], ['j', j]) },
      );
      i++;
    } else {
      out.push(b[j]);
      t.push(
        12,
        `A[${i}]=${a[i]} > B[${j}]=${b[j]}。B のノードを tail.next につなぎ、j と tail を進める。`,
        frame(i, j, 'b'),
        { vars: vars(['選ぶ', `B[${j}]=${b[j]}`, 'done'], ['i', i], ['j', j]) },
      );
      j++;
    }
  }

  if (i < a.length) {
    const rest = a.slice(i);
    out.push(...rest);
    t.push(
      16,
      `B が尽きた。A の残り [${rest.join(', ')}] をそのまま tail.next につなぐ。`,
      frame(i, j, null),
      { vars: vars(['残り', `A[${i}..]`, 'compare'], ['追加数', rest.length]) },
    );
  } else if (j < b.length) {
    const rest = b.slice(j);
    out.push(...rest);
    t.push(
      16,
      `A が尽きた。B の残り [${rest.join(', ')}] をそのまま tail.next につなぐ。`,
      frame(i, j, null),
      { vars: vars(['残り', `B[${j}..]`, 'compare'], ['追加数', rest.length]) },
    );
  }

  const outStr = out.join(' ');
  t.push(20,
    `併合完了。dummy.next が先頭。結果は「${outStr || '(空)'}」。`,
    { arrays: [arr(out.slice(), { label: '併合結果', marks: out.map((_, k) => ({ index: k, tone: 'done' as const })) })] },
    { vars: vars(['答え', outStr || '(空)', 'done']) },
  );

  return t.done(outStr);
}

export const mergeTwoSortedLists: Lesson = {
  id: 'merge-two-sorted-lists',
  plate: 120,
  title: '2つのソート済みリストを併合する',
  pattern: 'ダミーノード併合',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: 'dummy/tail を置き、2つの先頭を比べて小さい方をつなぐ。片方が尽きたら残りを丸ごとつなぐ。',
  tags: ['連結リスト', 'マージ', 'ダミーノード', '2ポインタ'],
  problem:
    'ソート済みの単方向連結リストが2つ与えられる。2つを1つのソート済みリストに併合して返せ。\n\n新しいノードを作らず、既存ノードの next を付け替えて併合する。',
  inputSpec: '「リストA | リストB」の形式。各リストはカンマ区切りの整数。例: 1, 2, 4 | 1, 3, 4',
  outputSpec: '併合後の値を空白区切りで返す。例: 1 1 2 3 4 4',
  constraints: ['0 ≤ 各リスト長 ≤ 10', '各リストは昇順', '値は整数'],
  applicability: [
    '2つのソート済み列を1つのソート済み列にまとめたい。',
    '先頭同士の比較だけで次に選ぶ要素が決まる（マージソートの併合と同じ）。',
  ],
  counterexamples: [
    'ソートされていないリスト同士は、先にソートするか別の方法が必要。',
    'k 本のリスト併合ならヒープ（優先度付きキュー）を使う形が自然。',
  ],
  insight:
    '2つとも昇順なので、残りの先頭のうち小さい方は全体の中でも最小。これを繰り返せば全体がソートされたまま並ぶ。ダミーノードを置くと「先頭を特別扱いしない」実装になり、境界条件が減る。',
  pitfalls: [
    'dummy を使わないと、最初の1個の処理が分岐してバグりやすい。',
    '比較を <= にしておくと安定（同値のとき A を優先）になる。',
    '片方が尽きたら、残りはすでにソート済みなのでループせずそのままつなげる。',
  ],
  complexity: { time: 'O(n+m)', space: 'O(1)', note: '各ノードを1回だけつなぎ替える。ダミーノード分のみ追加。' },
  bruteForce: {
    name: '全部つなげてソートし直す',
    time: 'O((n+m) log(n+m))',
    space: 'O(n+m)',
    description: '2つを連結してからソートする。簡単だが、元がソート済みという性質を使っていない。',
  },
  defaultInput: '1, 2, 4 | 1, 3, 4',
  presets: [
    { label: '基本', input: '1, 2, 4 | 1, 3, 4' },
    { label: '片方が空', input: '1, 2, 3 | ' },
    { label: '交互', input: '1, 3, 5 | 2, 4, 6' },
  ],
  code: {
    ts: `type ListNode = { val: number; next: ListNode | null };

function mergeTwoLists(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy: ListNode = { val: 0, next: null };
  let tail = dummy;
  let i = a;
  let j = b;

  while (i !== null && j !== null) {
    if (i.val <= j.val) {
      tail.next = i;
      i = i.next;
    } else {
      tail.next = j;
      j = j.next;
    }
    tail = tail.next;
  }

  tail.next = i !== null ? i : j;
  return dummy.next;
}`,
    python: `def merge_two_lists(a, b):
    dummy = ListNode(0)
    tail = dummy
    i, j = a, b

    while i is not None and j is not None:
        if i.val <= j.val:
            tail.next = i
            i = i.next
        else:
            tail.next = j
            j = j.next
        tail = tail.next

    tail.next = i if i is not None else j
    return dummy.next`,
    go: `func mergeTwoLists(a *ListNode, b *ListNode) *ListNode {
	dummy := &ListNode{}
	tail := dummy
	i, j := a, b

	for i != nil && j != nil {
		if i.Val <= j.Val {
			tail.Next = i
			i = i.Next
		} else {
			tail.Next = j
			j = j.Next
		}
		tail = tail.Next
	}

	if i != nil {
		tail.Next = i
	} else {
		tail.Next = j
	}
	return dummy.Next
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 2, 4 | 1, 3, 4', expect: '1 1 2 3 4 4' },
    { label: '片方が空', input: '1, 2, 3 | ', expect: '1 2 3' },
    { label: '両方空', input: ' | ', expect: '' },
    { label: '交互', input: '1, 3, 5 | 2, 4, 6', expect: '1 2 3 4 5 6' },
  ],
  related: ['reverse-linked-list', 'reorder-list'],
};
