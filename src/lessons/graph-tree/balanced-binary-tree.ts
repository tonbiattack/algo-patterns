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
  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => values[i] as number | string;

  const heightMap = new Map<number, number>(); // index -> height or -1
  const active = new Set<number>();

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted' | 'warn'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      if (active.has(i)) tones[`n${i}`] = 'active';
      else if (heightMap.has(i)) tones[`n${i}`] = heightMap.get(i) === -1 ? 'warn' : 'done';
      else tones[`n${i}`] = 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = active.has(current) ? 'active' : tones[`n${current}`];
    const badges: Record<string, string> = {};
    for (const [i, h] of heightMap.entries()) badges[`n${i}`] = h === -1 ? 'NG' : `h=${h}`;
    return { tree: buildTree(values, { label: '二分木（badge=高さ / NG=不均衡）', tones, badges, width: 520, height: 300 }) };
  };

  t.push(3, '各ノードで高さを返す。不均衡なら -1 を返して早期に伝播する。', frame(0), {
    vars: vars(['root', String(val(0))]),
  });

  const early = false;
  const height = (i: number): number => {
    if (!has(i)) return 0;
    if (early) return -1;
    active.add(i);
    t.push(4, `ノード ${String(val(i))} の左右の高さを調べる。`, frame(i), {
      vars: vars(['node', String(val(i)), 'active']),
    });

    const lh = height(i * 2 + 1);
    if (lh === -1) {
      heightMap.set(i, -1);
      active.delete(i);
      t.push(6, `左部分木が不均衡。ノード ${String(val(i))} も -1 を返す。`, frame(i), {
        vars: vars(['node', String(val(i)), 'warn'], ['leftHeight', 'NG', 'warn']),
      });
      return -1;
    }
    const rh = height(i * 2 + 2);
    if (rh === -1) {
      heightMap.set(i, -1);
      active.delete(i);
      t.push(8, `右部分木が不均衡。ノード ${String(val(i))} も -1 を返す。`, frame(i), {
        vars: vars(['node', String(val(i)), 'warn'], ['rightHeight', 'NG', 'warn']),
      });
      return -1;
    }

    const diff = Math.abs(lh - rh);
    if (diff > 1) {
      heightMap.set(i, -1);
      active.delete(i);
      t.push(10, `ノード ${String(val(i))}: |${lh}-${rh}|=${diff} > 1 なので不均衡。-1 を返す。`, frame(i), {
        vars: vars(['node', String(val(i)), 'warn'], ['leftHeight', lh], ['rightHeight', rh], ['diff', diff, 'warn']),
      });
      return -1;
    }

    const h = 1 + Math.max(lh, rh);
    heightMap.set(i, h);
    active.delete(i);
    t.push(12, `ノード ${String(val(i))}: |${lh}-${rh}|=${diff} <= 1。高さ ${h} を返す。`, frame(i), {
      vars: vars(['node', String(val(i)), 'done'], ['leftHeight', lh], ['rightHeight', rh], ['height', h, 'done']),
    });
    return h;
  };

  const result = height(0);
  const ans = result !== -1;
  t.push(14, ans ? '根まで -1 にならなかったので balanced = true。' : '不均衡が見つかったので balanced = false。', frame(null), {
    vars: vars(['答え', String(ans), ans ? 'done' : 'warn']),
  });
  return t.done(String(ans));
}

export const balancedBinaryTree: Lesson = {
  id: 'balanced-binary-tree',
  plate: 132,
  title: '二分木が平衡か判定する',
  pattern: '高さの差分',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '各ノードで左右部分木の高さ差が 1 以下かを確かめ、不均衡なら -1 を返して早期に伝播する。',
  tags: ['木', 'DFS', '再帰', '平衡二分木'],
  problem:
    '二分木が高さ平衡かどうかを判定したい。すべてのノードについて、左右部分木の高さの差が 1 以下なら平衡とする。\n\n二分木がレベル順配列で与えられる。平衡なら true、そうでなければ false を返せ。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 3, 9, 20, null, null, 15, 7',
  outputSpec: 'true または false を返す。',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '根は null ではない'],
  applicability: [
    '各ノードで左右部分木の高さ差を調べたい。',
    '部分木の高さを返しつつ、不均衡を検出したら打ち切りたい。',
    '木の DFS で「値を返す + 異常値で早期終了」を組み合わせる典型。',
  ],
  counterexamples: [
    '平衡条件が「差 <= 1」ではなく別定義なら判定条件を変える必要がある。',
    '高さではなく重み付きバランスなど別指標ならこの方法はそのまま使えない。',
  ],
  insight:
    '素朴には各ノードで高さを計算すると同じ部分木を何度も調べて O(n^2) になりうる。代わりに高さを返す DFS で、差が 1 を超えたら -1（不均衡）を返すようにすると、各ノードを 1 回見るだけで済み、しかも不均衡を早期に伝播できる。',
  pitfalls: [
    '高さの差の絶対値を取るのを忘れない（左が高い場合もある）。',
    '-1 を受け取ったら即座に伝播しないと、無駄な計算が残る。',
    '空ノードの高さは 0 と定義する。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は木の高さ。各ノードは高々 1 回訪問。' },
  bruteForce: {
    name: '各ノードで毎回高さを再計算する',
    time: 'O(n^2) になりうる',
    space: 'O(h)',
    description: '各ノードごとに左右部分木の高さを別々に計算すると、同じノードを何度も訪れる。高さを返す DFS 1 回で十分。',
  },
  defaultInput: '3, 9, 20, null, null, 15, 7',
  presets: [
    { label: '平衡', input: '3, 9, 20, null, null, 15, 7' },
    { label: '不均衡', input: '1, 2, 2, 3, 3, null, null, 4, 4' },
    { label: '1ノード', input: '1' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function isBalanced(root: TreeNode | null): boolean {
  const height = (node: TreeNode | null): number => {
    if (node === null) return 0;
    const lh = height(node.left);
    if (lh === -1) return -1; // 左が既に不均衡
    const rh = height(node.right);
    if (rh === -1) return -1; // 右が既に不均衡
    if (Math.abs(lh - rh) > 1) return -1; // 不均衡
    return 1 + Math.max(lh, rh);
  };
  return height(root) !== -1;
}`,
    python: `def is_balanced(root):
    def height(node):
        if node is None:
            return 0
        lh = height(node.left)
        if lh == -1:
            return -1  # 左が既に不均衡
        rh = height(node.right)
        if rh == -1:
            return -1  # 右が既に不均衡
        if abs(lh - rh) > 1:
            return -1  # 不均衡
        return 1 + max(lh, rh)

    return height(root) != -1`,
    go: `func isBalanced(root *TreeNode) bool {
    var height func(*TreeNode) int
    height = func(node *TreeNode) int {
        if node == nil {
            return 0
        }
        lh := height(node.Left)
        if lh == -1 {
            return -1 // 左が既に不均衡
        }
        rh := height(node.Right)
        if rh == -1 {
            return -1 // 右が既に不均衡
        }
        diff := lh - rh
        if diff < 0 { diff = -diff }
        if diff > 1 {
            return -1 // 不均衡
        }
        if lh > rh { return 1 + lh }
        return 1 + rh
    }
    return height(root) != -1
}`,
  },
  run,
  cases: [
    { label: '平衡', input: '3, 9, 20, null, null, 15, 7', expect: 'true' },
    { label: '不均衡', input: '1, 2, 2, 3, 3, null, null, 4, 4', expect: 'false' },
    { label: '1ノード', input: '1', expect: 'true' },
  ],
  related: ['maximum-depth-of-binary-tree', 'tree-dfs'],
};
