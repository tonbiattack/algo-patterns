import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  if (values[0] === null || values[0] === undefined) {
    throw new InputError('根が null の木は扱えません。先頭は必ず値にしてください。');
  }
  const t = new TraceBuilder();
  const a = values.slice();
  const has = (i: number) => i < a.length && a[i] !== null;
  const val = (i: number) => a[i] as number | string;

  const visited = new Set<number>();
  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted'> = {};
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== null) tones[`n${i}`] = visited.has(i) ? 'done' : 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = 'active';
    return { tree: buildTree(a, { label: '二分木', tones, width: 520, height: 280 }) };
  };

  const levelOrder = (): string => {
    // trim trailing nulls
    let end = a.length;
    while (end > 0 && a[end - 1] === null) end--;
    const out: string[] = [];
    for (let i = 0; i < end; i++) out.push(a[i] === null ? 'null' : String(a[i]));
    return out.join(' ');
  };

  t.push(3, `根 ${String(val(0))} から再帰的に左右を入れ替える。`, frame(0), {
    vars: vars(['root', String(val(0))]),
  });

  const invert = (i: number): void => {
    if (!has(i)) {
      return;
    }
    visited.add(i);
    const left = i * 2 + 1;
    const right = i * 2 + 2;
    const lVal = has(left) ? String(val(left)) : 'null';
    const rVal = has(right) ? String(val(right)) : 'null';
    t.push(6, `ノード ${String(val(i))}: 左(${lVal}) と 右(${rVal}) を交換する。`, frame(i), {
      vars: vars(['node', String(val(i)), 'active'], ['left', lVal], ['right', rVal]),
    });

    // swap children in the level-order array representation by swapping subtrees
    swapSubtree(a, left, right);
    t.push(7, `交換後の木を確認する。`, frame(i), {
      vars: vars(['node', String(val(i)), 'done'], ['tree', levelOrder()]),
    });

    // after swap, the original left subtree is now at right position and vice versa
    if (has(left)) invert(left);
    if (has(right)) invert(right);
  };

  invert(0);

  const output = levelOrder();
  t.push(12, `全ノードの交換が完了。結果は「${output}」。`, frame(null), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

function swapSubtree(a: (number | string | null)[], i: number, j: number): void {
  // swap nodes at i,j and their entire subtrees recursively by index mapping
  const max = Math.max(i, j);
  if (max >= a.length && i >= a.length && j >= a.length) return;
  ensure(a, i);
  ensure(a, j);
  const tmp = a[i];
  a[i] = a[j];
  a[j] = tmp;
  // children
  const li = 2 * i + 1;
  const ri = 2 * i + 2;
  const lj = 2 * j + 1;
  const rj = 2 * j + 2;
  // only recurse if either side may exist
  const limit = a.length;
  if (li < limit || ri < limit || lj < limit || rj < limit || hasIndex(a, li) || hasIndex(a, ri) || hasIndex(a, lj) || hasIndex(a, rj)) {
    swapSubtree(a, li, lj);
    swapSubtree(a, ri, rj);
  }
}

function ensure(a: (number | string | null)[], i: number): void {
  while (a.length <= i) a.push(null);
}
function hasIndex(a: (number | string | null)[], i: number): boolean {
  return i < a.length && a[i] !== null;
}

export const invertBinaryTree: Lesson = {
  id: 'invert-binary-tree',
  plate: 130,
  title: '二分木を反転する',
  pattern: '左右の入れ替え',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '各ノードで左右の子を再帰的に入れ替えると、木全体が鏡像になる。',
  tags: ['木', 'DFS', '再帰', '二分木'],
  problem:
    '二分木の左右を鏡のように反転したい。すべてのノードについて左の子と右の子を入れ替えた木を返せ。\n\n入力はレベル順配列で与えられる。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 4, 2, 7, 1, 3, 6, 9',
  outputSpec: '反転後の木をレベル順で空白区切りで返す。末尾の余分な null は省略する。',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '根は null ではない'],
  applicability: [
    '木の鏡像を作りたい。',
    '各ノードで同じ局所操作（左右交換）を適用すれば全体が解ける。',
    '再帰・DFS の基本練習として。',
  ],
  counterexamples: [
    '一般グラフでは「左右」の概念が定義されない。',
    'BST の大小関係を保ったまま別の変換をしたい場合は不変条件が壊れる（反転すると BST 性は崩れる）。',
  ],
  insight:
    '木の反転は局所的な操作の繰り返し。あるノードの左右を入れ替え、その左右部分木も同様に反転すれば、再帰的に全体が鏡像になる。各ノードを 1 回触るだけで済む。',
  pitfalls: [
    '左右の子だけを交換して部分木の中身を再帰的に処理し忘れると、1 段しか反転されない（ただし「先に交換してから子へ進む」なら自然に全体が反転する）。',
    'null ノードで止まる基底条件を忘れない。',
    '配列表現で子インデックス (2*i+1, 2*i+2) を扱うとき、範囲外アクセスに注意。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は木の高さ。再帰スタックが高さ分積まれる。' },
  bruteForce: {
    name: '新しい木を構築する',
    time: 'O(n)',
    space: 'O(n)',
    description: '元の木を走査しながら左右を入れ替えた新しい木を別に作る方法。分かりやすいが追加メモリを使う。',
  },
  defaultInput: '4, 2, 7, 1, 3, 6, 9',
  presets: [
    { label: '基本', input: '4, 2, 7, 1, 3, 6, 9' },
    { label: '小さい木', input: '2, 1, 3' },
    { label: '偏り', input: '1, 2, null, 3' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function invertTree(root: TreeNode | null): TreeNode | null {
  if (root === null) return null;
  // 左右を交換する
  const tmp = root.left;
  root.left = root.right;
  root.right = tmp;
  // 部分木も反転する
  invertTree(root.left);
  invertTree(root.right);
  return root;
}`,
    python: `def invert_tree(root):
    if root is None:
        return None
    # 左右を交換する
    root.left, root.right = root.right, root.left
    # 部分木も反転する
    invert_tree(root.left)
    invert_tree(root.right)
    return root`,
    go: `func invertTree(root *TreeNode) *TreeNode {
    if root == nil {
        return nil
    }
    // 左右を交換する
    root.Left, root.Right = root.Right, root.Left
    // 部分木も反転する
    invertTree(root.Left)
    invertTree(root.Right)
    return root
}`,
  },
  run,
  cases: [
    { label: '基本', input: '4, 2, 7, 1, 3, 6, 9', expect: '4 7 2 9 6 3 1' },
    { label: '小さい木', input: '2, 1, 3', expect: '2 3 1' },
    { label: '偏り', input: '1, null, 2', expect: '1 2' },
  ],
  related: ['tree-dfs', 'tree-level-order'],
};
