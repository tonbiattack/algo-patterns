/**
 * 木（TreeNode）を引数・戻り値に取る教材のアダプタ。
 *
 * 入力は `3, 9, 20, null, null, 15, 7` のようなレベル順の配列。
 * ツリーは `{ val, left, right }` の入れ子として組み立てる。TypeScript はそのまま、
 * Python はランナーが SimpleNamespace に変換し、Go はリフレクションで *TreeNode にする。
 */

const nums = (raw) =>
  raw.trim() === ''
    ? []
    : raw
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);

/** レベル順の配列から木を組み立てる。`null` は空の子。 */
export function buildTree(values) {
  if (values.length === 0 || values[0] === null || Number.isNaN(values[0])) return null;
  const root = { val: values[0], left: null, right: null };
  const queue = [root];
  let index = 1;
  while (queue.length > 0 && index < values.length) {
    const node = queue.shift();
    const left = values[index++];
    if (left !== null && !Number.isNaN(left)) {
      node.left = { val: left, left: null, right: null };
      queue.push(node.left);
    }
    if (index >= values.length) break;
    const right = values[index++];
    if (right !== null && !Number.isNaN(right)) {
      node.right = { val: right, left: null, right: null };
      queue.push(node.right);
    }
  }
  return root;
}

const field = (node, name, fallback) => node?.[name] ?? node?.[fallback] ?? null;

/** 木をレベル順の配列へ戻す（末尾の null は落とす）。 */
export function treeToArray(node) {
  if (!node) return [];
  const out = [];
  const queue = [node];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) {
      out.push(null);
      continue;
    }
    out.push(current.val ?? current.Val);
    queue.push(field(current, 'left', 'Left'));
    queue.push(field(current, 'right', 'Right'));
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}

/** `3, 9, 20, null` 形式の文字列をレベル順配列にする。 */
const levelOf = (raw) =>
  raw
    .split(/[\s,]+/)
    .map((token) => (token === 'null' || token === '' ? null : Number(token)))
    .filter((value) => value === null || !Number.isNaN(value));
const tree = (raw) => buildTree(levelOf(raw));
const bool = (output) => output.trim() === 'true';
const sortPairs = (list) => [...list].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

/** `1 2 3 null null 4 5` 形式のシリアライズ文字列を比較しやすい形にそろえる。 */
const tokensOf = (output) =>
  output
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => (token === 'null' ? null : Number(token)));

export default {
  'tree-dfs': {
    fn: 'preorder',
    args: (raw) => [tree(raw)],
    expect: (output) => nums(output),
  },
  'tree-level-order': {
    fn: 'levelOrder',
    args: (raw) => [tree(raw)],
    expect: (output) =>
      output
        .split('/')
        .map((row) => nums(row))
        .filter((row) => row.length > 0),
  },
  'invert-binary-tree': {
    fn: 'invertTree',
    args: (raw) => [tree(raw)],
    expect: (output) => tokensOf(output),
    normalize: treeToArray,
  },
  'maximum-depth-of-binary-tree': {
    fn: 'maxDepth',
    args: (raw) => [tree(raw)],
    expect: (output) => Number(output),
  },
  'balanced-binary-tree': {
    fn: 'isBalanced',
    args: (raw) => [tree(raw)],
    expect: bool,
  },
  'same-tree': {
    fn: 'isSameTree',
    args: (raw) => raw.split('\n').map((line) => tree(line)),
    expect: bool,
  },
  'subtree-of-another-tree': {
    fn: 'isSubtree',
    args: (raw) => raw.split('\n').map((line) => tree(line)),
    expect: bool,
  },
  'binary-tree-right-side-view': {
    fn: 'rightSideView',
    args: (raw) => [tree(raw)],
    expect: (output) => nums(output),
  },
  'count-good-nodes-in-binary-tree': {
    fn: 'goodNodes',
    args: (raw) => [tree(raw)],
    expect: (output) => Number(output),
  },
  'validate-binary-search-tree': {
    fn: 'isValidBST',
    args: (raw) => [tree(raw)],
    expect: bool,
  },
  'kth-smallest-element-in-a-bst': {
    fn: 'kthSmallest',
    args: (raw) => {
      const [values, k] = raw.split('|');
      return [tree(values), Number(k)];
    },
    expect: (output) => Number(output),
  },
  'construct-binary-tree-from-preorder-and-inorder-traversal': {
    fn: 'buildTree',
    args: (raw) => raw.split('\n').map((line) => nums(line)),
    expect: (output) => tokensOf(output),
    normalize: treeToArray,
  },
  'binary-tree-maximum-path-sum': {
    fn: 'maxPathSum',
    args: (raw) => [tree(raw)],
    expect: (output) => Number(output),
  },
  'bst-lca': {
    fn: 'lowestCommonAncestor',
    args: (raw) => {
      const [values, query] = raw.split('|');
      const [p, q] = query.split(',').map(Number);
      return [tree(values), p, q];
    },
    expect: (output) => Number(output),
    normalize: (node) => node?.val ?? node?.Val ?? null,
  },
};


