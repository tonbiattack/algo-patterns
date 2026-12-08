import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  if (values.length === 0 || values[0] === null || values[0] === undefined) {
    throw new InputError('根が null の木は扱えません。先頭は必ず値にしてください。');
  }
  const t = new TraceBuilder();
  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => values[i] as number;

  const good = new Set<number>();
  const bad = new Set<number>();
  const active = new Set<number>();

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      if (active.has(i)) tones[`n${i}`] = 'active';
      else if (good.has(i)) tones[`n${i}`] = 'done';
      else if (bad.has(i)) tones[`n${i}`] = 'warn';
      else tones[`n${i}`] = 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = active.has(current) ? 'active' : tones[`n${current}`] ?? 'active';
    const badges: Record<string, string> = {};
    for (const i of good) badges[`n${i}`] = 'good';
    for (const i of bad) badges[`n${i}`] = 'bad';
    return { tree: buildTree(values, { label: '二分木（good/bad）', tones, badges, width: 520, height: 300 }) };
  };

  t.push(3, `根 ${val(0)} から DFS。経路上の最大値 maxSoFar を持ち運び、node.val >= maxSoFar なら good。`, frame(0), {
    vars: vars(['root', val(0)], ['maxSoFar', val(0)]),
  });

  let count = 0;

  const dfs = (i: number, maxSoFar: number): void => {
    if (!has(i)) return;
    active.add(i);
    const v = val(i);
    const isGood = v >= maxSoFar;
    t.push(6, `ノード ${v}（maxSoFar=${maxSoFar}）を訪問。${v} >= ${maxSoFar} は ${isGood ? '真 → good' : '偽 → bad'}。`, frame(i), {
      vars: vars(['node', v, 'active'], ['maxSoFar', maxSoFar], ['good?', isGood ? 'yes' : 'no', isGood ? 'done' : 'warn']),
    });
    if (isGood) {
      count += 1;
      good.add(i);
      t.push(7, `${v} は good。カウントを ${count} に増やす。`, frame(i), {
        vars: vars(['node', v, 'done'], ['count', count, 'done']),
      });
    } else {
      bad.add(i);
      t.push(9, `${v} は good ではない（経路上に ${maxSoFar} がある）。カウントは ${count} のまま。`, frame(i), {
        vars: vars(['node', v, 'warn'], ['count', count]),
      });
    }
    const nextMax = Math.max(maxSoFar, v);
    active.delete(i);
    // mark final state for this node
    if (isGood) good.add(i); else bad.add(i);
    const left = i * 2 + 1;
    const right = i * 2 + 2;
    if (has(left) || has(right)) {
      t.push(12, `子へ進む。次の maxSoFar は max(${maxSoFar}, ${v}) = ${nextMax}。`, frame(i), {
        vars: vars(['node', v], ['nextMax', nextMax, 'active']),
      });
    }
    dfs(left, nextMax);
    dfs(right, nextMax);
  };

  dfs(0, val(0));

  t.push(15, `走査完了。good ノードは ${count} 個。`, frame(null), {
    vars: vars(['答え', count, 'done']),
  });
  return t.done(String(count));
}

export const countGoodNodesInBinaryTree: Lesson = {
  id: 'count-good-nodes-in-binary-tree',
  plate: 136,
  title: 'Count Good Nodes in Binary Tree',
  pattern: '経路上の最大値',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '根からの経路で今までの最大値を持ち運び、現在の値がそれ以上なら good と数える DFS。',
  tags: ['木', 'DFS', '再帰', '二分木'],
  problem:
    '二分木の根からあるノード X までの経路上に、X より大きい値を持つノードが存在しないとき、X を good node と呼ぶ。\n\n根ノードは常に good。二分木の good node の個数を返せ。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 3, 1, 4, 3, null, 1, 5',
  outputSpec: 'good node の個数を整数で返す。例: 4',
  constraints: ['ノード数は 1〜15', '値は整数', '根は null ではない'],
  applicability: [
    '根から各ノードへの経路上の条件（最大・最小など）で判定したい。',
    '親から子へ情報（経路最大値）を引き継ぐ前順 DFS が書ける。',
    '各ノードを 1 回見れば十分。',
  ],
  counterexamples: [
    '経路ではなく部分木全体の最大値が必要なら、集約方向が逆（子→親）になる。',
    '根からの経路でなく任意経路なら別問題。',
  ],
  insight:
    'ノード X が good かは「根→X の経路上の最大値 <= X」で決まる。だから DFS で降りるときに経路最大値 maxSoFar を渡し、X >= maxSoFar なら good としてカウントし、次へは max(maxSoFar, X) を渡す。根は自分自身が経路最大なので常に good。',
  pitfalls: [
    '「最大値より大きい」としてしまうと同値のノードを誤って bad にする（>= が正しい）。',
    'maxSoFar を子孫から戻すときに元へ戻し忘れる実装は混乱の元（引数で渡すと安全）。',
    '根をカウントし忘れる/二重に数える。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は高さ。各ノードを 1 回訪問。' },
  bruteForce: {
    name: '各ノードについて根からの経路を毎回なぞる',
    time: 'O(n * h)',
    space: 'O(h)',
    description: '各ノードごとに親を辿って最大値を調べてもよいが、DFS で maxSoFar を 1 回渡すだけで済む。',
  },
  defaultInput: '3, 1, 4, 3, null, 1, 5',
  presets: [
    { label: '基本', input: '3, 1, 4, 3, null, 1, 5' },
    { label: '全て good', input: '1, 2, 3, 4, 5' },
    { label: '根だけ good', input: '5, 1, 1, 1, 1' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function goodNodes(root: TreeNode): number {
  let count = 0;

  function dfs(node: TreeNode | null, maxSoFar: number): void {
    if (node === null) return;
    // 経路上の最大値以下でなければ good
    const isGood = node.val >= maxSoFar;
    if (isGood) count += 1;
    // 子へ渡す最大値を更新する
    const nextMax = Math.max(maxSoFar, node.val);
    dfs(node.left, nextMax);
    dfs(node.right, nextMax);
  }

  // 根は常に good
  dfs(root, root.val);
  return count;
}`,
    python: `def good_nodes(root):
    count = 0

    def dfs(node, max_so_far):
        nonlocal count
        if node is None:
            return
        # 経路上の最大値以下でなければ good
        is_good = node.val >= max_so_far
        if is_good:
            count += 1
        # 子へ渡す最大値を更新する
        next_max = max(max_so_far, node.val)
        dfs(node.left, next_max)
        dfs(node.right, next_max)

    # 根は常に good
    dfs(root, root.val)
    return count`,
    go: `func goodNodes(root *TreeNode) int {
    count := 0
    var dfs func(node *TreeNode, maxSoFar int)
    dfs = func(node *TreeNode, maxSoFar int) {
        if node == nil {
            return
        }
        // 経路上の最大値以下でなければ good
        isGood := node.Val >= maxSoFar
        if isGood {
            count++
        }
        // 子へ渡す最大値を更新する
        nextMax := maxSoFar
        if node.Val > nextMax {
            nextMax = node.Val
        }
        dfs(node.Left, nextMax)
        dfs(node.Right, nextMax)
    }
    // 根は常に good
    dfs(root, root.Val)
    return count
}`,
  },
  run,
  cases: [
    { label: '基本', input: '3, 1, 4, 3, null, 1, 5', expect: '4' },
    { label: '全て good', input: '1, 2, 3, 4, 5', expect: '5' },
    { label: '根だけ good', input: '5, 1, 1, 1, 1', expect: '1' },
  ],
  related: ['maximum-depth-of-binary-tree', 'tree-dfs'],
};
