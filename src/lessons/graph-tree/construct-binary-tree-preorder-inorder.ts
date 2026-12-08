import type { Lesson } from '../../engine/lesson';
import { buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { preorder: number[]; inorder: number[] } {
  const lines = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (lines.length !== 2) {
    throw new InputError('入力は2行です。1行目に preorder、2行目に inorder を入力してください。');
  }
  const preorder = parseNumberList(lines[0], { name: 'preorder', min: 1, max: 15 });
  const inorder = parseNumberList(lines[1], { name: 'inorder', min: 1, max: 15 });
  if (preorder.length !== inorder.length) {
    throw new InputError('preorder と inorder の長さを揃えてください。');
  }
  const s1 = [...preorder].sort((a, b) => a - b).join(',');
  const s2 = [...inorder].sort((a, b) => a - b).join(',');
  if (s1 !== s2) throw new InputError('preorder と inorder は同じ値の集合である必要があります。');
  if (new Set(preorder).size !== preorder.length) throw new InputError('値の重複は扱えません（この教材では一意を想定）。');
  return { preorder, inorder };
}

type Node = { val: number; left: Node | null; right: Node | null };

function toLevelOrder(root: Node | null): (number | null)[] {
  if (!root) return [];
  const out: (number | null)[] = [];
  const q: (Node | null)[] = [root];
  while (q.length > 0) {
    const n = q.shift()!;
    if (!n) { out.push(null); continue; }
    out.push(n.val);
    q.push(n.left);
    q.push(n.right);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}

function run(raw: string): Trace {
  const { preorder, inorder } = parse(raw);
  const t = new TraceBuilder();
  const index = new Map<number, number>();
  inorder.forEach((v, i) => index.set(v, i));
  let preIdx = 0;

  // We'll record snapshots as level-order arrays for the partially built tree.
  let root: Node | null = null;

  const snapshot = () => toLevelOrder(root);

  t.push(3, 'preorder の先頭は常に（部分木の）根。inorder で根の位置を探すと左右に分割できる。', {
    arrays: [
      { kind: 'array', label: 'preorder', values: preorder.slice() },
      { kind: 'array', label: 'inorder', values: inorder.slice() },
    ],
  }, {
    vars: vars(['preIdx', 0]),
  });

  const build = (left: number, right: number, depth: number): Node | null => {
    if (left > right) return null;
    const rootVal = preorder[preIdx++];
    const mid = index.get(rootVal)!;
    const node: Node = { val: rootVal, left: null, right: null };

    t.push(6, `preorder[${preIdx - 1}]=${rootVal} を根にする。inorder の位置は ${mid}（範囲 ${left}..${right}）。`, {
      arrays: [
        { kind: 'array', label: 'preorder', values: preorder.slice(), pointers: [{ index: preIdx - 1, label: 'pre', tone: 'active' }] },
        { kind: 'array', label: 'inorder', values: inorder.slice(), ranges: [{ from: left, to: right, label: '範囲', tone: 'compare' }], pointers: [{ index: mid, label: 'root', tone: 'active' }] },
      ],
      tree: buildTree(snapshot().length ? snapshot() : [rootVal], { label: '構築中の木', tones: {}, badges: {}, width: 520, height: 280 }),
    }, {
      vars: vars(['rootVal', rootVal, 'active'], ['mid', mid], ['left', left], ['right', right]),
    });

    t.push(10, `左側 [${left}..${mid - 1}] を左部分木として再帰構築する。`, {
      arrays: [
        { kind: 'array', label: 'inorder（左範囲）', values: inorder.slice(), ranges: left <= mid - 1 ? [{ from: left, to: mid - 1, label: '左', tone: 'active' }] : [] },
      ],
    }, {
      vars: vars(['rootVal', rootVal], ['左範囲', left <= mid - 1 ? `${left}..${mid - 1}` : '空']),
    });

    node.left = build(left, mid - 1, depth + 1);

    t.push(13, `右側 [${mid + 1}..${right}] を右部分木として再帰構築する。`, {
      arrays: [
        { kind: 'array', label: 'inorder（右範囲）', values: inorder.slice(), ranges: mid + 1 <= right ? [{ from: mid + 1, to: right, label: '右', tone: 'active' }] : [] },
      ],
    }, {
      vars: vars(['rootVal', rootVal], ['右範囲', mid + 1 <= right ? `${mid + 1}..${right}` : '空']),
    });

    node.right = build(mid + 1, right, depth + 1);

    // attach to root snapshot for display by rebuilding from root ref
    if (depth === 0) root = node;
    return node;
  };

  root = build(0, inorder.length - 1, 0);

  const outArr = toLevelOrder(root);
  const out = outArr.map((v) => (v === null ? 'null' : String(v))).join(',');

  t.push(16, `構築完了。レベル順は [${out}]。`, {
    tree: buildTree(outArr, { label: '完成した木', width: 520, height: 300 }),
  }, {
    vars: vars(['答え', out, 'done']),
  });

  return t.done(out);
}

const CODE_TS = `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  const index = new Map<number, number>();
  inorder.forEach((v, i) => index.set(v, i)); // 値 -> inorder位置
  let preIdx = 0; // preorder の現在位置

  const build = (left: number, right: number): TreeNode | null => {
    if (left > right) return null; // 空区間
    const rootVal = preorder[preIdx++]; // 根を確定
    const mid = index.get(rootVal)!; // inorder で分割
    const node: TreeNode = { val: rootVal, left: null, right: null };
    node.left = build(left, mid - 1); // 左部分木
    node.right = build(mid + 1, right); // 右部分木
    return node;
  };

  return build(0, inorder.length - 1);
}`;

const CODE_PY = `def build_tree(preorder, inorder):
    index = {v: i for i, v in enumerate(inorder)}  # 値 -> inorder位置
    pre_idx = 0  # preorder の現在位置

    def build(left, right):
        nonlocal pre_idx
        if left > right:
            return None  # 空区間
        root_val = preorder[pre_idx]  # 根を確定
        pre_idx += 1
        mid = index[root_val]  # inorder で分割
        node = TreeNode(root_val)
        node.left = build(left, mid - 1)  # 左部分木
        node.right = build(mid + 1, right)  # 右部分木
        return node

    return build(0, len(inorder) - 1)`;

const CODE_GO = `func buildTree(preorder []int, inorder []int) *TreeNode {
	index := map[int]int{}
	for i, v := range inorder { // 値 -> inorder位置
		index[v] = i
	}
	preIdx := 0 // preorder の現在位置

	var build func(int, int) *TreeNode
	build = func(left, right int) *TreeNode {
		if left > right {
			return nil // 空区間
		}
		rootVal := preorder[preIdx] // 根を確定
		preIdx++
		mid := index[rootVal] // inorder で分割
		node := &TreeNode{Val: rootVal}
		node.Left = build(left, mid-1)   // 左部分木
		node.Right = build(mid+1, right) // 右部分木
		return node
	}

	return build(0, len(inorder)-1)
}`;

export const constructBinaryTreePreorderInorder: Lesson = {
  id: 'construct-binary-tree-from-preorder-and-inorder-traversal',
  plate: 139,
  title: 'Construct Binary Tree from Preorder and Inorder Traversal',
  pattern: '根の位置で分割',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'preorder の先頭が根、inorder で根の位置が左右部分木の境界になる。範囲を絞って再帰構築する。',
  tags: ['二分木', '再帰', '分割統治', '配列'],
  problem:
    '二分木の preorder（前順）と inorder（中間順）の走査結果が与えられる。元の二分木を復元せよ。\n\n前順は「根→左→右」、中間順は「左→根→右」の順で訪問する。値はすべて一意とする。',
  inputSpec:
    '2行で入力する。1行目: preorder、2行目: inorder（カンマ区切り）。例:\n3,9,20,15,7\n9,3,15,20,7',
  outputSpec: '復元した木をレベル順配列（null 含む）で返す。例: 3,9,20,null,null,15,7',
  constraints: ['1 ≤ ノード数 ≤ 15', '値は一意の整数', 'preorder と inorder は同じ要素集合'],
  applicability: [
    '前順と中間順から一意に木を復元したい。',
    '根を決めると左右の要素集合が分割できる。',
    '分割統治で部分木を同じ形の問題に落とせる。',
  ],
  counterexamples: [
    '値に重複があると分割位置が一意に決まらない。',
    'preorder だけ、または inorder だけでは木は一意に決まらない（一般には）。',
    'BST の preorder だけなら別の復元法がある。',
  ],
  insight:
    'preorder の先頭は今見ている部分木の根。inorder では根の左が左部分木、右が右部分木なので、根の位置で配列を二分できる。inorder の値→index を Map にしておけば分割は O(1)。preorder を左から1回ずつ消費するだけで全ノードを配置できる。',
  pitfalls: [
    '左部分木を先に構築する（preorder は 根→左→右 の順で並ぶ）。',
    'inorder の index 参照を線形探索すると O(n^2) になる。Map で O(1) にする。',
    '空区間 (left > right) が基底条件。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各ノードを1回処理し、index Map を持つ。再帰スタックは O(h)。' },
  bruteForce: {
    name: '毎回 inorder を線形探索して分割',
    time: 'O(n^2)',
    space: 'O(n)',
    description: '根の位置を毎回探すと最悪 O(n^2)。値→index の Map を前計算すれば O(n) になる。',
  },
  defaultInput: '3,9,20,15,7\n9,3,15,20,7',
  presets: [
    { label: '基本', input: '3,9,20,15,7\n9,3,15,20,7' },
    { label: '一直線', input: '1,2,3\n3,2,1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '3,9,20,15,7\n9,3,15,20,7', expect: '3,9,20,null,null,15,7' },
    { label: '単一', input: '1\n1', expect: '1' },
    { label: '左偏り', input: '1,2,3\n3,2,1', expect: '1,2,null,3' },
  ],
  related: ['maximum-depth-of-binary-tree', 'tree-dfs'],
};
