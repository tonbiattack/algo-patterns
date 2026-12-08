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

  const ok = new Set<number>();
  const bad = new Set<number>();
  const active = new Set<number>();

  const fmtBound = (v: number) => (v === Infinity ? '+∞' : v === -Infinity ? '-∞' : String(v));

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    for (let i = 0; i < values.length; i++) {
      if (!has(i)) continue;
      if (active.has(i)) tones[`n${i}`] = 'active';
      else if (bad.has(i)) tones[`n${i}`] = 'warn';
      else if (ok.has(i)) tones[`n${i}`] = 'done';
      else tones[`n${i}`] = 'muted';
    }
    if (current !== null && has(current)) {
      if (bad.has(current)) tones[`n${current}`] = 'warn';
      else if (active.has(current)) tones[`n${current}`] = 'active';
    }
    return { tree: buildTree(values, { label: '二分木（上下限チェック）', tones, width: 520, height: 300 }) };
  };

  t.push(3, '根から DFS し、各ノードに許される範囲 (min, max) を渡す。範囲外なら BST ではない。', frame(0), {
    vars: vars(['root', val(0)], ['範囲', '(-∞, +∞)']),
  });

  const validate = (i: number, min: number, max: number): boolean => {
    if (!has(i)) return true;
    active.add(i);
    const v = val(i);
    t.push(5, `ノード ${v} を検査。許される範囲は (${fmtBound(min)}, ${fmtBound(max)})。`, frame(i), {
      vars: vars(['node', v, 'active'], ['min', fmtBound(min)], ['max', fmtBound(max)]),
    });
    if (!(v > min && v < max)) {
      bad.add(i);
      active.delete(i);
      t.push(7, `${v} は範囲 (${fmtBound(min)}, ${fmtBound(max)}) の外。BST 条件違反。`, frame(i), {
        vars: vars(['node', v, 'warn'], ['範囲', `(${fmtBound(min)}, ${fmtBound(max)})`], ['違反', 'yes', 'warn']),
      });
      return false;
    }
    t.push(10, `${v} は範囲内。左部分木には上限 ${v}、右部分木には下限 ${v} を伝える。`, frame(i), {
      vars: vars(['node', v, 'done'], ['左へ渡す上限', v], ['右へ渡す下限', v]),
    });
    active.delete(i);
    // keep current as active-ish for descent visualization by marking ok tentatively? We'll mark ok after children
    active.add(i);
    const leftOk = validate(i * 2 + 1, min, v);
    if (!leftOk) {
      bad.add(i);
      active.delete(i);
      t.push(12, `ノード ${v}: 左部分木が BST 条件違反だった。`, frame(i), {
        vars: vars(['node', v, 'warn'], ['leftOk', 'false', 'warn']),
      });
      return false;
    }
    const rightOk = validate(i * 2 + 2, v, max);
    active.delete(i);
    if (!rightOk) {
      bad.add(i);
      t.push(14, `ノード ${v}: 右部分木が BST 条件違反だった。`, frame(i), {
        vars: vars(['node', v, 'warn'], ['rightOk', 'false', 'warn']),
      });
      return false;
    }
    ok.add(i);
    t.push(16, `ノード ${v}: 左右とも OK。この部分木は BST 条件を満たす。`, frame(i), {
      vars: vars(['node', v, 'done'], ['結果', 'OK', 'done']),
    });
    return true;
  };

  const ans = validate(0, -Infinity, Infinity);
  t.push(16, ans ? 'すべてのノードが範囲内。BST は有効。' : '範囲外のノードがあり、BST は無効。', frame(null), {
    vars: vars(['答え', ans ? 'true' : 'false', ans ? 'done' : 'warn']),
  });
  return t.done(ans ? 'true' : 'false');
}

export const validateBinarySearchTree: Lesson = {
  id: 'validate-binary-search-tree',
  plate: 137,
  title: 'Validate Binary Search Tree',
  pattern: '上下限の伝播',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '各ノードに許される値の範囲 (min, max) を親から伝播し、すべてのノードが範囲内かを DFS で確かめる。',
  tags: ['木', 'DFS', 'BST', '二分木'],
  problem:
    '二分木が与えられる。これが有効な二分探索木（BST）かどうかを判定せよ。\n\n有効な BST とは、すべてのノードについて「左部分木の全ノードの値 < ノードの値 < 右部分木の全ノードの値」が成り立つ木である。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 2, 1, 3',
  outputSpec: "有効な BST なら 'true'、そうでなければ 'false' を返す。",
  constraints: ['ノード数は 1〜15', '値は整数', '根は null ではない'],
  applicability: [
    'BST の正当性を検証したい。',
    '局所の親子比較だけでは不十分で、祖先からの制約が必要。',
    '各ノードに上下限を渡す前順 DFS が書ける。',
  ],
  counterexamples: [
    '親子だけを見て「左 < 親 < 右」を確認するだけでは、深い位置で祖先の制約を破る例を見逃す。',
    '重複値の扱いは問題定義による（ここでは厳密な不等号 < を要求）。',
  ],
  insight:
    'BST 条件は「左の子が親より小さい」だけでは足りない。右部分木の中の左の子が、はるか上の祖先より大きくなってはいけない。そこで各ノードに許容範囲 (min, max) を持たせ、左へ行くときは上限を node.val に、右へ行くときは下限を node.val に更新する。範囲外のノードがあれば無効。',
  pitfalls: [
    '親子の大小だけで判定して、祖先の制約を見落とす（典型バグ）。',
    '境界を <= で比較すると重複値を誤って許す（厳密な BST では <）。',
    'min/max の初期値を実際の値域より狭くしてしまう（±∞ 相当で始める）。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は高さ。各ノードを 1 回訪問。' },
  bruteForce: {
    name: '中順走査の結果が昇順か確認する',
    time: 'O(n)',
    space: 'O(n)',
    description: '中順走査で値を列にして厳密昇順か調べてもよい。上下限 DFS は配列を持たず逐次判定できる。',
  },
  defaultInput: '2, 1, 3',
  presets: [
    { label: '有効な BST', input: '2, 1, 3' },
    { label: '無効（祖先制約違反）', input: '5, 1, 4, null, null, 3, 6' },
    { label: '有効（深め）', input: '8, 3, 10, 1, 6, null, 14' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function isValidBST(root: TreeNode | null): boolean {
  function validate(node: TreeNode | null, min: number, max: number): boolean {
    if (node === null) return true;
    // 許される範囲 (min, max) の外なら違反
    if (!(node.val > min && node.val < max)) return false;
    // 左部分木には上限 node.val を伝える
    const leftOk = validate(node.left, min, node.val);
    if (!leftOk) return false;
    // 右部分木には下限 node.val を伝える
    const rightOk = validate(node.right, node.val, max);
    return rightOk;
  }

  return validate(root, -Infinity, Infinity);
}`,
    python: `def is_valid_bst(root):
    def validate(node, min_val, max_val):
        if node is None:
            return True
        # 許される範囲 (min_val, max_val) の外なら違反
        if not (node.val > min_val and node.val < max_val):
            return False
        # 左部分木には上限 node.val を伝える
        left_ok = validate(node.left, min_val, node.val)
        if not left_ok:
            return False
        # 右部分木には下限 node.val を伝える
        right_ok = validate(node.right, node.val, max_val)
        return right_ok

    return validate(root, float('-inf'), float('inf'))`,
    go: `import "math"

func isValidBST(root *TreeNode) bool {
    var validate func(node *TreeNode, min int64, max int64) bool
    validate = func(node *TreeNode, min int64, max int64) bool {
        if node == nil {
            return true
        }
        v := int64(node.Val)
        // 許される範囲 (min, max) の外なら違反
        if !(v > min && v < max) {
            return false
        }
        // 左部分木には上限 v を伝える
        leftOk := validate(node.Left, min, v)
        if !leftOk {
            return false
        }
        // 右部分木には下限 v を伝える
        rightOk := validate(node.Right, v, max)
        return rightOk
    }
    return validate(root, math.MinInt64, math.MaxInt64)
}`,
  },
  run,
  cases: [
    { label: '有効', input: '2, 1, 3', expect: 'true' },
    { label: '祖先制約違反', input: '5, 1, 4, null, null, 3, 6', expect: 'false' },
    { label: '有効（深め）', input: '8, 3, 10, 1, 6, null, 14', expect: 'true' },
  ],
  related: ['maximum-depth-of-binary-tree', 'same-tree'],
};
