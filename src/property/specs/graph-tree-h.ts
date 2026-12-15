import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, assertUnorderedEqual, letters, mapToText } from '../helpers';

interface Node {
  value: number;
  left: Node | null;
  right: Node | null;
}

/** レベル順配列（ヒープ添字 i の子が 2i+1, 2i+2）に直す。末尾の null は詰める。 */
function toHeapArray(root: Node | null): (number | null)[] {
  const out: (number | null)[] = [];
  const place = (node: Node | null, index: number) => {
    if (!node) return;
    while (out.length <= index) out.push(null);
    out[index] = node.value;
    place(node.left, index * 2 + 1);
    place(node.right, index * 2 + 2);
  };
  place(root, 0);
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}

function toText(values: (number | null)[]): string {
  return values.map((value) => (value === null ? 'null' : String(value))).join(', ');
}

/** 教材の構築済みの木の出力（キューによるレベル順、末尾の null は詰める）。 */
function toBfsArray(root: Node | null): (number | null)[] {
  if (!root) return [];
  const out: (number | null)[] = [];
  const queue: (Node | null)[] = [root];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (!current) {
      out.push(null);
      continue;
    }
    out.push(current.value);
    queue.push(current.left, current.right);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}

function insertBst(root: Node | null, value: number): Node {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) root.left = insertBst(root.left, value);
  else if (value > root.value) root.right = insertBst(root.right, value);
  return root;
}

function buildBst(values: readonly number[]): Node {
  let root: Node | null = null;
  for (const value of values) root = insertBst(root, value);
  return root!;
}

const bstValues: fc.Arbitrary<number[]> = fc.uniqueArray(fc.integer({ min: 0, max: 30 }), {
  minLength: 1,
  maxLength: 10,
});

const kthRaw: fc.Arbitrary<string> = bstValues.chain((values) =>
  fc.integer({ min: 1, max: values.length }).map((k) => `${toText(toHeapArray(buildBst(values)))} | ${k}`),
);

const lcaRaw: fc.Arbitrary<string> = fc
  .uniqueArray(fc.integer({ min: 0, max: 30 }), { minLength: 2, maxLength: 10 })
  .chain((values) => {
  const pairs: [number, number][] = [];
  for (const p of values) {
    for (const q of values) {
      if (p !== q) pairs.push([p, q]);
    }
  }
    return fc.constantFrom(...pairs).map(
      ([p, q]) => `${toText(toHeapArray(buildBst(values)))} | ${p}, ${q}`,
    );
  });

/** 値と形をランダムに持つ木を作る（ヒープ添字へ展開できる形）。 */
function arbitraryTree(nodeCount: fc.Arbitrary<number>, valueArb: fc.Arbitrary<number>): fc.Arbitrary<Node | null> {
  return nodeCount.chain((size) => buildShape(size, valueArb));
}

function buildShape(size: number, valueArb: fc.Arbitrary<number>): fc.Arbitrary<Node | null> {
  if (size <= 0) return fc.constant(null);
  const leftSizes = Array.from({ length: size }, (_, leftSize) => leftSize);
  return fc.tuple(valueArb, fc.constantFrom(...leftSizes)).chain(([value, leftSize]) => {
    const rightSize = size - 1 - leftSize;
    return fc
      .tuple(buildShape(leftSize, valueArb), buildShape(rightSize, valueArb))
      .map(([left, right]) => ({ value, left, right }));
  });
}

const shapeRaw = (values: fc.Arbitrary<number>): fc.Arbitrary<string> =>
  arbitraryTree(fc.integer({ min: 1, max: 10 }), values).map((tree) => toText(toHeapArray(tree)));

function treeValues(node: Node | null, out: number[] = []): number[] {
  if (!node) return out;
  out.push(node.value);
  treeValues(node.left, out);
  treeValues(node.right, out);
  return out;
}

function rebuild(preorder: readonly number[], inorder: readonly number[]): Node | null {
  if (preorder.length === 0) return null;
  const rootValue = preorder[0];
  const split = inorder.indexOf(rootValue);
  return {
    value: rootValue,
    left: rebuild(preorder.slice(1, 1 + split), inorder.slice(0, split)),
    right: rebuild(preorder.slice(1 + split), inorder.slice(split + 1)),
  };
}

const constructRaw: fc.Arbitrary<string> = fc
  .uniqueArray(fc.integer({ min: -50, max: 50 }), { minLength: 1, maxLength: 10 })
  .chain((values) =>
    arbitraryTree(fc.constant(values.length), fc.constant(0)).map((shape) => {
      const preorder: number[] = [];
      const inorder: number[] = [];
      let next = 0;
      const walk = (node: Node | null) => {
        if (!node) return;
        node.value = values[next];
        next += 1;
        preorder.push(node.value);
        walk(node.left);
        inorder.push(node.value);
        walk(node.right);
      };
      walk(shape);
      return `${preorder.join(', ')}\n${inorder.join(', ')}`;
    }),
  );

const treePathRaw = shapeRaw(fc.integer({ min: -10, max: 10 }));

const allNegativeTreeRaw: fc.Arbitrary<string> = arbitraryTree(
  fc.integer({ min: 1, max: 8 }),
  fc.integer({ min: -10, max: -1 }),
).map((tree) => toText(toHeapArray(tree)));

function maxPathBrute(node: Node | null): number {
  let best = -Infinity;
  const gain = (current: Node | null): number => {
    if (!current) return 0;
    const left = Math.max(0, gain(current.left));
    const right = Math.max(0, gain(current.right));
    best = Math.max(best, current.value + left + right);
    return current.value + Math.max(left, right);
  };
  gain(node);
  return best === -Infinity ? 0 : best;
}

function bstKth(node: Node, k: number): number {
  const sorted = treeValues(node).sort((a, b) => a - b);
  return sorted[k - 1];
}

function bstLca(node: Node, p: number, q: number): number {
  let current: Node | null = node;
  while (current) {
    if (p < current.value && q < current.value) current = current.left;
    else if (p > current.value && q > current.value) current = current.right;
    else return current.value;
  }
  return -1;
}

const addSearchOps: fc.Arbitrary<string[]> = fc.array(
  fc.oneof(
    fc
      .array(fc.constantFrom('a', 'b', 'c', 'd'), { minLength: 1, maxLength: 4 })
      .map((chars) => `addWord ${chars.join('')}`),
    fc
      .array(fc.constantFrom('a', 'b', 'c', 'd', '.'), { minLength: 1, maxLength: 4 })
      .map((chars) => `search ${chars.join('')}`),
  ),
  { minLength: 1, maxLength: 12 },
);

const boardRaw: fc.Arbitrary<string> = fc
  .integer({ min: 1, max: 3 })
  .chain((rows) =>
    fc
      .integer({ min: 1, max: 3 })
      .chain((cols) =>
        fc
          .tuple(
            fc.array(fc.array(fc.constantFrom('a', 'b', 'c', 'd'), { minLength: cols, maxLength: cols }), {
              minLength: rows,
              maxLength: rows,
            }),
            fc.array(letters('abcd', 3).filter((word) => word.length > 0), { minLength: 1, maxLength: 4 }),
          )
          .map(([grid, words]) => {
            const lines = grid.map((row) => row.join(' '));
            lines.push(words.join(' '));
            return lines.join('\n');
          }),
      ),
  );

function findWordsBrute(board: string[][], words: readonly string[]): string[] {
  const rows = board.length;
  const cols = board[0].length;
  const result: string[] = [];
  const exists = (word: string): boolean => {
    const seen = new Set<string>();
    const walk = (r: number, c: number, index: number): boolean => {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
      if (board[r][c] !== word[index]) return false;
      const key = `${r},${c}`;
      if (seen.has(key)) return false;
      if (index === word.length - 1) return true;
      seen.add(key);
      const next =
        walk(r + 1, c, index + 1) ||
        walk(r - 1, c, index + 1) ||
        walk(r, c + 1, index + 1) ||
        walk(r, c - 1, index + 1);
      seen.delete(key);
      return next;
    };
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (walk(r, c, 0)) return true;
      }
    }
    return false;
  };
  for (const word of new Set(words)) {
    if (exists(word)) result.push(word);
  }
  return result;
}

function patternMatches(word: string, pattern: string): boolean {
  if (word.length !== pattern.length) return false;
  for (let i = 0; i < word.length; i += 1) {
    if (pattern[i] !== '.' && pattern[i] !== word[i]) return false;
  }
  return true;
}

export const graphTreeH: PropertySpec[] = [
  {
    id: 'kth-smallest-element-in-a-bst',
    property: 'BST の k 番目に小さい値は木の全値を昇順に並べた k 番目と一致する',
    raw: kthRaw,
    check: ({ raw, actual }) => {
      const [treePart, kPart] = raw.split('|');
      const k = Number(kPart.trim());
      const root = buildBst(treePart.split(',').map((token) => Number(token.trim())).filter(Number.isFinite));
      assertEqual(actual, bstKth(root, k), 'k 番目に小さい値');
    },
  },
  {
    id: 'construct-binary-tree-from-preorder-and-inorder-traversal',
    property: '先行順と中間順から一意に決まる木のレベル順表現が再構築と一致する',
    raw: constructRaw,
    check: ({ raw, actual }) => {
      const [preLine, inLine] = raw.split('\n');
      const preorder = preLine.split(',').map((token) => Number(token.trim()));
      const inorder = inLine.split(',').map((token) => Number(token.trim()));
      const rebuilt = rebuild(preorder, inorder);
      const expected = toBfsArray(rebuilt);
      const actualValues = Array.isArray(actual) ? actual : [];
      assertEqual(actualValues, expected, '再構築した木のレベル順');
    },
  },
  {
    id: 'binary-tree-maximum-path-sum',
    property: '任意の頂点を始点終点とする経路の最大和はすべての経路を総当たりした結果と一致する（全負の木も含む）',
    raw: fc.oneof({ arbitrary: treePathRaw, weight: 3 }, { arbitrary: allNegativeTreeRaw, weight: 1 }),
    check: ({ raw, actual }) => {
      const tokens = raw.split(',').map((token) => token.trim());
      const values = tokens.map((token) => (token === 'null' ? null : Number(token)));
      const toNode = (index: number): Node | null => {
        if (index >= values.length || values[index] === null) return null;
        return { value: values[index]!, left: toNode(index * 2 + 1), right: toNode(index * 2 + 2) };
      };
      const root = toNode(0);
      assertEqual(actual, maxPathBrute(root), '最大経路和');
    },
  },
  {
    id: 'serialize-deserialize-tree',
    property: '直列化して復元した木のレベル順表現は元の木のレベル順表現と等しい',
    raw: shapeRaw(fc.integer({ min: -9, max: 9 })),
    parseOutput: (output) => {
      const parts = output.trim().split(/\s+/).filter(Boolean);
      while (parts.length > 0 && parts[parts.length - 1] === 'null') parts.pop();
      return parts.join(' ');
    },
    check: ({ raw, actual }) => {
      const values = raw.split(',').map((token) => (token.trim() === 'null' ? null : Number(token.trim())));
      const out: string[] = [];
      const queue: number[] = [0];
      while (queue.length > 0) {
        const index = queue.shift()!;
        const value = index < values.length ? values[index] : null;
        if (value === null) {
          out.push('null');
        } else {
          out.push(String(value));
          queue.push(index * 2 + 1, index * 2 + 2);
        }
      }
      while (out.length > 0 && out[out.length - 1] === 'null') out.pop();
      assertEqual(actual, out.join(' '), '復元した木のレベル順');
    },
  },
  {
    id: 'design-add-and-search-words-data-structure',
    property: 'ワイルドカード検索の結果列は登録済み単語を全走査した判定と一致する',
    raw: mapToText(addSearchOps, (ops) => ops.join('\n')),
    parseOutput: (output) =>
      output.trim() === '' ? [] : output.trim().split(/\s+/).map((token) => token === 'true'),
    check: ({ raw, actual }) => {
      const words = new Set<string>();
      const expected: boolean[] = [];
      for (const line of raw.split('\n')) {
        const [op, word] = line.split(' ');
        if (op === 'addWord') {
          words.add(word);
        } else {
          expected.push([...words].some((candidate) => patternMatches(candidate, word)));
        }
      }
      assertEqual(actual, expected, '検索結果の列');
    },
  },
  {
    id: 'word-search-ii',
    property: '見つかる単語の集合は各単語を独立に全マスから探索した結果と一致する',
    raw: boardRaw,
    check: ({ raw, actual }) => {
      const lines = raw.split('\n');
      const board = lines.slice(0, -1).map((line) => line.split(' '));
      const words = lines[lines.length - 1].split(' ');
      const expected = findWordsBrute(board, words);
      const actualWords = Array.isArray(actual) ? actual : [];
      assertUnorderedEqual(actualWords, expected, '見つかった単語');
    },
  },
  {
    id: 'bst-lca',
    property: 'BST の 2 値の LCA は根から BST の大小関係で下降した到達点と一致する',
    raw: lcaRaw,
    check: ({ raw, actual }) => {
      const [treePart, queryPart] = raw.split('|');
      const [p, q] = queryPart.split(',').map((token) => Number(token.trim()));
      const root = buildBst(treePart.split(',').map((token) => Number(token.trim())).filter(Number.isFinite));
      assertEqual(actual, bstLca(root, p, q), 'LCA');
      assertTrue(actual === p || actual === q || treeValues(root).includes(actual as number), 'LCA は木の頂点');
    },
  },
];
