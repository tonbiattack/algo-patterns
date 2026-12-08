import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';

interface Input {
  values: number[];
  random: number[]; // index or -1 for null
}

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「値リスト | randomインデックス」の形式です（例: 7,13,11,10,1 | -1,0,4,2,0）。');
  }
  const values = parts[0] === '' ? [] : parts[0].split(/[\s,]+/).filter(Boolean).map((s) => {
    if (!/^-?\d+$/.test(s)) throw new InputError(`「${s}」は整数ではありません。`);
    return Number(s);
  });
  if (values.length > 8) throw new InputError('ノード数は 8 個以下にしてください。');
  const random = parts[1] === '' ? [] : parts[1].split(/[\s,]+/).filter(Boolean).map((s) => {
    if (!/^-?\d+$/.test(s)) throw new InputError(`random「${s}」は整数ではありません。`);
    return Number(s);
  });
  if (random.length !== values.length) {
    throw new InputError(`random の長さ (${random.length}) を値リストの長さ (${values.length}) に合わせてください。`);
  }
  for (let i = 0; i < random.length; i++) {
    const r = random[i];
    if (r < -1 || r >= values.length) {
      throw new InputError(`random[${i}] は -1 〜 ${values.length - 1} にしてください。`);
    }
  }
  return { values, random };
}

function fmtNode(values: number[], random: number[], i: number): string {
  const r = random[i] === -1 ? 'null' : String(random[i]);
  return `[${values[i]},r:${r}]`;
}

function fmtList(values: number[], random: number[]): string {
  if (values.length === 0) return '[]';
  return values.map((_, i) => fmtNode(values, random, i)).join(' ');
}

function run(raw: string) {
  const { values, random } = parse(raw);
  const t = new TraceBuilder();
  const n = values.length;
  const clonedVals: (number | null)[] = Array(n).fill(null);
  const clonedRandom: (number | null)[] = Array(n).fill(null);
  const mapReady = Array(n).fill(false) as boolean[];

  const frame = (cur: number | null, phase: 'copy' | 'link', marks?: { index: number; tone: 'active' | 'done' | 'compare' }[]) => {
    const orig = values.map((v, i) => {
      const r = random[i] === -1 ? 'null' : String(random[i]);
      return `${v}(r:${r})`;
    });
    const copy = clonedVals.map((v, i) => {
      if (v === null) return '_';
      const r = clonedRandom[i] === null ? '?' : clonedRandom[i] === -1 ? 'null' : String(clonedRandom[i]);
      return `${v}(r:${r})`;
    });
    const origPointers = cur !== null ? [ptr(cur, 'cur', 'active')] : [];
    const copyPointers = cur !== null && (phase === 'link' || mapReady[cur]) ? [ptr(cur, 'copy', 'compare')] : [];
    return {
      arrays: [
        arr(orig, { label: '元リスト val(random)', pointers: origPointers, marks: marks ?? [] }),
        arr(copy, { label: 'コピー val(random)', pointers: copyPointers }),
      ],
    };
  };

  t.push(5, '各ノードのコピーを作り、元ノード -> コピー の対応表 (map) に登録する。random はまだ張らない。', frame(null, 'copy'), {
    vars: vars(['n', n, 'active']),
  });

  for (let i = 0; i < n; i++) {
    clonedVals[i] = values[i];
    clonedRandom[i] = null;
    mapReady[i] = true;
    t.push(10, `i=${i}: 値 ${values[i]} のコピーを作成し map[old${i}] = new${i} に登録。`, frame(i, 'copy'), {
      vars: vars(['i', i, 'active'], ['map登録', `old${i} -> new${i}`, 'done']),
    });
  }

  t.push(15, '1 パス目完了。2 パス目で map を使い、next/random をコピーへ張り替える。', frame(null, 'link'), {
    vars: vars(['phase', 'link random', 'active']),
  });

  for (let i = 0; i < n; i++) {
    const r = random[i];
    clonedRandom[i] = r;
    const rLabel = r === -1 ? 'null' : `new${r}`;
    t.push(18, `i=${i}: copy.random = map[old.random] = ${rLabel}。`, frame(i, 'link'), {
      vars: vars(['i', i, 'active'], ['random', rLabel, r === -1 ? 'muted' : 'compare']),
      detail: r === -1 ? 'random は null のまま。' : `元の random が index ${r} を指すので、コピーでも index ${r} を指す。`,
    });
  }

  const out = fmtList(values, random);
  t.push(23, `コピー完成。構造は同じでノードは別物: ${out}。`, frame(null, 'link'), {
    vars: vars(['答え', out, 'done']),
  });

  return t.done(out);
}

const CODE_TS = `type Node = { val: number; next: Node | null; random: Node | null };

function copyRandomList(head: Node | null): Node | null {
  if (!head) return null;
  const map = new Map<Node, Node>();

  // 1 パス目: コピーを作って対応表に登録
  let cur: Node | null = head;
  while (cur) {
    map.set(cur, { val: cur.val, next: null, random: null });
    cur = cur.next;
  }

  // 2 パス目: next / random を張り替える
  cur = head;
  while (cur) {
    const copy = map.get(cur)!;
    copy.next = cur.next ? map.get(cur.next)! : null;
    copy.random = cur.random ? map.get(cur.random)! : null;
    cur = cur.next;
  }

  return map.get(head)!;
}`;

const CODE_PY = `class Node:
    def __init__(self, val: int, next=None, random=None):
        self.val = val
        self.next = next
        self.random = random


def copy_random_list(head: Node | None) -> Node | None:
    if head is None:
        return None
    mp: dict[Node, Node] = {}

    # 1 パス目: コピーを作って対応表に登録
    cur = head
    while cur:
        mp[cur] = Node(cur.val)
        cur = cur.next

    # 2 パス目: next / random を張り替える
    cur = head
    while cur:
        copy = mp[cur]
        copy.next = mp.get(cur.next)
        copy.random = mp.get(cur.random)
        cur = cur.next

    return mp[head]`;

const CODE_GO = `type Node struct {
	Val    int
	Next   *Node
	Random *Node
}

func copyRandomList(head *Node) *Node {
	if head == nil {
		return nil
	}
	mp := map[*Node]*Node{}

	// 1 パス目: コピーを作って対応表に登録
	for cur := head; cur != nil; cur = cur.Next {
		mp[cur] = &Node{Val: cur.Val}
	}

	// 2 パス目: next / random を張り替える
	for cur := head; cur != nil; cur = cur.Next {
		copy := mp[cur]
		copy.Next = mp[cur.Next]
		copy.Random = mp[cur.Random]
	}

	return mp[head]
}`;

export const copyRandomPointer: Lesson = {
  id: 'copy-list-with-random-pointer',
  plate: 124,
  title: 'Copy List With Random Pointer',
  pattern: '対応表で複製',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '元ノード→コピーの対応表を作り、2 パス目で next/random を対応表経由で張り替えると深いコピーになる。',
  tags: ['linked-list', 'hash-map'],
  problem:
    '各ノードが val, next, random を持つ連結リストを深いコピーせよ。\n\nrandom はリスト内の任意のノードか null を指す。コピー後のノードは元ノードと同じ値・同じつながりを持つが、元ノードを一切参照してはいけない。',
  inputSpec:
    '「値リスト | randomインデックス」の形式。random は各位置の random が指すインデックス（null は -1）。例: 7,13,11,10,1 | -1,0,4,2,0',
  outputSpec: 'コピー結果を "[val,r:idx] ..." 形式で返す（構造確認用。コピーは元と同じ構造）。',
  constraints: ['ノード数は 0〜8', 'random は -1 または有効なインデックス', '値は整数'],
  applicability: [
    'ポインタが複数（next 以外も）ある構造を深いコピーしたい。',
    '元ノードとコピーの対応関係を保持しながら参照を張り替えたい。',
  ],
  counterexamples: [
    'random が無い単純な連結リストは 1 パスで順にコピーできる。',
    'ノードを共有してよい（浅いコピーでよい）なら対応表は不要。',
  ],
  insight:
    'random は「まだコピーしていない先」を指すことがある。そこで 1 パス目で全ノードのコピーだけ作って map[元]=コピー を登録し、2 パス目で map を引いて next/random を解決する。map が「元の参照」と「新しい参照」の翻訳辞書になる。',
  pitfalls: [
    '1 パスで random を張ろうとすると、参照先のコピーがまだ無い場合がある。',
    'map のキーは値ではなくノード（参照）そのものにする（値は重複しうる）。',
    'null の扱いを忘れると存在しないキーを引いてしまう。',
  ],
  complexity: { time: 'O(N)', space: 'O(N)', note: 'N はノード数。対応表に N 要素持つ。' },
  bruteForce: {
    name: 'index を毎回探索',
    time: 'O(N^2)',
    space: 'O(N)',
    description: '各 random について元リストを走査して index を求め、コピー側の同じ index を指す。対応表があれば O(1) で解決できる。',
  },
  defaultInput: '7,13,11,10,1 | -1,0,4,2,0',
  presets: [
    { label: '基本', input: '7,13,11,10,1 | -1,0,4,2,0' },
    { label: '自己参照あり', input: '1,2 | 1,1' },
    { label: 'nullのみ', input: '3,3,3 | -1,-1,-1' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '7,13,11,10,1 | -1,0,4,2,0', expect: '[7,r:null] [13,r:0] [11,r:4] [10,r:2] [1,r:0]' },
    { label: '自己参照', input: '1,2 | 1,1', expect: '[1,r:1] [2,r:1]' },
    { label: 'nullのみ', input: '3,3,3 | -1,-1,-1', expect: '[3,r:null] [3,r:null] [3,r:null]' },
  ],
  related: ['remove-nth-node-from-end-of-list'],
};
