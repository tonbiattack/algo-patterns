import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function lowestCommonAncestor(root: TreeNode, p: number, q: number): TreeNode {
  let node: TreeNode | null = root;
  while (node !== null) {
    if (p < node.val && q < node.val) {
      node = node.left; // 両方とも小さい → 左へ
    } else if (p > node.val && q > node.val) {
      node = node.right; // 両方とも大きい → 右へ
    } else {
      return node; // 分岐点 = 最小共通祖先
    }
  }
  return root;
}`;

const CODE_PY = `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def lowest_common_ancestor(root, p, q):
    node = root
    while node is not None:
        if p < node.val and q < node.val:
            node = node.left  # 両方とも小さい → 左へ
        elif p > node.val and q > node.val:
            node = node.right  # 両方とも大きい → 右へ
        else:
            return node  # 分岐点 = 最小共通祖先
    return root`;

const CODE_GO = `type TreeNode struct {
    Val   int
    Left  *TreeNode
    Right *TreeNode
}

func lowestCommonAncestor(root, p, q *TreeNode) *TreeNode {
    node := root
    for node != nil {
        if p.Val < node.Val && q.Val < node.Val {
            node = node.Left // 両方とも小さい → 左へ
        } else if p.Val > node.Val && q.Val > node.Val {
            node = node.Right // 両方とも大きい → 右へ
        } else {
            return node // 分岐点 = 最小共通祖先
        }
    }
    return root
}`;

function run(raw: string): Trace {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「レベル順配列 | p, q」の形式です（例: 6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 8）。');
  }
  const values = parseLevelOrder(parts[0]);
  const [p, q] = parseNumberList(parts[1], { min: 2, max: 2, name: 'p, q' });
  if (p === q) throw new InputError('p と q は異なる値にしてください。');

  const present = new Set<number>();
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (value === null) continue;
    if (present.has(value)) throw new InputError(`値 ${value} が重複しています。二分探索木の値は一意にしてください。`);
    present.add(value);
    const left = values[2 * i + 1];
    const right = values[2 * i + 2];
    if (left !== undefined && left !== null && left >= value) {
      throw new InputError(`左の子 ${left} は親 ${value} より小さくしてください（レベル順配列が BST になっていません）。`);
    }
    if (right !== undefined && right !== null && right <= value) {
      throw new InputError(`右の子 ${right} は親 ${value} より大きくしてください（レベル順配列が BST になっていません）。`);
    }
  }
  for (const target of [p, q]) {
    if (!present.has(target)) throw new InputError(`値 ${target} は木の中にありません。`);
  }

  const has = (i: number) => i < values.length && values[i] !== null;
  const val = (i: number) => values[i] as number;
  const path: number[] = [];

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted'> = {};
    for (let i = 0; i < values.length; i++) {
      if (values[i] === null) continue;
      tones[`n${i}`] = path.includes(i) ? 'done' : 'muted';
    }
    if (current !== null) tones[`n${current}`] = 'active';
    return {
      tree: buildTree(values, {
        label: '二分探索木',
        tones,
        width: 520,
        height: 280,
      }),
    };
  };

  const t = new TraceBuilder();
  let i = 0;
  path.push(0);
  t.push(4, `根 ${val(0)} から探索を始める。p = ${p}, q = ${q}。`, frame(0), {
    vars: vars(['node', String(val(0)), 'active'], ['p', p], ['q', q]),
  });

  while (has(i)) {
    const v = val(i);
    if (p < v && q < v) {
      const next = 2 * i + 1;
      if (!has(next)) throw new InputError(`左へ進みましたが、値 ${Math.min(p, q)} は木の中にありません。`);
      path.push(next);
      i = next;
      t.push(6, `p = ${p} も q = ${q} も ${v} より小さい。左の子 ${val(i)} へ進む。`, frame(i), {
        vars: vars(['node', String(v)], ['移動', `左 → ${val(i)}`, 'active']),
      });
    } else if (p > v && q > v) {
      const next = 2 * i + 2;
      if (!has(next)) throw new InputError(`右へ進みましたが、値 ${Math.max(p, q)} は木の中にありません。`);
      path.push(next);
      i = next;
      t.push(8, `p = ${p} も q = ${q} も ${v} より大きい。右の子 ${val(i)} へ進む。`, frame(i), {
        vars: vars(['node', String(v)], ['移動', `右 → ${val(i)}`, 'active']),
      });
    } else {
      t.push(11, `p = ${p} と q = ${q} が ${v} の左右に分かれた（または一方が ${v}）。${v} が最小共通祖先。`, frame(i), {
        vars: vars(['node', String(v)], ['答え', String(v), 'done']),
      });
      return t.done(String(v));
    }
  }
  throw new InputError('共通祖先を見つけられませんでした。木と p, q を確認してください。');
}

export const bstLca: Lesson = {
  id: 'bst-lca',
  plate: 198,
  title: '二分探索木の最小共通祖先',
  pattern: '値の比較で降下 — BST の分岐点',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '両方とも小さければ左、両方とも大きければ右へ降り、分かれたノードが最小共通祖先。',
  tags: ['木', '二分探索木', 'BST', 'LCA'],
  problem:
    '二分探索木の根と、木の中にある 2 つの値 p, q が与えられる。p と q の両方を子孫に持つ最も深いノード（最小共通祖先）を求めよ。\n\n入力は BST をレベル順に並べた配列と、p, q を「|」で区切って与える。',
  inputSpec:
    'BST のレベル順配列を「|」で区切り、その後ろに p, q を書く。空きは null。例: 6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 8',
  outputSpec: '最小共通祖先の値を返す（例: 6）。',
  constraints: ['1 ≤ ノード数 ≤ 15', '値は一意な整数', 'p ≠ q、p と q は木の中に存在する'],
  applicability: [
    '対象が二分探索木で、祖先を値の大小だけで決められる。',
    '2 つのノードの位置関係（分岐点）を O(h) で知りたい。',
    '木の高さ h に対してメモリを使わずに降下したい。',
  ],
  counterexamples: [
    '一般の二分木では左右の大小関係が保証されないため、この降下は使えない（親をたどるか、根からの経路を比較する）。',
    'BST でも値の重複があると「小さい・大きい」の判定が壊れる。',
  ],
  insight:
    'BST では、あるノードより小さい値は必ず左部分木、大きい値は必ず右部分木にある。p と q が同じ側にあれば両方はその部分木の中にあり、LCA はさらに下にある。分かれたノードが最初の共通祖先になる。',
  pitfalls: [
    'p または q がノード自身と等しい場合も「分かれた」とみなす（それ以上降りない）。',
    '「両方とも小さい」を「どちらかが小さい」と誤ると、大きい側の値を見失って降りすぎる。',
    'BST でない木に適用すると、共通祖先でないノードを返すことがある。',
  ],
  complexity: { time: 'O(h)', space: 'O(1)', note: 'h は木の高さ。各段で 1 回比較するだけで、追加メモリを使わない。' },
  defaultInput: '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 8',
  presets: [
    { label: '基本', input: '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 8' },
    { label: '近い祖先', input: '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 4' },
    { label: '小さい木', input: '2, 1, 3 | 1, 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 8', expect: '6' },
    { label: '近い祖先', input: '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5 | 2, 4', expect: '2' },
    { label: '小さい木', input: '2, 1, 3 | 1, 3', expect: '2' },
  ],
  related: ['lca', 'tree-dfs', 'validate-binary-search-tree'],
};
