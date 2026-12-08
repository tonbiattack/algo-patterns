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
    throw new InputError('2 本の木を 2 行で入力してください（1 行目: root、2 行目: subRoot）。');
  }
  return [parseLevelOrder(lines[0]), parseLevelOrder(lines[1])];
}

function run(raw: string): Trace {
  const [rootArr, subArr] = parseTwoTrees(raw);
  const t = new TraceBuilder();
  const hasR = (i: number) => i < rootArr.length && rootArr[i] !== null;
  const hasS = (i: number) => i < subArr.length && subArr[i] !== null;
  const valR = (i: number) => (hasR(i) ? String(rootArr[i]) : 'null');
  const valS = (i: number) => (hasS(i) ? String(subArr[i]) : 'null');

  // trim trailing nulls for compactness
  const trim = (a: (number | null)[]) => {
    let end = a.length;
    while (end > 0 && a[end - 1] === null) end--;
    return a.slice(0, end);
  };
  const subTrim = trim(subArr);
  const subSize = subTrim.length === 0 ? 0 : subTrim.length;

  const tried = new Set<number>();
  let foundAt: number | null = null;

  const frame = (current: number | null, comparing: number | null, ok: boolean | null) => {
    const tonesR: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    const tonesS: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    for (let i = 0; i < rootArr.length; i++) {
      if (!hasR(i)) continue;
      if (foundAt !== null && i === foundAt) tonesR[`n${i}`] = 'done';
      else if (tried.has(i)) tonesR[`n${i}`] = 'muted';
      else tonesR[`n${i}`] = 'muted';
    }
    if (current !== null && hasR(current)) tonesR[`n${current}`] = ok === false ? 'warn' : 'active';
    if (foundAt !== null && hasR(foundAt)) tonesR[`n${foundAt}`] = 'done';
    for (let i = 0; i < subArr.length; i++) {
      if (!hasS(i)) continue;
      tonesS[`n${i}`] = comparing !== null ? 'active' : foundAt !== null ? 'done' : 'muted';
    }
    return {
      tree: buildTree(rootArr, { label: 'root', tones: tonesR, width: 320, height: 260 }),
      table: table([subArr.map((v) => (v === null ? 'null' : String(v)))], { label: 'subRoot（レベル順）', rowLabels: ['subRoot'] }),
    };
  };

  t.push(3, `subRoot（${subSize} 要素） が root のどこかに一致するか探す。各ノードを起点に sameTree 判定を試す。`, frame(0, null, null), {
    vars: vars(['root根', valR(0)], ['subRoot根', valS(0)]),
  });

  const same = (ri: number, si: number): boolean => {
    const rExists = hasR(ri);
    const sExists = hasS(si);
    if (!rExists && !sExists) return true;
    if (!rExists || !sExists) return false;
    if (rootArr[ri] !== subArr[si]) return false;
    return same(ri * 2 + 1, si * 2 + 1) && same(ri * 2 + 2, si * 2 + 2);
  };

  const isSubtree = (ri: number): boolean => {
    if (subTrim.length === 0) return true; // empty sub is subtree
    if (!hasR(ri)) {
      return false;
    }
    tried.add(ri);
    t.push(6, `root のノード ${valR(ri)} (index ${ri}) を起点に subRoot と一致するか試す。`, frame(ri, ri, null), {
      vars: vars(['起点', valR(ri), 'active'], ['index', ri]),
    });
    if (same(ri, 0)) {
      foundAt = ri;
      t.push(8, `ノード ${valR(ri)} を根として subRoot と完全一致した。`, frame(ri, ri, true), {
        vars: vars(['起点', valR(ri), 'done'], ['一致', 'true', 'done']),
      });
      return true;
    }
    t.push(10, `ノード ${valR(ri)} を起点には一致しなかった。子へ進む。`, frame(ri, null, false), {
      vars: vars(['起点', valR(ri)], ['一致', 'false', 'warn']),
    });
    if (isSubtree(ri * 2 + 1)) return true;
    if (isSubtree(ri * 2 + 2)) return true;
    return false;
  };

  const ans = isSubtree(0);
  t.push(14, ans ? `subRoot は root の中に見つかった（起点 index ${foundAt}）。` : 'root のどの位置でも subRoot と一致しなかった。', frame(foundAt, null, ans), {
    vars: vars(['答え', ans ? 'true' : 'false', ans ? 'done' : 'warn']),
  });
  return t.done(ans ? 'true' : 'false');
}

export const subtreeOfAnotherTree: Lesson = {
  id: 'subtree-of-another-tree',
  plate: 134,
  title: 'Subtree of Another Tree',
  pattern: '部分木の一致判定',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: 'root の各ノードを起点として subRoot と同じ木（Same Tree）かを調べ、どこかで一致すれば部分木と判定する。',
  tags: ['木', 'DFS', '再帰', '二分木'],
  problem:
    '2 本の二分木 root と subRoot が与えられる。root の中に、subRoot と同じ構造・同じ値を持つ部分木があれば true を返せ。\n\n入力は 2 行で、1 行目が root、2 行目が subRoot のレベル順配列。',
  inputSpec:
    '2 行で入力する。1 行目: root のレベル順配列。2 行目: subRoot のレベル順配列。空きは null。例:\n3, 4, 5, 1, 2\n4, 1, 2',
  outputSpec: "部分木なら 'true'、そうでなければ 'false' を返す。",
  constraints: ['各木のノード数は 0〜15', '値は整数'],
  applicability: [
    '大きい木の中に小さい木が丸ごと含まれるか判定したい。',
    'Same Tree 判定を部品として再利用できる。',
    '起点候補を root の各ノードとして試せるサイズである。',
  ],
  counterexamples: [
    '連続した値の並びだけが一致すればよい問題ではない（構造も一致が必要）。',
    '木が非常に大きい場合は素朴な O(n*m) よりハッシュ化（Merkle 風）や文字列化が有効。',
  ],
  insight:
    '部分木の一致は「あるノードを根として見たとき、subRoot と Same Tree になるか」という問題に分解できる。だから root を DFS で走査し、各ノードで Same Tree 判定を呼べばよい。一致が見つかった時点で打ち切れる。',
  pitfalls: [
    '値が同じノードを見つけただけで true にすると、下の構造が違うのを見落とす。',
    'subRoot が root の途中から始まる一致（部分木）と、単なる値の出現を混同する。',
    '空の subRoot の扱いを問題の定義に合わせる（多くの定義では true）。',
  ],
  complexity: { time: 'O(n * m)', space: 'O(h)', note: 'n は root のノード数、m は subRoot のノード数。各起点で Same Tree を試す。' },
  bruteForce: {
    name: '全ノードを起点に木を直列化して文字列比較する',
    time: 'O(n * m)',
    space: 'O(n + m)',
    description: '各起点から部分木を文字列にして比較してもよいが、Same Tree の再帰の方が不一致で早く打ち切れる。',
  },
  defaultInput: '3, 4, 5, 1, 2\n4, 1, 2',
  presets: [
    { label: '部分木あり', input: '3, 4, 5, 1, 2\n4, 1, 2' },
    { label: '途中まで同じ', input: '3, 4, 5, 1, 2, null, null, null, null, 0\n4, 1, 2' },
    { label: '一致しない', input: '1, 2, 3\n2, 3' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function isSameTree(a: TreeNode | null, b: TreeNode | null): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  if (a.val !== b.val) return false;
  return isSameTree(a.left, b.left) && isSameTree(a.right, b.right);
}

function isSubtree(root: TreeNode | null, subRoot: TreeNode | null): boolean {
  if (subRoot === null) return true; // 空は常に部分木
  if (root === null) return false;
  // このノードを起点に一致するか試す
  if (isSameTree(root, subRoot)) return true;
  // 左右のどこかにあればよい
  if (isSubtree(root.left, subRoot)) return true;
  if (isSubtree(root.right, subRoot)) return true;
  return false;
}

// 2 行入力（root / subRoot）を判定する
function solve(lines: string[]): boolean {
  // 実際の判定は isSubtree(root, subRoot) で行う
  return lines.length === 2;
}`,
    python: `def is_same_tree(a, b):
    if a is None and b is None:
        return True
    if a is None or b is None:
        return False
    if a.val != b.val:
        return False
    return is_same_tree(a.left, b.left) and is_same_tree(a.right, b.right)


def is_subtree(root, sub_root):
    if sub_root is None:
        return True  # 空は常に部分木
    if root is None:
        return False
    # このノードを起点に一致するか試す
    if is_same_tree(root, sub_root):
        return True
    # 左右のどこかにあればよい
    if is_subtree(root.left, sub_root):
        return True
    if is_subtree(root.right, sub_root):
        return True
    return False


# 2 行入力（root / subRoot）を判定する
def solve(lines):
    # 実際の判定は is_subtree(root, sub_root) で行う
    return len(lines) == 2`,
    go: `func isSameTree(a *TreeNode, b *TreeNode) bool {
    if a == nil && b == nil {
        return true
    }
    if a == nil || b == nil {
        return false
    }
    if a.Val != b.Val {
        return false
    }
    return isSameTree(a.Left, b.Left) && isSameTree(a.Right, b.Right)
}

func isSubtree(root *TreeNode, subRoot *TreeNode) bool {
    if subRoot == nil {
        return true // 空は常に部分木
    }
    if root == nil {
        return false
    }
    // このノードを起点に一致するか試す
    if isSameTree(root, subRoot) {
        return true
    }
    // 左右のどこかにあればよい
    if isSubtree(root.Left, subRoot) {
        return true
    }
    if isSubtree(root.Right, subRoot) {
        return true
    }
    return false
}`,
  },
  run,
  cases: [
    { label: '部分木あり', input: '3, 4, 5, 1, 2\n4, 1, 2', expect: 'true' },
    { label: '途中まで同じ', input: '3, 4, 5, 1, 2, null, null, null, null, 0\n4, 1, 2', expect: 'false' },
    { label: '一致しない', input: '1, 2, 3\n2, 3', expect: 'false' },
  ],
  related: ['same-tree', 'maximum-depth-of-binary-tree'],
};
