import type { Lesson } from '../../engine/lesson';
import { arr, buildTree, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): (number | string | null)[] {
  const values = parseLevelOrder(raw);
  if (values.length > 15) throw new InputError('ノード数は 15 個以下にしてください。');
  return values;
}

function run(raw: string): Trace {
  const values = parse(raw);
  const t = new TraceBuilder();
  const has = (index: number) => index < values.length && values[index] !== null;
  const val = (index: number) => values[index] as number | string;

  const inTime = Array(values.length).fill(-1) as number[];
  const outTime = Array(values.length).fill(-1) as number[];
  const order: (number | string)[] = [];
  let timer = 0;
  const stack: string[] = [];
  const visited = new Set<number>();

  const frame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted'> = {};
    for (let i = 0; i < values.length; i++) {
      if (values[i] !== null) tones[`n${i}`] = visited.has(i) && inTime[i] !== -1 && outTime[i] !== -1 ? 'done' : visited.has(i) ? 'active' : 'muted';
    }
    if (current !== null && has(current)) tones[`n${current}`] = inTime[current] !== -1 && outTime[current] === -1 ? 'active' : tones[`n${current}`];
    const nodesPresent = values.map((v, i) => ({ v, i })).filter((x) => x.v !== null) as { v: number | string; i: number }[];
    return {
      tree: buildTree(values, { label: '二分木', tones, width: 520, height: 280 }),
      arrays: [
        arr(order.map(String), { label: 'Euler tour（訪問順）' }),
        arr(nodesPresent.map((x) => (inTime[x.i] === -1 ? '-' : inTime[x.i])), {
          label: 'in（入った時刻）',
          subLabels: nodesPresent.map((x) => String(x.v)),
        }),
        arr(nodesPresent.map((x) => (outTime[x.i] === -1 ? '-' : outTime[x.i])), {
          label: 'out（出た時刻）',
          subLabels: nodesPresent.map((x) => String(x.v)),
        }),
      ],
      lists: [{ kind: 'list' as const, style: 'stack' as const, label: '再帰スタック', items: stack.slice() }],
    };
  };

  t.push(2, '根から DFS を始める。ノードに入った時刻 in と出た時刻 out を記録する。', frame(0), {
    vars: vars(['timer', timer], ['根', has(0) ? String(val(0)) : 'null']),
  });

  const dfs = (index: number): void => {
    if (!has(index)) {
      t.push(5, `index ${index} は null。戻る。`, frame(null), { vars: vars(['index', index]) });
      return;
    }
    const v = val(index);
    stack.push(String(v));
    visited.add(index);
    inTime[index] = timer;
    order.push(v);
    t.push(7, `ノード ${v} に入る。in[${v}] = ${timer} を記録して tour に追加する。`, frame(index), {
      vars: vars(['node', String(v), 'active'], ['timer', timer, 'active'], ['in', timer]),
    });
    timer++;

    const left = index * 2 + 1;
    const right = index * 2 + 2;
    t.push(10, `ノード ${v} の左部分木へ進む。`, frame(index), { vars: vars(['node', String(v)], ['次', '左']) });
    dfs(left);
    t.push(12, `ノード ${v} の右部分木へ進む。`, frame(index), { vars: vars(['node', String(v)], ['次', '右']) });
    dfs(right);

    outTime[index] = timer - 1;
    t.push(14, `ノード ${v} の部分木を出る。out[${v}] = ${outTime[index]} を記録する。`, frame(index), {
      vars: vars(['node', String(v), 'done'], ['out', outTime[index], 'done']),
    });
    stack.pop();
  };

  dfs(0);

  const output = order.map(String).join(' ');
  t.push(15, `Euler Tour が完成した。訪問順は「${output}」。各ノードの in/out が部分木区間になる。`, frame(null), {
    vars: vars(['答え', output, 'done']),
  });
  return t.done(output);
}

const CODE_TS = `function eulerTour(root: TreeNode | null): number[] {
  const order: number[] = [];
  let timer = 0;
  const inTime = new Map<number, number>();
  const outTime = new Map<number, number>();

  function dfs(node: TreeNode | null): void {
    if (node === null) return;
    inTime.set(node.val, timer);
    order.push(node.val);
    timer++;
    dfs(node.left);
    dfs(node.right);
    outTime.set(node.val, timer - 1);
  }

  dfs(root);
  return order;
}`;

const CODE_PY = `def euler_tour(root):
    order = []
    timer = 0
    in_time = {}
    out_time = {}

    def dfs(node):
        nonlocal timer
        if node is None:
            return
        in_time[node.val] = timer
        order.append(node.val)
        timer += 1
        dfs(node.left)
        dfs(node.right)
        out_time[node.val] = timer - 1

    dfs(root)
    return order`;

const CODE_GO = `func eulerTour(root *TreeNode) []int {
	order := []int{}
	timer := 0
	inTime := map[int]int{}
	outTime := map[int]int{}

	var dfs func(*TreeNode)
	dfs = func(node *TreeNode) {
		if node == nil {
			return
		}
		inTime[node.Val] = timer
		order = append(order, node.Val)
		timer++
		dfs(node.Left)
		dfs(node.Right)
		outTime[node.Val] = timer - 1
	}

	dfs(root)
	return order
}`;

export const eulerTour: Lesson = {
  id: 'euler-tour',
  plate: 72,
  title: 'Euler Tour で部分木を区間にする',
  pattern: 'Euler Tour — 入退時刻',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'DFS の入った時刻と出た時刻を記録すると、各部分木が配列上の連続区間に対応する。',
  tags: ['木', 'DFS', 'Euler Tour', '部分木'],
  problem:
    '木の各ノードについて「そのノードの部分木に含まれる要素」を後から素早く扱いたい。\n\n二分木がレベル順配列で与えられる。DFS で訪問した順にノード値を並べた Euler Tour（preorder の訪問順）を返せ。あわせて各ノードの入時刻 in と出時刻 out を記録すると、部分木は [in, out] の区間になる。',
  inputSpec: 'レベル順配列を入力する。空きは null。例: 1, 2, 3, 4, 5, null, 6',
  outputSpec: 'Euler Tour の訪問順を空白区切りで返す。例: 1 2 4 5 3 6',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '根は null ではない'],
  applicability: [
    '部分木に対する問い合わせ（合計・更新）を配列の区間クエリに変換したい。',
    '木の構造を DFS 順に平坦化したい。',
    'ノード v の部分木が連続区間になる性質を使いたい。',
  ],
  counterexamples: [
    '部分木ではなくパス（u-v 間）に対する問い合わせは HLD など別の分解が必要。',
    'グラフに閉路がある場合は木の Euler Tour そのままでは使えない。',
    '順序だけ欲しく、区間対応が不要なら通常の DFS で十分。',
  ],
  insight:
    'DFS でノードに入る瞬間に番号を振ると、v の部分木にあるノードはすべて v の後に訪問され、v から戻る前に訪問が終わる。だから in[v] から out[v] までがちょうど部分木の範囲になる。',
  pitfalls: [
    'timer をインクリメントする位置を間違えると in/out の対応がずれる。',
    'out は「部分木を出た時刻」で、最後に訪問した子の時刻と一致する。',
    'null ノードには時刻を振らない。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各ノードを 1 回訪問し、in/out を記録する。' },
  bruteForce: {
    name: '問い合わせごとに部分木を DFS する',
    time: 'O(n * q)',
    space: 'O(n)',
    description: '毎回部分木をたどると問い合わせ数 q に比例して遅くなる。Euler Tour で前処理すれば区間として扱える。',
  },
  defaultInput: '1, 2, 3, 4, 5, null, 6',
  presets: [
    { label: '基本', input: '1, 2, 3, 4, 5, null, 6' },
    { label: '左に偏る', input: '1, 2, null, 3, null' },
    { label: '1 ノード', input: '42' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1, 2, 3, 4, 5, null, 6', expect: '1 2 4 5 3 6' },
    { label: '左に偏る', input: '1, 2, null, 3, null', expect: '1 2 3' },
    { label: '1 ノード', input: '42', expect: '42' },
    { label: '完全二分木', input: '1, 2, 3, 4, 5, 6, 7', expect: '1 2 4 5 3 6 7' },
  ],
  related: ['tree-dfs', 'tree-level-order'],
};



