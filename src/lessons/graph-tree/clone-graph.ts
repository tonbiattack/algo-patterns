import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, ptr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface GraphInput {
  n: number;
  adj: number[][];
}

function parse(raw: string): GraphInput {
  const lines = raw
    .trim()
    .split(/\n|\\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (lines.length === 0) throw new InputError('入力が空です。1 行目にノード数 n、続く行に隣接リストを書いてください。');
  const n = Number(lines[0]);
  if (!Number.isInteger(n) || n < 1 || n > 6) throw new InputError('ノード数 n は 1〜6 の整数にしてください。');
  const adj: number[][] = Array.from({ length: n + 1 }, () => []);
  for (let i = 1; i <= n; i++) {
    const line = lines[i] ?? '';
    if (line === '' || line === '-') {
      adj[i] = [];
      continue;
    }
    const parts = line.split(/[\s,]+/).filter((x) => x.length > 0);
    const neighbors: number[] = [];
    for (const p of parts) {
      if (!/^\d+$/.test(p)) throw new InputError(`隣接リストに数値以外があります: "${p}"`);
      const v = Number(p);
      if (v < 1 || v > n) throw new InputError(`隣接ノード ${v} は 1〜${n} の範囲にしてください。`);
      neighbors.push(v);
    }
    adj[i] = neighbors;
  }
  return { n, adj };
}

function formatAdj(n: number, adj: number[][]): string {
  const parts: string[] = [];
  for (let i = 1; i <= n; i++) {
    parts.push(`${i}:[${adj[i].join(',')}]`);
  }
  return parts.join(' ');
}

export function cloneGraph(n: number, adj: number[][]): number[][] {
  const copy: number[][] = Array.from({ length: n + 1 }, () => []);
  const visited = Array(n + 1).fill(false);
  const q: number[] = [1];
  visited[1] = true;
  while (q.length > 0) {
    const cur = q.shift() as number;
    for (const nb of adj[cur]) {
      copy[cur].push(nb);
      if (!visited[nb]) {
        visited[nb] = true;
        q.push(nb);
      }
    }
  }
  return copy;
}

function run(raw: string): Trace {
  const { n, adj } = parse(raw);
  const t = new TraceBuilder();
  const copy: number[][] = Array.from({ length: n + 1 }, () => []);
  const visited = Array(n + 1).fill(false);
  const nodes = Array.from({ length: n }, (_, i) => i + 1);

  const frame = (cur: number | null, _note: string) => {
    const entries: [string | number, string | number, 'active' | 'done' | 'muted'][] = [];
    for (let i = 1; i <= n; i++) {
      const tone = i === cur ? 'active' : visited[i] ? 'done' : 'muted';
      entries.push([i, copy[i].length > 0 ? `[${copy[i].join(',')}]` : '[]', tone]);
    }
    return {
      arrays: [
        arr(nodes, {
          label: 'nodes',
          marks: nodes.map((v) => ({ index: v - 1, tone: v === cur ? 'active' as const : visited[v] ? 'done' as const : 'muted' as const })),
          pointers: cur ? [ptr(cur - 1, `cur=${cur}`, 'active')] : [],
        }),
      ],
      maps: [mapOf(entries, { label: 'コピー済み隣接リスト' })],
    };
  };

  t.push(1, `ノード 1 から BFS でグラフを走査し、各ノードの隣接リストをコピーする。`, frame(null, ''), {
    vars: vars(['n', n]),
  });

  const q: number[] = [1];
  visited[1] = true;
  t.push(4, 'ノード 1 を訪問済みにしてキューに入れる。', frame(1, ''), {
    vars: vars(['queue', '[1]']),
  });

  while (q.length > 0) {
    const cur = q.shift() as number;
    t.push(7, `キューから ${cur} を取り出す。隣接 ${adj[cur].length ? `[${adj[cur].join(',')}]` : '[]'} を写す。`, frame(cur, ''), {
      vars: vars(['cur', cur, 'active'], ['neighbors', `[${adj[cur].join(',')}]`]),
    });
    for (const nb of adj[cur]) {
      copy[cur].push(nb);
      const first = !visited[nb];
      if (first) {
        visited[nb] = true;
        q.push(nb);
      }
      t.push(10, `辺 ${cur} -> ${nb} をコピー。${first ? `${nb} は未訪問なのでキューへ。` : `${nb} は訪問済み。`}`, frame(cur, ''), {
        vars: vars(['edge', `${cur}->${nb}`], ['copied', `[${copy[cur].join(',')}]`], ['visited', first ? 'new' : 'seen']),
      });
    }
  }

  const output = formatAdj(n, copy);
  t.push(14, `全ノードを走査した。コピー完成。`, frame(null, ''), {
    vars: vars(['output', output, 'done']),
  });
  return t.done(output);
}

const CODE_TS = `type Node = { val: number; neighbors: Node[] };

export function cloneGraph(node: Node | null): Node | null {
  if (!node) return null;
  const map = new Map<Node, Node>();

  function dfs(cur: Node): Node {
    if (map.has(cur)) return map.get(cur)!;
    const copy: Node = { val: cur.val, neighbors: [] };
    map.set(cur, copy); // 先に登録して循環を止める
    for (const nb of cur.neighbors) {
      copy.neighbors.push(dfs(nb));
    }
    return copy;
  }

  return dfs(node);
}

// adjacency-list 入力: n と各ノードの隣接
function cloneAdj(n: number, adj: number[][]): number[][] {
  const copy: number[][] = Array.from({ length: n + 1 }, () => []);
  const visited = Array(n + 1).fill(false);
  const q: number[] = [1];
  visited[1] = true;
  while (q.length > 0) {
    const cur = q.shift() as number;
    for (const nb of adj[cur]) {
      copy[cur].push(nb);
      if (!visited[nb]) { visited[nb] = true; q.push(nb); }
    }
  }
  return copy;
}`;

const CODE_PY = `from collections import deque

class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

def clone_graph(node):
    if not node:
        return None
    memo = {}

    def dfs(cur):
        if cur in memo:
            return memo[cur]
        copy = Node(cur.val)
        memo[cur] = copy  # register before recursing
        for nb in cur.neighbors:
            copy.neighbors.append(dfs(nb))
        return copy

    return dfs(node)

# adjacency-list 入力: n と各ノードの隣接
def clone_adj(n, adj):
    copy = [[] for _ in range(n + 1)]
    visited = [False] * (n + 1)
    q = deque([1])
    visited[1] = True
    while q:
        cur = q.popleft()
        for nb in adj[cur]:
            copy[cur].append(nb)
            if not visited[nb]:
                visited[nb] = True
                q.append(nb)
    return copy`;

const CODE_GO = `type Node struct {
	Val       int
	Neighbors []*Node
}

func cloneGraph(node *Node) *Node {
	if node == nil {
		return nil
	}
	memo := map[*Node]*Node{}
	var dfs func(*Node) *Node
	dfs = func(cur *Node) *Node {
		if c, ok := memo[cur]; ok {
			return c
		}
		cp := &Node{Val: cur.Val}
		memo[cur] = cp // register before recursing
		for _, nb := range cur.Neighbors {
			cp.Neighbors = append(cp.Neighbors, dfs(nb))
		}
		return cp
	}
	return dfs(node)
}

// adjacency-list 入力: n と各ノードの隣接
func cloneAdj(n int, adj [][]int) [][]int {
	copy := make([][]int, n+1)
	for i := range copy { copy[i] = []int{} }
	visited := make([]bool, n+1)
	q := []int{1}
	visited[1] = true
	for len(q) > 0 {
		cur := q[0]
		q = q[1:]
		for _, nb := range adj[cur] {
			copy[cur] = append(copy[cur], nb)
			if !visited[nb] { visited[nb] = true; q = append(q, nb) }
		}
	}
	return copy
}`;

export const cloneGraphLesson: Lesson = {
  id: 'clone-graph',
  plate: 156,
  title: 'Clone Graph',
  pattern: '隣接リストの写像',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '元ノード→コピーの対応表を持ちながら BFS/DFS でたどり、グラフを深いコピーする。',
  tags: ['グラフ', 'BFS', 'DFS', 'ハッシュマップ'],
  problem:
    '連結な無向グラフのノード 1 つへの参照が与えられる。グラフ全体の深いコピー（ディープコピー）を返せ。\n\nここでは隣接リスト入力で、同じ構造の隣接リストを作る。',
  inputSpec:
    '1 行目にノード数 n。2 行目以降にノード 1..n の隣接先を空白/カンマ区切りで 1 行ずつ（隣接なしは空行または "-"）。例: "4\\n2 4\\n1 3\\n2 4\\n1 3"',
  outputSpec: '各ノードのコピー隣接リストを "1:[2,4] 2:[1,3] ..." の形式で返す。',
  constraints: ['1 ≤ n ≤ 6', 'グラフは連結な無向グラフ', '自己ループなし'],
  applicability: [
    '参照でつながった構造（グラフ・リンク付きオブジェクト）を深く複製したい',
    '循環がありうるので「訪問済み/作成済み」の写像が必要',
  ],
  counterexamples: [
    '木（循環なし）なら単純な再帰コピーで足りることが多い',
    'ノードが値だけで同一性がない場合は写像のキー設計が変わる',
  ],
  insight:
    '各元ノードに対応するコピーを Map で 1 回だけ作る。まだ無いときだけ生成し、先に Map に登録してから隣接を再帰的に埋めると、循環辺があっても無限再帰にならない。',
  pitfalls: [
    'コピーを Map に登録する前に再帰すると循環で無限ループになる',
    '隣接に元ノードをそのまま入れると深いコピーにならない',
    '未訪問判定を忘れると同じノードを何度もキューに入れる',
  ],
  complexity: { time: 'O(V+E)', space: 'O(V)', note: '各ノード・各辺を一度ずつ処理し、写像を保持する' },
  defaultInput: '4\n2 4\n1 3\n2 4\n1 3',
  presets: [
    { label: '四角形', input: '4\n2 4\n1 3\n2 4\n1 3' },
    { label: '一直線', input: '3\n2\n1 3\n2' },
    { label: '1ノード', input: '1\n-' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '四角形', input: '4\n2 4\n1 3\n2 4\n1 3', expect: '1:[2,4] 2:[1,3] 3:[2,4] 4:[1,3]' },
    { label: '一直線', input: '3\n2\n1 3\n2', expect: '1:[2] 2:[1,3] 3:[2]' },
    { label: '1ノード', input: '1\n-', expect: '1:[]' },
    { label: '三角形', input: '3\n2 3\n1 3\n1 2', expect: '1:[2,3] 2:[1,3] 3:[1,2]' },
  ],
  related: ['connected-components', 'grid-islands'],
};
