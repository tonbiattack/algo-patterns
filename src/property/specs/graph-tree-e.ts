import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, mapToText } from '../helpers';

interface Node {
  val: number;
  left: Node | null;
  right: Node | null;
}

/**
 * 教材の木入力（レベル順配列）をヒープ添字方式で木に組み立てる。
 * 教材のトレースは `left = 2i+1, right = 2i+2` の添字で木を扱っているため、
 * 生成する入力は null を含まない完全な配列に限定している。
 */
function heapTree(tokens: ReadonlyArray<number | null>, index = 0): Node | null {
  if (index >= tokens.length) return null;
  const value = tokens[index];
  if (value === null) return null;
  return { val: value, left: heapTree(tokens, index * 2 + 1), right: heapTree(tokens, index * 2 + 2) };
}

function tokensOf(raw: string): Array<number | null> {
  return raw
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => (token === 'null' ? null : Number(token)));
}

function treeOf(raw: string): Node | null {
  return heapTree(tokensOf(raw));
}

/** 木をレベル順の空白区切り文字列にする（末尾の null は省く）。 */
function serialize(root: Node | null): string {
  if (!root) return '';
  const out: Array<number | null> = [];
  const queue: Array<Node | null> = [root];
  while (queue.length > 0) {
    const node = queue.shift() ?? null;
    if (!node) {
      out.push(null);
      continue;
    }
    out.push(node.val);
    queue.push(node.left);
    queue.push(node.right);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out.map((value) => (value === null ? 'null' : String(value))).join(' ');
}

function height(node: Node | null): number {
  if (!node) return 0;
  return 1 + Math.max(height(node.left), height(node.right));
}

function isBalancedRef(node: Node | null): boolean {
  if (!node) return true;
  if (Math.abs(height(node.left) - height(node.right)) > 1) return false;
  return isBalancedRef(node.left) && isBalancedRef(node.right);
}

function sameTreeRef(a: Node | null, b: Node | null): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.val === b.val && sameTreeRef(a.left, b.left) && sameTreeRef(a.right, b.right);
}

function isSubtreeRef(root: Node | null, sub: Node | null): boolean {
  if (!sub) return true;
  if (!root) return false;
  if (sameTreeRef(root, sub)) return true;
  return isSubtreeRef(root.left, sub) || isSubtreeRef(root.right, sub);
}

function rightSideViewRef(node: Node | null): number[] {
  if (!node) return [];
  const result: number[] = [];
  let level: Node[] = [node];
  while (level.length > 0) {
    result.push(level[level.length - 1].val);
    const next: Node[] = [];
    for (const current of level) {
      if (current.left) next.push(current.left);
      if (current.right) next.push(current.right);
    }
    level = next;
  }
  return result;
}

function goodNodesRef(node: Node | null, maxSoFar = -Infinity): number {
  if (!node) return 0;
  const good = node.val >= maxSoFar ? 1 : 0;
  const nextMax = Math.max(maxSoFar, node.val);
  return good + goodNodesRef(node.left, nextMax) + goodNodesRef(node.right, nextMax);
}

function inorderValues(node: Node | null, out: number[] = []): number[] {
  if (!node) return out;
  inorderValues(node.left, out);
  out.push(node.val);
  inorderValues(node.right, out);
  return out;
}

function isValidBstRef(node: Node | null): boolean {
  const values = inorderValues(node);
  for (let i = 1; i < values.length; i += 1) {
    if (values[i - 1] >= values[i]) return false;
  }
  return true;
}

function invertRef(node: Node | null): Node | null {
  if (!node) return null;
  return { val: node.val, left: invertRef(node.right), right: invertRef(node.left) };
}

function collectNodes(node: Node | null, out: Node[] = []): Node[] {
  if (!node) return out;
  out.push(node);
  collectNodes(node.left, out);
  collectNodes(node.right, out);
  return out;
}

/** null を含まない（完全な）レベル順配列。教材のヒープ添字方式と BFS 展開が一致する。 */
const treeInput: fc.Arbitrary<string> = mapToText(
  fc.array(fc.integer({ min: -5, max: 9 }), { minLength: 1, maxLength: 9 }),
  (values) => values.join(' '),
);

const treePairInput: fc.Arbitrary<string> = fc.oneof(
  fc.tuple(treeInput, treeInput).map(([left, right]) => `${left}\n${right}`),
  treeInput.map((input) => `${input}\n${input}`),
);

const subtreeInput: fc.Arbitrary<string> = fc.oneof(
  fc.tuple(treeInput, treeInput).map(([root, sub]) => `${root}\n${sub}`),
  fc
    .tuple(treeInput, fc.integer({ min: 0, max: 100 }))
    .chain(([rootRaw, pick]) => {
      const root = treeOf(rootRaw);
      const nodes = collectNodes(root);
      const chosen = nodes.length > 0 ? nodes[pick % nodes.length] : null;
      const subRaw = chosen ? serialize(chosen) : rootRaw;
      return fc.constant(`${rootRaw}\n${subRaw}`);
    }),
);

export const graphTreeE: PropertySpec[] = [
  {
    id: 'invert-binary-tree',
    property: '左右を反転した木は参照実装の反転結果と木として一致する',
    raw: treeInput,
    parseOutput: (output) => tokensOf(output),
    check: ({ raw, actual }) => {
      const expected = invertRef(treeOf(raw));
      const actualTree = heapTree(actual as Array<number | null>);
      assertEqual(serialize(actualTree), serialize(expected), '反転した木');
    },
  },
  {
    id: 'maximum-depth-of-binary-tree',
    property: '木の高さは葉までの最長経路のノード数と一致',
    raw: treeInput,
    check: ({ raw, actual }) => {
      assertEqual(actual, height(treeOf(raw)), '最大深さ');
    },
  },
  {
    id: 'balanced-binary-tree',
    property: '全ノードで左右の高さの差が 1 以下であることと同値',
    raw: treeInput,
    check: ({ raw, actual }) => {
      assertEqual(actual, isBalancedRef(treeOf(raw)), '平衡か');
    },
  },
  {
    id: 'same-tree',
    property: '2 本の木が構造と値の両方で同じであることと同値',
    raw: treePairInput,
    check: ({ raw, actual }) => {
      const [lineA, lineB] = raw.split('\n');
      assertEqual(actual, sameTreeRef(treeOf(lineA), treeOf(lineB)), '同じ木か');
    },
  },
  {
    id: 'subtree-of-another-tree',
    property: 'あるノード以下の部分木が sub と一致するかと同値',
    raw: subtreeInput,
    check: ({ raw, actual }) => {
      const [lineA, lineB] = raw.split('\n');
      assertEqual(actual, isSubtreeRef(treeOf(lineA), treeOf(lineB)), '部分木か');
    },
  },
  {
    id: 'binary-tree-right-side-view',
    property: '各深さの最も右のノードの値を上から順に返す',
    raw: treeInput,
    check: ({ raw, actual }) => {
      assertEqual(actual, rightSideViewRef(treeOf(raw)), '右側から見える値');
    },
  },
  {
    id: 'count-good-nodes-in-binary-tree',
    property: '根から自分までの経路で値が最大（以上）のノード数と一致',
    raw: treeInput,
    check: ({ raw, actual }) => {
      assertEqual(actual, goodNodesRef(treeOf(raw)), '良好ノードの数');
    },
  },
  {
    id: 'validate-binary-search-tree',
    property: '二分探索木の定義（左部分木 < 根 < 右部分木）と同値',
    raw: treeInput,
    check: ({ raw, actual }) => {
      assertEqual(actual, isValidBstRef(treeOf(raw)), '二分探索木か');
    },
  },
];
