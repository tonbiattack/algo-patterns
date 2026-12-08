import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { values: number[]; k: number } {
  const parts = raw.trim().split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「リスト | k」の形式です（例: 1 2 3 4 5 | 2）。');
  }
  const values = parseNumberList(parts[0], { min: 0, max: 12, name: 'リスト' });
  const kStr = parts[1].trim();
  if (!/^\d+$/.test(kStr)) throw new InputError('k は整数で入力してください。');
  const k = Number(kStr);
  if (k < 1 || k > 12) throw new InputError('k は 1 以上 12 以下にしてください。');
  return { values, k };
}

function run(raw: string): Trace {
  const { values, k } = parse(raw);
  const t = new TraceBuilder();
  const a = values.slice();
  const n = a.length;

  const frame = (groupStart: number | null, l: number | null, r: number | null, note: string) => {
    const marks = a.map((_, i) => {
      if (l !== null && r !== null && i >= l && i <= r) return { index: i, tone: 'active' as const };
      if (groupStart !== null && i >= groupStart && i < groupStart + k) return { index: i, tone: 'compare' as const };
      return { index: i, tone: 'muted' as const };
    });
    const pointers = [] as { index: number; label: string; tone: 'active' | 'compare' | 'done' }[];
    if (groupStart !== null && groupStart < n) pointers.push({ index: groupStart, label: 'start', tone: 'compare' });
    if (l !== null && l >= 0 && l < n) pointers.push({ index: l, label: 'l', tone: 'active' });
    if (r !== null && r >= 0 && r < n && r !== l) pointers.push({ index: r, label: 'r', tone: 'active' });
    return { arrays: [arr(a, { label: 'list', pointers, marks })], caption: note };
  };

  t.push(3, `k=${k}。リスト長は ${n}。先頭から k 個ずつ区間を確認する。`, frame(null, null, null, 'init'), {
    vars: vars(['n', n], ['k', k]),
  });

  let group = 0;
  for (let start = 0; start + k <= n; start += k) {
    group++;
    const end = start + k - 1;
    t.push(5, `区間 [${start}, ${end}] は ${k} 個あるので反転対象。`, frame(start, start, end, 'group found'), {
      vars: vars(['group', group], ['start', start], ['end', end, 'active']),
    });

    let l = start;
    let r = end;
    while (l < r) {
      t.push(9, `l=${l}, r=${r} を交換する。`, frame(start, l, r, 'swap'), {
        vars: vars(['swap', `${a[l]} <-> ${a[r]}`, 'active']),
      });
      const tmp = a[l];
      a[l] = a[r];
      a[r] = tmp;
      t.push(10, `交換後: [${a.slice(start, end + 1).join(' ')}]。内側へ進む。`, frame(start, l, r, 'after swap'), {
        vars: vars(['l', l], ['r', r], ['segment', a.slice(start, end + 1).join(' '), 'done']),
      });
      l++;
      r--;
    }
    t.push(14, `区間 [${start}, ${end}] の反転が完了。`, frame(start, null, null, 'segment done'), {
      vars: vars(['segment', a.slice(start, end + 1).join(' '), 'done']),
    });
    if (tLength(t) > 18) break;
  }

  const remain = n % k;
  if (remain !== 0) {
    const tailStart = n - remain;
    t.push(16, `残り ${remain} 個 (< k) は反転しない。`, frame(tailStart, null, null, 'tail kept'), {
      vars: vars(['tailStart', tailStart], ['remain', remain, 'muted']),
    });
  }

  const output = a.join(' ');
  t.push(18, `完了。結果は「${output}」。`, frame(null, null, null, 'done'), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

function tLength(t: TraceBuilder): number {
  return (t as unknown as { steps: unknown[] }).steps.length;
}

export const reverseKGroup: Lesson = {
  id: 'reverse-nodes-in-k-group',
  plate: 129,
  title: 'K個ずつノードを反転する',
  pattern: 'K個ずつ反転',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: 'リストを先頭から k 個ずつ区切り、区間の長さが k のときだけその区間を反転してつなぎ直す。',
  tags: ['リスト', '反転', 'ポインタ'],
  problem:
    '連結リスト（ここでは配列で表現）のノードを先頭から k 個ずつグループに分け、各グループを反転したい。\n\n端に残った k 個未満の要素はそのままにする。反転後の列を返せ。',
  inputSpec:
    '「リスト | k」の形式で入力する。例: 1 2 3 4 5 | 2',
  outputSpec: '反転後の整数列を空白区切りで返す。例: 2 1 4 3 5',
  constraints: ['0 ≤ ノード数 ≤ 12', '1 ≤ k ≤ 12', '値は整数'],
  applicability: [
    '固定長 k ごとに局所反転を繰り返したい。',
    '末尾の余りは処理しないという条件がある。',
    '連結リストでポインタを付け替える問題の配列版として理解したい。',
  ],
  counterexamples: [
    'k=1 なら何も変わらない。',
    '末尾も含めて必ず反転したい仕様なら、余り処理の条件が変わる。',
    '全体を単純に逆順にするだけなら区間管理は不要。',
  ],
  insight:
    'ポイントは「長さ k の区間だけ反転する」こと。先頭から k 個数えられるかを確認し、確認できた区間だけ両端ポインタで反転する。区間ごとに同じ手順を繰り返せばよい。',
  pitfalls: [
    '残りが k 未満のときに反転してしまうと仕様違反になる。',
    '連結リスト実装では反転後の前後のつなぎ直しが必要（前グループの tail と次グループの head）。',
    '区間の開始位置を k ずつ進めるのを忘れない。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '各要素は高々定数回だけ触られる。配列表現では追加メモリは定数。' },
  bruteForce: {
    name: '新しい配列に組み立てる',
    time: 'O(n)',
    space: 'O(n)',
    description: 'k 個ずつ切り出して反転したものを別配列に詰める方法。分かりやすいが追加メモリを使う。',
  },
  defaultInput: '1 2 3 4 5 | 2',
  presets: [
    { label: '基本 (k=2)', input: '1 2 3 4 5 | 2' },
    { label: 'k=3', input: '1 2 3 4 5 | 3' },
    { label: '余りなし', input: '1 2 3 4 | 2' },
  ],
  code: {
    ts: `type Node = { val: number; next: Node | null };

function reverseKGroup(head: Node | null, k: number): Node | null {
  const dummy: Node = { val: 0, next: head };
  let groupPrev: Node = dummy;

  while (true) {
    let kth: Node | null = groupPrev;
    for (let i = 0; i < k && kth !== null; i++) kth = kth.next;
    if (kth === null) break; // k 個なければ終了

    const groupNext = kth.next;
    // 区間 [groupPrev.next .. kth] を反転
    let prev: Node | null = groupNext;
    let cur = groupPrev.next;
    while (cur !== groupNext) {
      const next = cur!.next;
      cur!.next = prev;
      prev = cur;
      cur = next;
    }
    const tail = groupPrev.next;
    groupPrev.next = kth;
    groupPrev = tail!;
  }
  return dummy.next;
}`,
    python: `def reverse_k_group(head, k):
    dummy = ListNode(0, head)
    group_prev = dummy

    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if kth is None:
                return dummy.next
        group_next = kth.next

        # 区間を反転
        prev = group_next
        cur = group_prev.next
        while cur != group_next:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt

        tail = group_prev.next
        group_prev.next = kth
        group_prev = tail
    return dummy.next`,
    go: `func reverseKGroup(head *ListNode, k int) *ListNode {
    dummy := &ListNode{Next: head}
    groupPrev := dummy

    for {
        kth := groupPrev
        for i := 0; i < k && kth != nil; i++ {
            kth = kth.Next
        }
        if kth == nil {
            break
        }
        groupNext := kth.Next

        // 区間を反転
        var prev *ListNode = groupNext
        cur := groupPrev.Next
        for cur != groupNext {
            next := cur.Next
            cur.Next = prev
            prev = cur
            cur = next
        }
        tail := groupPrev.Next
        groupPrev.Next = kth
        groupPrev = tail
    }
    return dummy.Next
}`,
  },
  run,
  cases: [
    { label: 'k=2', input: '1 2 3 4 5 | 2', expect: '2 1 4 3 5' },
    { label: 'k=3', input: '1 2 3 4 5 | 3', expect: '3 2 1 4 5' },
    { label: '余りなし', input: '1 2 3 4 | 2', expect: '2 1 4 3' },
  ],
  related: ['merge-k-sorted-lists', 'tree-dfs'],
};
