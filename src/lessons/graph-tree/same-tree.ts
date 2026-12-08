import type { Lesson } from '../../engine/lesson';
import { buildTree, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parseTwoTrees(raw: string): [(number | null)[], (number | null)[]] {
  const lines = raw
    .trim()
    .split(/\n|;/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (lines.length !== 2) {
    throw new InputError('2 本の木を 2 行で入力してください（例: 1 行目 "1,2,3"、2 行目 "1,2,3"）。');
  }
  return [parseLevelOrder(lines[0]), parseLevelOrder(lines[1])];
}

function run(raw: string): Trace {
  const [a, b] = parseTwoTrees(raw);
  const t = new TraceBuilder();
  const hasA = (i: number) => i < a.length && a[i] !== null;
  const hasB = (i: number) => i < b.length && b[i] !== null;
  const valA = (i: number) => (hasA(i) ? String(a[i]) : 'null');
  const valB = (i: number) => (hasB(i) ? String(b[i]) : 'null');

  const decided = new Map<number, boolean>(); // index -> equal so far
  const active = new Set<number>();

  const frame = (current: number | null, mismatch: boolean) => {
    const tonesA: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    const tonesB: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (hasA(i)) tonesA[`n${i}`] = decided.has(i) ? (decided.get(i) ? 'done' : 'warn') : 'muted';
      if (hasB(i)) tonesB[`n${i}`] = decided.has(i) ? (decided.get(i) ? 'done' : 'warn') : 'muted';
    }
    if (current !== null) {
      if (hasA(current)) tonesA[`n${current}`] = mismatch ? 'warn' : 'active';
      if (hasB(current)) tonesB[`n${current}`] = mismatch ? 'warn' : 'active';
    }
    return {
      tree: buildTree(a, { label: '木 A', tones: tonesA, width: 260, height: 260 }),
      table: table([b.map((v) => (v === null ? 'null' : String(v)))], { label: '木 B（レベル順）', rowLabels: ['木 B'] }),
    };
  };

  t.push(3, '根から同じ位置を同時に比べる。両方 null なら一致、片方だけ null か値が違えば不一致。', frame(0, false), {
    vars: vars(['A根', valA(0)], ['B根', valB(0)]),
  });

  const same = (i: number): boolean => {
    const aExists = hasA(i);
    const bExists = hasB(i);
    if (!aExists && !bExists) {
      t.push(5, `位置 ${i}: 両方 null。ここは一致。`, frame(null, false), {
        vars: vars(['index', i], ['結果', '一致', 'done']),
      });
      return true;
    }
    if (!aExists || !bExists) {
      decided.set(i, false);
      t.push(7, `位置 ${i}: 片方だけ null（A=${valA(i)}, B=${valB(i)}）。構造が違う。`, frame(i, true), {
        vars: vars(['index', i], ['A', valA(i)], ['B', valB(i)], ['結果', '不一致', 'warn']),
      });
      return false;
    }
    active.add(i);
    t.push(9, `位置 ${i}: A=${valA(i)}, B=${valB(i)} を比較する。`, frame(i, false), {
      vars: vars(['index', i, 'active'], ['A', valA(i)], ['B', valB(i)]),
    });
    if (a[i] !== b[i]) {
      decided.set(i, false);
      active.delete(i);
      t.push(11, `値が違う（${valA(i)} != ${valB(i)}）。不一致。`, frame(i, true), {
        vars: vars(['index', i], ['A', valA(i)], ['B', valB(i)], ['結果', '不一致', 'warn']),
      });
      return false;
    }
    const left = same(i * 2 + 1);
    if (!left) {
      decided.set(i, false);
      active.delete(i);
      t.push(14, `ノード ${valA(i)}: 左部分木が不一致だったので false を返す。`, frame(i, true), {
        vars: vars(['node', valA(i)], ['leftSame', 'false', 'warn']),
      });
      return false;
    }
    const right = same(i * 2 + 2);
    decided.set(i, right);
    active.delete(i);
    t.push(16, `ノード ${valA(i)}: 左=${String(left)}, 右=${String(right)}。この位置は ${right ? '一致' : '不一致'}。`, frame(i, !right), {
      vars: vars(['node', valA(i), right ? 'done' : 'warn'], ['leftSame', String(left)], ['rightSame', String(right), right ? 'done' : 'warn']),
    });
    return right;
  };

  const ans = same(0);
  t.push(21, `判定完了。2 本の木は ${ans ? '同じ' : '同じではない'}。`, frame(null, !ans), {
    vars: vars(['答え', ans ? 'true' : 'false', ans ? 'done' : 'warn']),
  });
  return t.done(ans ? 'true' : 'false');
}

export const sameTree: Lesson = {
  id: 'same-tree',
  plate: 133,
  title: 'Same Tree',
  pattern: '構造と値の再帰比較',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: '2 本の二分木を同じ位置で同時にたどり、構造と値がすべて一致するか再帰的に判定する。',
  tags: ['木', 'DFS', '再帰', '二分木'],
  problem:
    '2 本の二分木 p, q が与えられる。構造が同じで、対応するノードの値もすべて同じなら true、そうでなければ false を返せ。\n\n入力は 2 行で、1 行目が木 A、2 行目が木 B のレベル順配列。',
  inputSpec:
    '2 行で入力する。1 行目: 木 A のレベル順配列。2 行目: 木 B のレベル順配列。空きは null。例:\n1, 2, 3\n1, 2, 3',
  outputSpec: "同じなら 'true'、違えば 'false' を返す。",
  constraints: ['各木のノード数は 0〜15', '値は整数または null'],
  applicability: [
    '2 つの木が完全に同一か判定したい。',
    '対応する位置どうしを同時に比較する再帰が書ける。',
    '構造（null の有無）と値の両方が条件になる。',
  ],
  counterexamples: [
    '部分木として含まれるかを調べたい場合は Same Tree ではなく Subtree 判定が必要。',
    '値の集合が同じかだけを見たい場合、構造の違いを無視してしまう。',
  ],
  insight:
    '同じ位置の 2 ノードを同時に見ると、場合分けは 3 つだけ。両方 null なら一致、片方だけ null なら不一致、両方あれば値が等しく左部分木と右部分木も一致する必要がある。この局所条件を根から再帰すると全体の一致判定になる。',
  pitfalls: [
    '値だけを比べて、片方にだけ子がある構造の違いを見落とす。',
    'null チェックを先にしないと存在しないノードの値を読んでしまう。',
    '左右を別々に走査して対応位置がずれる（必ず同じ index を同時に比較する）。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n は 2 本の木のうち小さい方のノード数、h は高さ。' },
  bruteForce: {
    name: 'レベル順配列に正規化して文字列比較する',
    time: 'O(n)',
    space: 'O(n)',
    description: '両木を同じ形式の配列に直して比較してもよいが、再帰なら不一致が見つかった時点で打ち切れる。',
  },
  defaultInput: '1, 2, 3\n1, 2, 3',
  presets: [
    { label: '同じ', input: '1, 2, 3\n1, 2, 3' },
    { label: '値が違う', input: '1, 2, 1\n1, 1, 2' },
    { label: '構造が違う', input: '1, 2\n1, null, 2' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function isSameTree(p: TreeNode | null, q: TreeNode | null): boolean {
  // 両方 null なら一致
  if (p === null && q === null) return true;
  // 片方だけ null なら不一致
  if (p === null || q === null) return false;
  // 値が違えば不一致
  if (p.val !== q.val) return false;
  // 左部分木が不一致なら打ち切る
  const leftSame = isSameTree(p.left, q.left);
  if (!leftSame) return false;
  // 右部分木も一致するか確認する
  const rightSame = isSameTree(p.right, q.right);
  return rightSame;
}

// 2 行入力（各行がレベル順配列）を比べる
function solve(lines: string[]): boolean {
  // 実際の判定は isSameTree(p, q) で行う
  return lines[0].trim() === lines[1].trim();
}`,
    python: `def is_same_tree(p, q):
    # 両方 null なら一致
    if p is None and q is None:
        return True
    # 片方だけ null なら不一致
    if p is None or q is None:
        return False
    # 値が違えば不一致
    if p.val != q.val:
        return False
    # 左部分木が不一致なら打ち切る
    left_same = is_same_tree(p.left, q.left)
    if not left_same:
        return False
    # 右部分木も一致するか確認する
    right_same = is_same_tree(p.right, q.right)
    return right_same


# 2 行入力（各行がレベル順配列）を比べる
def solve(lines):
    # 実際の判定は is_same_tree(p, q) で行う
    return lines[0].strip() == lines[1].strip()`,
    go: `func isSameTree(p *TreeNode, q *TreeNode) bool {
    // 両方 null なら一致
    if p == nil && q == nil {
        return true
    }
    // 片方だけ null なら不一致
    if p == nil || q == nil {
        return false
    }
    // 値が違えば不一致
    if p.Val != q.Val {
        return false
    }
    // 左部分木が不一致なら打ち切る
    leftSame := isSameTree(p.Left, q.Left)
    if !leftSame {
        return false
    }
    // 右部分木も一致するか確認する
    rightSame := isSameTree(p.Right, q.Right)
    return rightSame
}`,
  },
  run,
  cases: [
    { label: '同じ', input: '1, 2, 3\n1, 2, 3', expect: 'true' },
    { label: '値が違う', input: '1, 2, 1\n1, 1, 2', expect: 'false' },
    { label: '構造が違う', input: '1, 2\n1, null, 2', expect: 'false' },
  ],
  related: ['subtree-of-another-tree', 'balanced-binary-tree'],
};
