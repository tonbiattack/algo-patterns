import type { Lesson } from '../../engine/lesson';
import { arr, buildTree, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  if (values.length === 0 || values[0] === null) {
    throw new InputError('根が null の木は扱えません。先頭は必ず値にしてください。');
  }
  const t = new TraceBuilder();
  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => String(values[i]);

  // BFS by levels using indices
  const levels: number[][] = [];
  let queue: number[] = [0];
  const depthOf = new Map<number, number>();
  depthOf.set(0, 0);
  while (queue.length > 0) {
    const next: number[] = [];
    const level: number[] = [];
    for (const i of queue) {
      if (!has(i)) continue;
      level.push(i);
      const li = i * 2 + 1;
      const ri = i * 2 + 2;
      if (has(li)) { next.push(li); depthOf.set(li, (depthOf.get(i) ?? 0) + 1); }
      if (has(ri)) { next.push(ri); depthOf.set(ri, (depthOf.get(i) ?? 0) + 1); }
    }
    if (level.length > 0) levels.push(level);
    queue = next;
  }

  const result: string[] = [];
  const seen = new Set<number>();
  const rightPicked = new Set<number>();

  const frame = (current: number | null, levelIdx: number) => {
    const tones: Record<string, 'active' | 'done' | 'muted' | 'compare'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      tones[`n${i}`] = rightPicked.has(i) ? 'done' : seen.has(i) ? 'muted' : 'muted';
    }
    // highlight current level
    if (levelIdx >= 0 && levelIdx < levels.length) {
      for (const i of levels[levelIdx]) {
        if (!rightPicked.has(i)) tones[`n${i}`] = 'compare';
      }
    }
    if (current !== null && has(current)) tones[`n${current}`] = 'active';
    const badges: Record<string, string> = {};
    for (let i = 0; i < values.length; i++) {
      if (has(i)) badges[`n${i}`] = `L${depthOf.get(i) ?? 0}`;
    }
    const levelValues = levelIdx >= 0 && levelIdx < levels.length ? levels[levelIdx].map((i) => val(i)) : [];
    const activePos = current !== null ? levelValues.indexOf(val(current)) : -1;
    return {
      tree: buildTree(values, { label: '二分木（L=層）', tones, badges, width: 520, height: 280 }),
      level: arr(levelValues, {
        label: levelIdx >= 0 ? `現在の層 ${levelIdx}` : '現在の層',
        pointers: activePos >= 0 ? [ptr(activePos, '見ている')] : [],
      }),
    };
  };

  t.push(3, '根から BFS で層ごとに走査する。右側から見えるのは各層の最後のノード。', frame(0, 0), {
    vars: vars(['root', val(0)]),
  });

  for (let li = 0; li < levels.length; li++) {
    const level = levels[li];
    t.push(5, `層 ${li} には ${level.length} 個のノードがある: [${level.map((i) => val(i)).join(', ')}]。`, frame(level[0], li), {
      vars: vars(['層', li, 'active'], ['個数', level.length]),
    });
    for (let j = 0; j < level.length; j++) {
      const i = level[j];
      seen.add(i);
      const isLast = j === level.length - 1;
      t.push(8, `ノード ${val(i)} を見る。${isLast ? 'この層の最後なので右側から見える。' : 'まだこの層に後続がある。'}`, frame(i, li), {
        vars: vars(['層', li], ['node', val(i), isLast ? 'active' : 'muted'], ['最後?', isLast ? 'yes' : 'no']),
      });
      if (isLast) {
        rightPicked.add(i);
        result.push(val(i));
        t.push(10, `結果に ${val(i)} を追加する。`, frame(i, li), {
          vars: vars(['層', li], ['追加', val(i), 'done'], ['result', `[${result.join(', ')}]`]),
        });
      }
    }
  }

  const output = result.join(' ');
  t.push(14, `全層を処理した。右側から見える値は [${result.join(', ')}]。`, frame(null, -1), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

export const binaryTreeRightSideView: Lesson = {
  id: 'binary-tree-right-side-view',
  plate: 135,
  title: 'Binary Tree Right Side View',
  pattern: 'BFS 各層の右端',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '二分木を層ごとに BFS し、各層の最後のノードを拾うと右側から見える値の列になる。',
  tags: ['木', 'BFS', 'キュー', '二分木'],
  problem:
    '二分木を右側から見たときに見えるノードの値を、上から下の順に返せ。\n\n右側から見えるとは、各深さで最も右にあるノードのこと。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 1, 2, 3, null, 5, null, 4',
  outputSpec: '右側から見える値を上から順に空白区切りで返す。例: 1 3 4',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '根は null ではない'],
  applicability: [
    '各深さの代表（右端・左端）を取りたい。',
    '木を層ごとに処理する BFS が自然に書ける。',
    '「見える」ノードが深さごとに 1 つ決まる。',
  ],
  counterexamples: [
    '右端ではなく左端が欲しいなら各層の最初のノードを取る（Left Side View）。',
    'DFS でも解けるが、層の順序管理は BFS の方が素直。',
  ],
  insight:
    '右側から見えるノードは「各深さで一番右にあるノード」。BFS で同じ深さのノードを左から右へ順に処理すれば、その層で最後に見たノードが右端になる。層の区切りさえ正しく取れれば、各層 1 個拾うだけで答えになる。',
  pitfalls: [
    '木の右端の枝だけを辿ると、左の深い枝が右から見えるケースを取り逃す。',
    'レベル順配列のインデックスと「右端」を混同しない（BFS の処理順が基準）。',
    'null ノードをキューに入れない。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各ノードを 1 回訪問。キューに 1 層分が乗る。' },
  bruteForce: {
    name: '各深さで x 座標最大のノードを記録する DFS',
    time: 'O(n)',
    space: 'O(h)',
    description: 'DFS で深さごとに最後に訪れた右側ノードを更新しても解ける。BFS は層の意味がより直感的。',
  },
  defaultInput: '1, 2, 3, null, 5, null, 4',
  presets: [
    { label: '基本', input: '1, 2, 3, null, 5, null, 4' },
    { label: '左が深い', input: '1, 2, 3, 4' },
    { label: '一直線', input: '1, null, 2, null, 3' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function rightSideView(root: TreeNode | null): number[] {
  if (root === null) return [];
  const result: number[] = [];
  const queue: TreeNode[] = [root];
  // BFS で層ごとに処理する
  while (queue.length > 0) {
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const node = queue.shift() as TreeNode;
      // この層の最後のノードが右端
      const isLast = i === size - 1;
      if (isLast) result.push(node.val);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
  }
  return result;
}`,
    python: `from collections import deque

def right_side_view(root):
    if root is None:
        return []
    result = []
    queue = deque([root])
    # BFS で層ごとに処理する
    while queue:
        size = len(queue)
        for i in range(size):
            node = queue.popleft()
            # この層の最後のノードが右端
            is_last = (i == size - 1)
            if is_last:
                result.append(node.val)
            if node.left is not None:
                queue.append(node.left)
            if node.right is not None:
                queue.append(node.right)
    return result`,
    go: `func rightSideView(root *TreeNode) []int {
    if root == nil {
        return []int{}
    }
    result := []int{}
    queue := []*TreeNode{root}
    // BFS で層ごとに処理する
    for len(queue) > 0 {
        size := len(queue)
        for i := 0; i < size; i++ {
            node := queue[0]
            queue = queue[1:]
            // この層の最後のノードが右端
            isLast := i == size-1
            if isLast {
                result = append(result, node.Val)
            }
            if node.Left != nil {
                queue = append(queue, node.Left)
            }
            if node.Right != nil {
                queue = append(queue, node.Right)
            }
        }
    }
    return result
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3, null, 5, null, 4', expect: '1 3 4' },
    { label: '左が深い', input: '1, 2, 3, 4', expect: '1 3 4' },
    { label: '1ノード', input: '1', expect: '1' },
  ],
  related: ['tree-level-order', 'maximum-depth-of-binary-tree'],
};
