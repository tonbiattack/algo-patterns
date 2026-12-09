import type { Lesson } from '../../engine/lesson';
import { arr, buildTree, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const input = parseLevelOrder(raw);
  const t = new TraceBuilder();

  const val = (i: number) => (i < input.length && input[i] !== null ? String(input[i]) : 'null');
  const has = (i: number) => i < input.length && input[i] !== null;

  const tones = (active: number | null, done: Set<number>, warn: number | null = null) => {
    const map: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
    for (let i = 0; i < input.length; i++) {
      if (!has(i)) continue;
      map[`n${i}`] = i === warn ? 'warn' : i === active ? 'active' : done.has(i) ? 'done' : 'muted';
    }
    return map;
  };

  let steps = 0;
  const emit = (line: number, note: string, active: number | null, done: Set<number>, varsList: [string, string][] = []) => {
    steps += 1;
    t.push(line, note, { tree: buildTree(input, { label: '元の木', tones: tones(active, done), width: 320, height: 220 }) }, {
      vars: vars(...varsList, ['ステップ', String(steps)]),
    });
  };

  // 前順で直列化する（null は '#'）。
  const tokens: string[] = [];
  const serialize = (i: number) => {
    if (!has(i)) {
      tokens.push('#');
      emit(6, `位置 ${i} は空。'#' を出力する。`, null, new Set([i]), [['出力', tokens.join(',')]]);
      return;
    }
    tokens.push(val(i));
    emit(5, `ノード ${val(i)} を前順の先頭に出力する。`, i, new Set(), [['出力', tokens.join(',')]]);
    serialize(2 * i + 1);
    serialize(2 * i + 2);
  };

  emit(1, `レベル順配列を読み取る。ノード数は ${input.filter((v) => v !== null).length}。`, 0, new Set(), [
    ['入力', input.map((v) => (v === null ? 'null' : String(v))).join(',')],
  ]);
  emit(4, '根から前順（自分 → 左 → 右）にたどり、値か # を並べる。', 0, new Set());
  serialize(0);

  const data = tokens.join(',');
  emit(9, `直列化の結果は "${data}"。この文字列だけで木の形が決まる。`, null, new Set(), [['直列化', data]]);

  // トークン列から木を再構築する。
  const rebuiltTokens: string[] = [];
  let pos = 0;
  const frameTokens = (active: number | null) =>
    arr(rebuiltTokens, {
      label: 'トークン列',
      marks: rebuiltTokens.map((_, i) => ({
        index: i,
        tone: i === active ? ('active' as const) : i < pos ? ('done' as const) : ('muted' as const),
      })),
      pointers: active !== null ? [ptr(active, `読み取り位置 ${active}`)] : [],
    });

  const deserialize = (): string => {
    const token = tokens[pos] ?? '#';
    const at = pos;
    pos += 1;
    rebuiltTokens.push(token);
    if (token === '#') {
      t.push(14, `位置 ${at} の '#' は空ノード。null を返して戻る。`, { arrays: [frameTokens(at)] }, {
        vars: vars(['トークン', '#'], ['戻り値', 'null']),
      });
      return '#';
    }
    t.push(15, `位置 ${at} の "${token}" でノードを作り、左の子を再構築する。`, { arrays: [frameTokens(at)] }, {
      vars: vars(['値', token]),
    });
    const left = deserialize();
    t.push(13, `ノード ${token} の左部分木が "${left}" で確定。右の子を再構築する。`, { arrays: [frameTokens(null)] }, {
      vars: vars(['値', token], ['左', left]),
    });
    const right = deserialize();
    t.push(14, `ノード ${token} の右部分木が "${right}" で確定。このノードを返す。`, { arrays: [frameTokens(null)] }, {
      vars: vars(['値', token], ['左', left], ['右', right]),
    });
    return token;
  };

  emit(12, 'トークン列を先頭から再帰的に読み、# なら null、値ならノードを作って左右を再構築する。', null, new Set());
  deserialize();
  t.push(16, `全トークンを読み終えた。位置 ${pos} / ${tokens.length}。再構築した木をレベル順で確認する。`, {
    arrays: [frameTokens(null)],
  }, { vars: vars(['トークン数', String(tokens.length)]) });

  // 再構築した木をレベル順に並べて出力する。
  const out: string[] = [];
  const queue: (number | null)[] = [0];
  const rebuiltTones: Record<string, 'active' | 'done' | 'warn' | 'muted'> = {};
  while (queue.length > 0) {
    const i = queue.shift() ?? null;
    if (i === null || !has(i)) {
      out.push('null');
      continue;
    }
    out.push(val(i));
    rebuiltTones[`n${i}`] = 'done';
    queue.push(2 * i + 1, 2 * i + 2);
  }
  while (out.length > 0 && out[out.length - 1] === 'null') out.pop();
  const text = out.join(' ');

  t.push(19, `再構築した木のレベル順は "${text}"。元の入力と同じ並びになっている。`, {
    tree: buildTree(input, { label: '復元した木', tones: rebuiltTones, width: 320, height: 220 }),
  }, { vars: vars(['出力', text]) });

  return t.done(text);
}

export const serializeDeserializeTree: Lesson = {
  id: 'serialize-deserialize-tree',
  plate: 141,
  title: 'Serialize and Deserialize Binary Tree',
  pattern: '前順の直列化と再帰の再構築',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '二分木を 1 本の文字列（前順・null は #）に直し、その文字列だけから同じ形の木を再構築する。',
  tags: ['木', 'DFS', '前順', '直列化', '再構築'],
  problem:
    '二分木がレベル順配列で与えられる。木を前順の文字列に直列化し、その文字列から木を再構築せよ。最後に、復元した木をレベル順配列として出力せよ。\n\n空きノードは null と書き、直列化では # を使う。',
  inputSpec: '1 行でレベル順配列を入力する。空きは null。例: 1,2,3,null,null,4,5',
  outputSpec: "復元した木のレベル順配列をスペース区切りで返す。空きは 'null'。例: '1 2 3 null null 4 5'",
  constraints: ['ノード数は 0〜15', '値は整数または null', '直列化・復元のどちらも再帰で書く'],
  applicability: [
    '木をファイルやネットワークに保存し、後で完全に復元したい。',
    '前順の並びと # があれば、木の形が一意に決まる。',
    '再帰の戻り値で「読み取り位置」を進めながら組み立てられる。',
  ],
  counterexamples: [
    '中順だけ、あるいはレベル順だけでは木の形が一意に決まらないことがある。',
    '値の重複を許すなら、# の無い文字列だけでは形を復元できない。',
  ],
  insight:
    '前順で「自分 → 左 → 右」の順に値を書き、空きを # で表すと、文字列の先頭から順に読むだけで木を一意に組み立てられる。各再帰呼び出しは「1 つのノード（または #）を消費し、残りの位置を次へ進める」ので、左の再構築が終わった時点で読む位置が右の開始点になっている。',
  pitfalls: [
    '区切りを曖昧にして、値の桁と # を混ぜてしまう。',
    '再構築で「読み取り位置」を共有せず、左右で同じトークンを二重に使う。',
    'null を出力から落としすぎて、形の情報が失われる。',
  ],
  complexity: { time: 'O(n)', space: 'O(h)', note: 'n はノード数、h は高さ。文字列長は 2n+1 個のトークン。' },
  bruteForce: {
    name: 'レベル順配列をそのまま保存する',
    time: 'O(n)',
    space: 'O(n)',
    description: 'レベル順配列をそのまま保存すれば復元は容易だが、末尾の null を落とすと形が分からなくなる。前順 + # は長さが決定的で、復元の再帰も単純になる。',
  },
  defaultInput: '1,2,3,null,null,4,5',
  presets: [
    { label: '左右に子', input: '1,2,3,null,null,4,5' },
    { label: '片側だけ', input: '1,null,2' },
    { label: '1 ノード', input: '5' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

// null を # として前順で並べる
function serialize(node: TreeNode | null): string {
  if (node === null) return '#';
  const left = serialize(node.left);
  const right = serialize(node.right);
  return \`\${node.val},\${left},\${right}\`;
}

// 前順のトークン列から木を組み立てる
function deserialize(tokens: string[]): TreeNode | null {
  const token = tokens.shift();
  if (token === undefined || token === '#') return null;
  const node: TreeNode = { val: Number(token), left: null, right: null };
  node.left = deserialize(tokens);
  node.right = deserialize(tokens);
  return node;
}

// レベル順配列から木を作る（子の位置は 2i+1, 2i+2）
function build(input: (number | null)[]): TreeNode | null {
  if (input.length === 0 || input[0] === null) return null;
  const make = (i: number): TreeNode | null => {
    if (i >= input.length || input[i] === null) return null;
    return { val: input[i] as number, left: make(2 * i + 1), right: make(2 * i + 2) };
  };
  return make(0);
}

// 直列化 → 復元 → レベル順で出力
function solve(input: (number | null)[]): string {
  const root = build(input);
  const data = serialize(root);
  const rebuilt = deserialize(data.split(','));
  const out: string[] = [];
  const queue: (TreeNode | null)[] = [rebuilt];
  while (queue.length > 0) {
    const node = queue.shift() as TreeNode | null;
    if (node === null) {
      out.push('null');
      continue;
    }
    out.push(String(node.val));
    queue.push(node.left, node.right);
  }
  return out.join(' ');
}`,
    python: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def serialize(node):
    if node is None:
        return '#'
    return f"{node.val},{serialize(node.left)},{serialize(node.right)}"


def deserialize(tokens):
    token = tokens.pop(0)
    if token == '#':
        return None
    node = TreeNode(int(token))
    node.left = deserialize(tokens)
    node.right = deserialize(tokens)
    return node


def build(items):
    if not items or items[0] is None:
        return None

    def make(i):
        if i >= len(items) or items[i] is None:
            return None
        return TreeNode(items[i], make(2 * i + 1), make(2 * i + 2))

    return make(0)


def solve(items):
    data = serialize(build(items))
    rebuilt = deserialize(data.split(','))
    out = []
    queue = [rebuilt]
    while queue:
        node = queue.pop(0)
        if node is None:
            out.append('null')
            continue
        out.append(str(node.val))
        queue.append(node.left)
        queue.append(node.right)
    return ' '.join(out)`,
    go: `type TreeNode struct {
    Val   int
    Left  *TreeNode
    Right *TreeNode
}

func serialize(node *TreeNode) string {
    if node == nil {
        return "#"
    }
    return fmt.Sprintf("%d,%s,%s", node.Val, serialize(node.Left), serialize(node.Right))
}

func deserialize(tokens []string, pos *int) *TreeNode {
    token := tokens[*pos]
    *pos = *pos + 1
    if token == "#" {
        return nil
    }
    v, _ := strconv.Atoi(token)
    node := &TreeNode{Val: v}
    node.Left = deserialize(tokens, pos)
    node.Right = deserialize(tokens, pos)
    return node
}

func build(items []*int) *TreeNode {
    if len(items) == 0 || items[0] == nil {
        return nil
    }
    var make func(int) *TreeNode
    make = func(i int) *TreeNode {
        if i >= len(items) || items[i] == nil {
            return nil
        }
        return &TreeNode{Val: *items[i], Left: make(2*i + 1), Right: make(2*i + 2)}
    }
    return make(0)
}

func solve(items []*int) string {
    data := serialize(build(items))
    pos := 0
    rebuilt := deserialize(strings.Split(data, ","), &pos)
    var out []string
    queue := []*TreeNode{rebuilt}
    for len(queue) > 0 {
        node := queue[0]
        queue = queue[1:]
        if node == nil {
            out = append(out, "null")
            continue
        }
        out = append(out, strconv.Itoa(node.Val))
        queue = append(queue, node.Left, node.Right)
    }
    return strings.Join(out, " ")
}`,
  },
  run,
  cases: [
    { label: '左右に子がある木', input: '1,2,3,null,null,4,5', expect: '1 2 3 null null 4 5' },
    { label: '片側だけの木', input: '1,null,2', expect: '1 null 2' },
    { label: '1 ノード', input: '5', expect: '5' },
    { label: '2 ノード', input: '1,2', expect: '1 2' },
  ],
  related: ['same-tree', 'subtree-of-another-tree', 'maximum-depth-of-binary-tree'],
};
