import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  if (values[0] === null || values[0] === undefined) {
    // allow empty? spec says root not null but handle gracefully
    throw new InputError('根が null の木は扱えません。先頭は必ず値にしてください。');
  }
  const t = new TraceBuilder();
  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => values[i] as number | string;

  const depthOf = new Map<number, number>(); // index -> depth result
  const active = new Set<number>();

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      if (active.has(i)) tones[`n${i}`] = 'active';
      else if (depthOf.has(i)) tones[`n${i}`] = 'done';
      else tones[`n${i}`] = 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = 'active';
    const badges: Record<string, string> = {};
    for (const [i, d] of depthOf.entries()) badges[`n${i}`] = `d=${d}`;
    return { tree: buildTree(values, { label: '二分木（badge=深さ）', tones, badges, width: 520, height: 300 }) };
  };

  t.push(3, '根から再帰的に深さを求める。空ノードの深さは 0。', frame(0), {
    vars: vars(['root', String(val(0))]),
  });

  const depth = (i: number): number => {
    if (!has(i)) {
      return 0;
    }
    active.add(i);
    t.push(4, `ノード ${String(val(i))} に入る。左右の深さを求める。`, frame(i), {
      vars: vars(['node', String(val(i)), 'active']),
    });
    const left = depth(i * 2 + 1);
    const right = depth(i * 2 + 2);
    const d = 1 + Math.max(left, right);
    depthOf.set(i, d);
    active.delete(i);
    t.push(7, `ノード ${String(val(i))}: 1 + max(${left}, ${right}) = ${d}。`, frame(i), {
      vars: vars(['node', String(val(i)), 'done'], ['leftDepth', left], ['rightDepth', right], ['depth', d, 'done']),
    });
    return d;
  };

  const ans = depth(0);
  t.push(7, `根の深さが答え。最大深さは ${ans}。`, frame(null), {
    vars: vars(['答え', ans, 'done']),
  });
  return t.done(String(ans));
}

export const maxDepthBinaryTree: Lesson = {
  id: 'maximum-depth-of-binary-tree',
  plate: 131,
  title: '二分木の最大深さを求める',
  pattern: '再帰の深さ',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '各ノードの深さは 1 + max(左部分木の深さ, 右部分木の深さ)。空ノードを 0 として再帰で計算する。',
  tags: ['木', 'DFS', '再帰', '二分木'],
  problem:
    '二分木の根から最も遠い葉までのノード数（最大深さ）を求めたい。\n\n二分木がレベル順配列で与えられる。最大深さを返せ。葉とは子を持たないノードを指す。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 3, 9, 20, null, null, 15, 7',
  outputSpec: '最大深さを整数で返す。例: 3',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '根は null ではない'],
  applicability: [
    '木の高さ・深さを求めたい。',
    '部分木の結果（左/右の深さ）から親の結果が決まる。',
    '再帰の戻り値で情報を集約する典型。',
  ],
  counterexamples: [
    '最短経路（根から最も近い葉）を求めたい場合は BFS の方が早く見つかることがある。',
    '深さではなくノード数など別の指標なら定義を合わせる。',
  ],
  insight:
    '根の最大深さは、左部分木と右部分木の深さの大きい方に 1 を足したもの。空ノードを深さ 0 と定義すると、葉も 1 + max(0,0)=1 になり自然に計算できる。',
  pitfalls: [
    '空ノードの深さを 0 にする基底条件を忘れると無限再帰になる。',
    '葉の深さを 0 と数えるか 1 と数えるかで定義がずれる（この問題は根を 1 と数える）。',
    '深い木では再帰のスタック上限に注意（この教材の制約では問題ない）。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は木の高さ。各ノードを 1 回訪問する。' },
  bruteForce: {
    name: '全根→葉パスを列挙して最大長を取る',
    time: 'O(n^2) になりうる',
    space: 'O(n)',
    description: '各葉までの経路を個別に数え上げてもよいが、DFS で各ノードを 1 回見るだけで済む。',
  },
  defaultInput: '3, 9, 20, null, null, 15, 7',
  presets: [
    { label: '基本', input: '3, 9, 20, null, null, 15, 7' },
    { label: '偏り', input: '1, 2, null, 3' },
    { label: '1ノード', input: '42' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function maxDepth(root: TreeNode | null): number {
  if (root === null) return 0; // 空の深さは 0
  const leftDepth = maxDepth(root.left);
  const rightDepth = maxDepth(root.right);
  return 1 + Math.max(leftDepth, rightDepth);
}`,
    python: `def max_depth(root):
    if root is None:
        return 0  # 空の深さは 0
    left_depth = max_depth(root.left)
    right_depth = max_depth(root.right)
    return 1 + max(left_depth, right_depth)`,
    go: `func maxDepth(root *TreeNode) int {
    if root == nil {
        return 0 // 空の深さは 0
    }
    leftDepth := maxDepth(root.Left)
    rightDepth := maxDepth(root.Right)
    if leftDepth > rightDepth {
        return 1 + leftDepth
    }
    return 1 + rightDepth
}`,
  },
  run,
  cases: [
    { label: '基本', input: '3, 9, 20, null, null, 15, 7', expect: '3' },
    { label: '偏り', input: '1, 2, null, 3', expect: '3' },
    { label: '1ノード', input: '42', expect: '1' },
  ],
  related: ['tree-dfs', 'invert-binary-tree'],
};
