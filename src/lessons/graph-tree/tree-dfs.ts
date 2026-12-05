import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  const t = new TraceBuilder();
  const order: (number | string)[] = [];
  const stack: string[] = [];

  const has = (index: number) => index < values.length && values[index] !== null;
  const val = (index: number) => values[index] as number | string;

  // track visited indices
  const visitedIndices = new Set<number>();

  const buildFrame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted' | 'compare'> = {};
    for (let i = 0; i < values.length; i++) {
      if (values[i] !== null) {
        tones[`n${i}`] = visitedIndices.has(i) ? 'done' : 'muted';
      }
    }
    if (current !== null && has(current)) {
      tones[`n${current}`] = 'active';
    }
    return {
      tree: buildTree(values, { label: '二分木', tones, width: 520, height: 280 }),
      lists: [
        {
          kind: 'list' as const,
          style: 'stack' as const,
          label: '再帰スタック（現在の経路）',
          items: stack.slice(),
        },
      ],
    };
  };

  t.push(
    3,
    '根から行きがけ（preorder）で DFS を始める。順序は「自分 → 左 → 右」。',
    buildFrame(0),
    { vars: vars(['根', has(0) ? String(val(0)) : 'null']) },
  );

  const dfs = (index: number, depth: number): void => {
    if (!has(index)) {
      t.push(
        4,
        `index ${index} は null。ここでは何もせず戻る。`,
        buildFrame(null),
        { vars: vars(['index', index], ['深さ', depth]) },
      );
      return;
    }
    const v = val(index);
    stack.push(String(v));
    visitedIndices.add(index);
    order.push(v);
    t.push(
      5,
      `ノード ${v} を訪問（preorder で記録）。スタックに積む。`,
      buildFrame(index),
      { vars: vars(['node', String(v), 'active'], ['深さ', depth], ['出力', order.join(' ')]) },
    );

    const left = index * 2 + 1;
    const right = index * 2 + 2;

    t.push(
      6,
      `ノード ${v} の左の子へ進む。`,
      buildFrame(index),
      { vars: vars(['node', String(v)], ['次', '左'], ['深さ', depth]) },
    );
    dfs(left, depth + 1);

    t.push(
      7,
      `ノード ${v} の右の子へ進む。`,
      buildFrame(index),
      { vars: vars(['node', String(v)], ['次', '右'], ['深さ', depth]) },
    );
    dfs(right, depth + 1);

    stack.pop();
    t.push(
      8,
      `ノード ${v} の子を見終わったので、スタックから戻る。`,
      buildFrame(index),
      { vars: vars(['node', String(v), 'done'], ['深さ', depth], ['スタック', stack.length === 0 ? '(空)' : stack.join(', ')]) },
    );
  };

  dfs(0, 0);

  const output = order.map(String).join(' ');
  t.push(
    10,
    `DFS が終わった。行きがけ順は「${output}」。`,
    buildFrame(null),
    { vars: vars(['答え', output, 'done']) },
  );
  return t.done(output);
}

export const treeDfs: Lesson = {
  id: 'tree-dfs',
  plate: 22,
  title: '木を深さ優先でたどる',
  pattern: '木の再帰 DFS — 行きがけ順',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '再帰で「自分 → 左 → 右」と訪問し、呼び出しスタックがそのまま現在の経路を表す。',
  tags: ['木', 'DFS', '再帰', '行きがけ順', '二分木'],
  problem:
    '組織図のような木構造を、上から順に読み上げたい。各ノードでは「自分を先に記録し、次に左の子、最後に右の子」を見る。\n\n二分木がレベル順配列で与えられる。行きがけ順（preorder）で訪問した値を空白区切りで返せ。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 3, 9, 20, null, null, 15, 7',
  outputSpec: '行きがけ順の値を空白区切りで返す。例: 3 9 20 15 7',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '先頭（根）が null の木は扱わない'],
  applicability: [
    '木を根から深くたどり、親から子へ処理を伝えたい。',
    '行きがけ・通りがけ・帰りがけの順序の違いを理解したい。',
    '再帰の呼び出し関係がそのまま経路になる問題。',
  ],
  counterexamples: [
    '階層ごと（上の段から順）に処理したい → DFS ではなく BFS（レベル順）が自然。',
    '最短手数や最小深さを求めたい → BFS の方が早く見つかることが多い。',
    '木が非常に深い（数万段） → 再帰がスタック上限に当たるので明示スタックにする。',
  ],
  insight:
    'DFS は「今のノードを処理してから子へ潜る」ので、再帰呼び出しの積み重なりが根から現在地までの経路そのものになる。行きがけ順はノードに最初に到達した瞬間に記録するため、親が必ず子より先に並ぶ。',
  pitfalls: [
    'null（子がいない）に到達したらすぐ戻る。null を値として記録しない。',
    '左と右の順序を入れ替えると別の走査順になる。問題の定義どおりに固定する。',
    '再帰の戻りを意識しないと「どこまで戻ったか」が分からなくなる。スタックの増減で追う。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は木の高さ。再帰スタックが高さ分だけ積まれる。' },
  bruteForce: {
    name: '毎回根から目的ノードまで探し直す',
    time: 'O(n^2) になりうる',
    space: 'O(h)',
    description: '訪問順を決めるために毎回探索し直すのは無駄で、DFS は各ノードを 1 回ずつ通るだけで順序が確定する。',
  },
  defaultInput: '3, 9, 20, null, null, 15, 7',
  presets: [
    { label: '基本', input: '3, 9, 20, null, null, 15, 7' },
    { label: '左に偏る', input: '1, 2, null, 3, null' },
    { label: '1 ノード', input: '42' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function preorder(root: TreeNode | null): number[] {
  const out: number[] = [];
  const dfs = (node: TreeNode | null): void => {
    if (node === null) return;
    out.push(node.val);      // 自分
    dfs(node.left);          // 左
    dfs(node.right);         // 右
  };
  dfs(root);
  return out;
}`,
    python: `def preorder(root):
    out = []

    def dfs(node):
        if node is None:
            return
        out.append(node.val)   # 自分
        dfs(node.left)         # 左
        dfs(node.right)        # 右

    dfs(root)
    return out`,
    go: `func preorder(root *TreeNode) []int {
	out := []int{}
	var dfs func(*TreeNode)
	dfs = func(node *TreeNode) {
		if node == nil {
			return
		}
		out = append(out, node.Val) // 自分
		dfs(node.Left)              // 左
		dfs(node.Right)             // 右
	}
	dfs(root)
	return out
}`,
  },
  run,
  cases: [
    { label: '基本', input: '3, 9, 20, null, null, 15, 7', expect: '3 9 20 15 7' },
    { label: '左に偏る', input: '1, 2, null, 3, null', expect: '1 2 3' },
    { label: '1 ノード', input: '42', expect: '42' },
    { label: '完全二分木', input: '1, 2, 3, 4, 5, 6, 7', expect: '1 2 4 5 3 6 7' },
  ],
  related: ['tree-level-order', 'connected-components'],
};
