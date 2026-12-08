import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  if (values.length === 0 || values[0] === null) {
    throw new InputError('根が null の木は扱えません。');
  }
  const t = new TraceBuilder();
  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => values[i] as number;

  let best = -Infinity;
  const gainMap = new Map<number, number>();
  const active = new Set<number>();

  const frame = (current: number | null, noteBest: number) => {
    const tones: Record<string, 'active' | 'done' | 'muted' | 'warn'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      if (active.has(i)) tones[`n${i}`] = 'active';
      else if (gainMap.has(i)) tones[`n${i}`] = 'done';
      else tones[`n${i}`] = 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = active.has(current) ? 'active' : tones[`n${current}`];
    const badges: Record<string, string> = {};
    for (const [i, g] of gainMap.entries()) badges[`n${i}`] = `g=${g}`;
    return { tree: buildTree(values, { label: `二分木（best=${noteBest}）`, tones, badges, width: 520, height: 300 }) };
  };

  t.push(3, '各ノードで「このノードを通るパスの最大」と「親に返せる片側利得」を計算する。', frame(0, best), {
    vars: vars(['best', '-∞']),
  });

  const dfs = (i: number): number => {
    if (!has(i)) return 0;
    active.add(i);
    t.push(6, `ノード ${val(i)} に入る。左右の利得を求める。`, frame(i, best), {
      vars: vars(['node', val(i), 'active'], ['best', best === -Infinity ? '-∞' : best]),
    });

    const leftGain = Math.max(0, dfs(i * 2 + 1));
    const rightGain = Math.max(0, dfs(i * 2 + 2));

    const through = val(i) + leftGain + rightGain;
    if (through > best) best = through;
    t.push(11, `ノード ${val(i)} を頂点に通るパス: ${val(i)} + ${leftGain} + ${rightGain} = ${through}。best=${best}。`, frame(i, best), {
      vars: vars(['node', val(i), 'compare'], ['leftGain', leftGain], ['rightGain', rightGain], ['through', through], ['best', best, 'done']),
    });

    const up = val(i) + Math.max(leftGain, rightGain);
    gainMap.set(i, up);
    active.delete(i);
    t.push(12, `親に返す片側利得は ${val(i)} + max(${leftGain}, ${rightGain}) = ${up}（片側しか上に持ち上げられない）。`, frame(i, best), {
      vars: vars(['node', val(i), 'done'], ['returnGain', up, 'done'], ['best', best]),
    });
    return up;
  };

  dfs(0);

  t.push(16, `全ノードを調べた。最大パス和は ${best}。`, frame(null, best), {
    vars: vars(['答え', best, 'done']),
  });
  return t.done(String(best));
}

const CODE_TS = `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function maxPathSum(root: TreeNode): number {
  let best = -Infinity;

  const dfs = (node: TreeNode | null): number => {
    if (node === null) return 0; // 空の利得は 0
    const leftGain = Math.max(0, dfs(node.left)); // 負なら捨てる
    const rightGain = Math.max(0, dfs(node.right));

    const through = node.val + leftGain + rightGain; // ノードを頂点にするパス
    if (through > best) best = through;

    // 親に返せるのは片側だけ
    return node.val + Math.max(leftGain, rightGain);
  };

  dfs(root);
  return best;
}`;

const CODE_PY = `def max_path_sum(root):
    best = float('-inf')

    def dfs(node):
        nonlocal best
        if node is None:
            return 0  # 空の利得は 0
        left_gain = max(0, dfs(node.left))  # 負なら捨てる
        right_gain = max(0, dfs(node.right))

        through = node.val + left_gain + right_gain  # ノードを頂点にするパス
        if through > best:
            best = through

        # 親に返せるのは片側だけ
        return node.val + max(left_gain, right_gain)

    dfs(root)
    return best`;

const CODE_GO = `func maxPathSum(root *TreeNode) int {
	best := math.MinInt

	var dfs func(*TreeNode) int
	dfs = func(node *TreeNode) int {
		if node == nil {
			return 0 // 空の利得は 0
		}
		leftGain := dfs(node.Left)
		if leftGain < 0 { leftGain = 0 } // 負なら捨てる
		rightGain := dfs(node.Right)
		if rightGain < 0 { rightGain = 0 }

		through := node.Val + leftGain + rightGain // ノードを頂点にするパス
		if through > best { best = through }

		// 親に返せるのは片側だけ
		if leftGain > rightGain {
			return node.Val + leftGain
		}
		return node.Val + rightGain
	}

	dfs(root)
	return best
}`;

export const binaryTreeMaxPathSum: Lesson = {
  id: 'binary-tree-maximum-path-sum',
  plate: 140,
  title: 'Binary Tree Maximum Path Sum',
  pattern: '片側の最大利得',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '各ノードを頂点とするパス和で答えを更新し、親へは左右どちらか片側の利得だけを返す。負の利得は捨てる。',
  tags: ['二分木', 'DFS', '再帰', 'パス'],
  problem:
    '二分木のパスとは、隣接する親子をつなぐノード列で、同じノードを2回通らないものとする（必ずしも根を通らない）。\n\nパス上の値の合計の最大値（最大パス和）を求めよ。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: -10,9,20,null,null,15,7',
  outputSpec: '最大パス和を整数で返す。',
  constraints: ['1 ≤ ノード数 ≤ 15', '値は -1000〜1000 の整数'],
  applicability: [
    '木上のパスで和の最大を求めたい（根を通らなくてよい）。',
    'あるノードを「曲がり角（頂点）」にしたパスを全候補にできる。',
    '親に返す値と、答えを更新する値が別になる DFS。',
  ],
  counterexamples: [
    'パスが根から葉への一本道に限定されるなら、より単純な DFS でよい。',
    'ノードを何度でも通れるなら別問題（この問題は1回まで）。',
    '辺に重みがある一般グラフの最長路は別の困難さがある。',
  ],
  insight:
    '各ノードをパスの最高点（頂点）とみなすと、通るパスは「左から上がる利得 + 自分 + 右から上がる利得」。ただし親に返せるのは分岐できないので片側だけ。負の利得は「通らない」が得なので 0 で切り捨てる。全ノードを頂点候補にすれば見落としがない。',
  pitfalls: [
    '親に左右両方を返すとパスが分岐してしまう（パスの定義違反）。',
    '負の値しかない木では「何も選ばない」0 は不正。ノード単体が答えになりうる。',
    'best の初期値は -∞（全負のケースに対応）。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: '各ノードを1回訪問。再帰スタックは高さ h。' },
  bruteForce: {
    name: '全ノード対のパスを列挙',
    time: 'O(n^2) 以上',
    space: 'O(n)',
    description: '任意の2ノード間パスを都度計算すると重複が多い。DFS で利得を1回の走査に集約できる。',
  },
  defaultInput: '-10,9,20,null,null,15,7',
  presets: [
    { label: '基本', input: '-10,9,20,null,null,15,7' },
    { label: '全負', input: '-3,-2,-1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '-10,9,20,null,null,15,7', expect: '42' },
    { label: '単一', input: '5', expect: '5' },
    { label: '全負', input: '-3,-2,-1', expect: '-1' },
  ],
  related: ['maximum-depth-of-binary-tree', 'balanced-binary-tree'],
};
