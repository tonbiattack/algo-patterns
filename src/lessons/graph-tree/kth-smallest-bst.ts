import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder, parseInteger } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { values: (number | null)[]; k: number } {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「木 | k」の形式です（例: 3,1,4,null,2 | 1）。');
  }
  const values = parseLevelOrder(parts[0]);
  const k = parseInteger(parts[1], { name: 'k', min: 1 });
  return { values, k };
}

function run(raw: string): Trace {
  const { values, k } = parse(raw);
  const t = new TraceBuilder();
  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => String(values[i]);

  const seen = new Map<number, number>(); // index -> visit order
  const active = new Set<number>();
  let count = 0;
  let answer: number | null = null;

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted' | 'warn'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      if (answer !== null && seen.has(i) && seen.get(i) === count && values[i] === answer) tones[`n${i}`] = 'done';
      else if (active.has(i)) tones[`n${i}`] = 'active';
      else if (seen.has(i)) tones[`n${i}`] = 'done';
      else tones[`n${i}`] = 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = active.has(current) ? 'active' : tones[`n${current}`];
    const badges: Record<string, string> = {};
    for (const [i, ord] of seen.entries()) badges[`n${i}`] = `#${ord}`;
    return { tree: buildTree(values, { label: 'BST（badge=訪問順）', tones, badges, width: 520, height: 300 }) };
  };

  t.push(3, `BST の中間順（左→自分→右）は昇順になる。${k} 番目を数える。`, frame(0), {
    vars: vars(['k', k], ['count', 0]),
  });

  const inorder = (i: number): boolean => {
    if (!has(i) || answer !== null) return answer !== null;
    active.add(i);
    t.push(4, `ノード ${val(i)} に入る。まず左部分木へ。`, frame(i), {
      vars: vars(['node', val(i), 'active'], ['count', count]),
    });

    if (inorder(i * 2 + 1)) return true;

    count++;
    seen.set(i, count);
    t.push(8, `ノード ${val(i)} を訪問。count=${count}。${count === k ? 'k 番目に到達。' : 'まだ k に届かない。'}`, frame(i), {
      vars: vars(['node', val(i), count === k ? 'done' : 'compare'], ['count', count], ['k', k, count === k ? 'done' : 'muted']),
    });
    if (count === k) {
      answer = values[i] as number;
      active.delete(i);
      return true;
    }

    t.push(12, `ノード ${val(i)} の右部分木へ進む。`, frame(i), {
      vars: vars(['node', val(i)], ['count', count]),
    });
    const found = inorder(i * 2 + 2);
    active.delete(i);
    if (!found) {
      t.push(14, `ノード ${val(i)} の部分木を探索し終えた。`, frame(null), {
        vars: vars(['node', val(i), 'muted'], ['count', count]),
      });
    }
    return found;
  };

  inorder(0);

  if (answer === null) {
    throw new InputError(`k=${k} はノード数を超えています。`);
  }

  t.push(16, `${k} 番目に小さい値は ${answer}。`, frame(null), {
    vars: vars(['k', k], ['答え', answer, 'done']),
  });
  return t.done(String(answer));
}

const CODE_TS = `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function kthSmallest(root: TreeNode, k: number): number {
  let count = 0;
  let answer = -1;

  const inorder = (node: TreeNode | null): boolean => {
    if (node === null) return false; // 空ノード
    if (inorder(node.left)) return true; // 左へ
    count++; // 自分を訪問
    if (count === k) {
      answer = node.val; // k 番目
      return true;
    }
    return inorder(node.right); // 右へ
  };

  inorder(root);
  return answer;
}`;

const CODE_PY = `def kth_smallest(root, k):
    count = 0
    answer = -1

    def inorder(node):
        nonlocal count, answer
        if node is None:
            return False  # 空ノード
        if inorder(node.left):
            return True  # 左へ
        count += 1  # 自分を訪問
        if count == k:
            answer = node.val  # k 番目
            return True
        return inorder(node.right)  # 右へ

    inorder(root)
    return answer`;

const CODE_GO = `func kthSmallest(root *TreeNode, k int) int {
	count := 0
	answer := -1

	var inorder func(*TreeNode) bool
	inorder = func(node *TreeNode) bool {
		if node == nil {
			return false // 空ノード
		}
		if inorder(node.Left) {
			return true // 左へ
		}
		count++ // 自分を訪問
		if count == k {
			answer = node.Val // k 番目
			return true
		}
		return inorder(node.Right) // 右へ
	}

	inorder(root)
	return answer
}`;

export const kthSmallestBst: Lesson = {
  id: 'kth-smallest-element-in-a-bst',
  plate: 138,
  title: 'Kth Smallest Element in a BST',
  pattern: '中間順で数える',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'BST の中間順走査は値を昇順に訪問する。訪問回数を数え、k 番目に到達したらその値を返す。',
  tags: ['BST', '中間順', 'DFS', '二分木'],
  problem:
    '二分探索木（BST）の根と整数 k が与えられる。木の中で k 番目に小さい値を返せ（1-indexed）。\n\nBST では左部分木の値 < 自分 < 右部分木の値が成り立つ。',
  inputSpec:
    '「木 | k」の形式で入力する。木はレベル順配列（空きは null）。例: 3,1,4,null,2 | 1',
  outputSpec: 'k 番目に小さい値を整数で返す。',
  constraints: ['1 ≤ ノード数 ≤ 15', '1 ≤ k ≤ ノード数', 'BST の性質を満たす', '値は重複しない整数'],
  applicability: [
    'BST から小さい順に k 番目の要素を取りたい。',
    '中間順走査が昇順になる性質を利用できる。',
    'k に到達したら探索を打ち切りたい。',
  ],
  counterexamples: [
    'BST でない一般の二分木では中間順は昇順にならない（ソートが必要）。',
    'k 番目に大きい要素なら右→自分→左の順に数える。',
    '挿入削除が頻繁なら順位統計木（order-statistics tree）を検討する。',
  ],
  insight:
    'BST の中間順は「左部分木（小さい）→自分→右部分木（大きい）」の順なので、訪問順がそのまま昇順ソートになる。全要素を配列に出さなくても、訪問カウントが k になった瞬間に答えが確定し、残りの探索を打ち切れる。',
  pitfalls: [
    'BST ではない木に中間順を使っても昇順にならない。',
    'k は 1-indexed（最初の訪問が 1 番目）。',
    '左部分木で答えが見つかったら右へ行かずに即 return する（早期終了）。',
  ],
  complexity: { time: 'O(h + k)', space: 'O(h)', note: 'h は木の高さ。k 個目まで降りて訪問する。平衡 BST なら O(log n + k)。' },
  bruteForce: {
    name: '全ノードを配列にしてソート',
    time: 'O(n log n)',
    space: 'O(n)',
    description: '全値を集めてソートすれば k 番目は取れるが、BST の順序性を使っていない。中間順なら k 個で止まれる。',
  },
  defaultInput: '3,1,4,null,2 | 1',
  presets: [
    { label: '基本', input: '3,1,4,null,2 | 1' },
    { label: '右寄り', input: '5,3,6,2,4,null,null,1 | 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '3,1,4,null,2 | 1', expect: '1' },
    { label: '3番目', input: '5,3,6,2,4,null,null,1 | 3', expect: '3' },
    { label: '根が答え', input: '2,1,3 | 2', expect: '2' },
  ],
  related: ['balanced-binary-tree', 'maximum-depth-of-binary-tree'],
};
