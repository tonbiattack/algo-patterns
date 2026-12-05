import type { Lesson } from '../../engine/lesson';
import { buildTree, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseLevelOrder } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function run(raw: string): Trace {
  const values = parseLevelOrder(raw);
  if (values[0] === null || values[0] === undefined) {
    throw new InputError('根が null の木は扱えません。先頭は必ず値にしてください。');
  }
  const t = new TraceBuilder();

  const has = (index: number) => index < values.length && values[index] !== null;
  const val = (index: number) => values[index] as number | string;

  const visited = new Set<number>();
  const levels: string[][] = [];
  const q: number[] = [];

  const buildFrame = (current: number | null) => {
    const tones: Record<string, 'active' | 'done' | 'muted' | 'compare'> = {};
    for (let i = 0; i < values.length; i++) {
      if (values[i] !== null) {
        tones[`n${i}`] = visited.has(i) ? 'done' : 'muted';
      }
    }
    if (current !== null && has(current)) {
      tones[`n${current}`] = 'active';
    }
    return {
      tree: buildTree(values, { label: '二分木', tones, width: 520, height: 280 }),
      lists: [
        queue(q.map((i) => String(val(i))), { label: 'キュー', headLabel: '先頭' }),
      ],
    };
  };

  q.push(0);
  visited.add(0);
  t.push(
    3,
    `根 ${String(val(0))} をキューに入れて BFS を始める。`,
    buildFrame(0),
    { vars: vars(['根', String(val(0))]) },
  );

  while (q.length > 0) {
    const levelSize = q.length;
    const level: string[] = [];
    t.push(
      7,
      `現在のキューには ${levelSize} 個ある。同じ階層としてまとめて処理する。`,
      buildFrame(q[0]),
      { vars: vars(['階層サイズ', levelSize], ['階層番号', levels.length]) },
    );

    for (let i = 0; i < levelSize; i++) {
      const cur = q.shift() as number;
      level.push(String(val(cur)));
      t.push(
        10,
        `キューから ${String(val(cur))} を取り出してこの階層の出力に追加する。`,
        buildFrame(cur),
        { vars: vars(['cur', String(val(cur)), 'active'], ['階層の出力', level.join(' ')]) },
      );

      const left = cur * 2 + 1;
      const right = cur * 2 + 2;
      if (has(left)) {
        q.push(left);
        visited.add(left);
        t.push(
          13,
          `${String(val(cur))} の左の子 ${String(val(left))} をキューに追加する。`,
          buildFrame(cur),
          { vars: vars(['追加', String(val(left)), 'compare'], ['キュー', q.map((x) => String(val(x))).join(', ')]) },
        );
      }
      if (has(right)) {
        q.push(right);
        visited.add(right);
        t.push(
          16,
          `${String(val(cur))} の右の子 ${String(val(right))} をキューに追加する。`,
          buildFrame(cur),
          { vars: vars(['追加', String(val(right)), 'compare'], ['キュー', q.map((x) => String(val(x))).join(', ')]) },
        );
      }
    }

    levels.push(level);
    t.push(
      20,
      `この階層が終わった。出力に「${level.join(' ')}」を追加する。`,
      buildFrame(null),
      { vars: vars(['階層', level.join(' '), 'done'], ['ここまで', levels.map((l) => l.join(' ')).join(' / ')]) },
    );
  }

  const output = levels.map((l) => l.join(' ')).join(' / ');
  t.push(
    20,
    `キューが空になった。レベル順の結果は「${output}」。`,
    buildFrame(null),
    { vars: vars(['答え', output, 'done']) },
  );
  return t.done(output);
}

export const treeLevelOrder: Lesson = {
  id: 'tree-level-order',
  plate: 23,
  title: '木を階層ごとに走査する',
  pattern: 'レベル順 BFS — キュー',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: 'キューで同じ階層のノードをまとめて処理し、上の段から順に結果を並べる。',
  tags: ['木', 'BFS', 'レベル順', 'キュー', '二分木'],
  problem:
    '組織図を上の階層から順に読み上げ、同じ階層は左から右へ並べたい。\n\n二分木がレベル順配列で与えられる。階層ごとに値を空白区切りで並べ、階層の境界を " / " で区切った文字列を返せ。',
  inputSpec:
    'レベル順配列を入力する。空きは null。例: 3, 9, 20, null, null, 15, 7',
  outputSpec: '階層ごとに空白区切り、階層間は " / " で区切る。例: 3 / 9 20 / 15 7',
  constraints: ['0 ≤ ノード数 ≤ 15', '値は整数または null', '先頭（根）が null の木は扱わない'],
  applicability: [
    '上の段から順に処理したい（階層順）。',
    '最小深さや「最初に条件を満たす階層」を探したい。',
    '同じ深さのノードをまとめて扱いたい。',
  ],
  counterexamples: [
    '根から葉までの経路を問題にしている → DFS の方が自然。',
    '木が非常に幅広く、1 階層のノード数が大きすぎる → キューのメモリに注意（ただし DFS も高さ次第）。',
    '前順・中順・後順のような再帰順序が必要 → レベル順ではなく DFS を使う。',
  ],
  insight:
    'キューに入れた順に取り出す BFS では、深さ d のノードがすべて出るまで深さ d+1 は出てこない。ループの最初に「いまのキューの長さ」を levelSize として固定すれば、その回数だけ取り出した分がちょうど 1 階層になる。',
  pitfalls: [
    'levelSize をループ内で変動する q.length のまま使うと、追加した子ノードまで同じ階層に混ざる。',
    'null の子をキューに入れない。入れると存在しないノードを出力してしまう。',
    '階層の区切り位置を記録しないと、平坦な列になってどこで段が変わったか分からない。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '各ノードは 1 回だけキューに入り、キューは最大で 1 階層分を保持する。' },
  bruteForce: {
    name: '深さごとに木を全探索して集める',
    time: 'O(n^2) になりうる',
    space: 'O(n)',
    description: '深さ d のノードを集めるために毎回根から探索し直すと同じノードを何度も訪れる。BFS なら 1 回の走査で階層順が確定する。',
  },
  defaultInput: '3, 9, 20, null, null, 15, 7',
  presets: [
    { label: '基本', input: '3, 9, 20, null, null, 15, 7' },
    { label: '完全二分木', input: '1, 2, 3, 4, 5, 6, 7' },
    { label: '1 ノード', input: '42' },
  ],
  code: {
    ts: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function levelOrder(root: TreeNode | null): number[][] {
  if (root === null) return [];
  const result: number[][] = [];
  const q: TreeNode[] = [root];

  while (q.length > 0) {
    const levelSize = q.length;
    const level: number[] = [];
    for (let i = 0; i < levelSize; i++) {
      const cur = q.shift()!;
      level.push(cur.val);
      if (cur.left) q.push(cur.left);
      if (cur.right) q.push(cur.right);
    }
    result.push(level);
  }
  return result;
}`,
    python: `from collections import deque

def level_order(root):
    if root is None:
        return []
    result = []
    q = deque([root])

    while q:
        level_size = len(q)
        level = []
        for _ in range(level_size):
            cur = q.popleft()
            level.append(cur.val)
            if cur.left:
                q.append(cur.left)
            if cur.right:
                q.append(cur.right)
        result.append(level)
    return result`,
    go: `func levelOrder(root *TreeNode) [][]int {
	if root == nil {
		return [][]int{}
	}
	result := [][]int{}
	q := []*TreeNode{root}

	for len(q) > 0 {
		levelSize := len(q)
		level := []int{}
		for i := 0; i < levelSize; i++ {
			cur := q[0]
			q = q[1:]
			level = append(level, cur.Val)
			if cur.Left != nil {
				q = append(q, cur.Left)
			}
			if cur.Right != nil {
				q = append(q, cur.Right)
			}
		}
		result = append(result, level)
	}
	return result
}`,
  },
  run,
  cases: [
    { label: '基本', input: '3, 9, 20, null, null, 15, 7', expect: '3 / 9 20 / 15 7' },
    { label: '完全二分木', input: '1, 2, 3, 4, 5, 6, 7', expect: '1 / 2 3 / 4 5 6 7' },
    { label: '1 ノード', input: '42', expect: '42' },
    { label: '左に偏る', input: '1, 2, null, 3, null', expect: '1 / 2 / 3' },
  ],
  related: ['tree-dfs', 'shortest-path-bfs'],
};

