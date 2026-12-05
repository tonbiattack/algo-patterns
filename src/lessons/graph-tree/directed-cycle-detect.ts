import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  nodes: string[];
  edges: { from: string; to: string }[];
}

function parse(raw: string): Input {
  const text = raw.trim();
  if (text === '') throw new InputError('有向辺を入力してください（例: A->B, B->C, C->A）。');
  const tokens = text.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
  const nodes: string[] = [];
  const edges: { from: string; to: string }[] = [];
  const see = (id: string) => {
    if (!nodes.includes(id)) nodes.push(id);
  };
  for (const token of tokens) {
    const match = token.match(/^([A-F])\s*->\s*([A-F])$/);
    if (!match) {
      throw new InputError(`「${token}」を有向辺として読めません。A->B の形で、頂点は A〜F の 1 文字にしてください。`);
    }
    const from = match[1];
    const to = match[2];
    if (from === to) throw new InputError(`「${token}」は自己ループです。閉路として扱われますが、この教材では入力しないでください。`);
    see(from);
    see(to);
    if (!edges.some((e) => e.from === from && e.to === to)) edges.push({ from, to });
  }
  if (nodes.length > 8) throw new InputError('頂点は 8 個以下にしてください。');
  return { nodes, edges };
}

function run(raw: string): Trace {
  const { nodes, edges } = parse(raw);
  const t = new TraceBuilder();
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const e of edges) adj.get(e.from)!.push(e.to);
  for (const n of nodes) adj.get(n)!.sort();

  const color = new Map<string, number>(); // 0 white, 1 gray, 2 black
  for (const n of nodes) color.set(n, 0);

  const colorLabel = (c: number) => (c === 0 ? '未訪問' : c === 1 ? '訪問中' : '確定');
  const colorTone = (c: number): Tone => (c === 0 ? 'muted' : c === 1 ? 'active' : 'done');

  const frame = (current: string | null, highlight: string | null) => {
    const nodeViews = nodes.map((id) => {
      const c = color.get(id) ?? 0;
      let tone: Tone = colorTone(c);
      if (id === current) tone = 'active';
      if (id === highlight) tone = 'warn';
      return { id, label: id, tone, badge: c === 0 ? '0' : c === 1 ? '1' : '2' };
    });
    const edgeViews = edges.map((e) => ({
      from: e.from,
      to: e.to,
      directed: true,
      tone: (e.from === current && e.to === highlight ? 'warn' : color.get(e.from) === 2 && color.get(e.to) === 2 ? 'done' : 'muted') as Tone,
    }));
    return {
      graph: buildGraph(nodeViews, edgeViews, { label: '有向グラフ（0=未訪問,1=訪問中,2=確定）', layout: 'circle', width: 420, height: 280 }),
      arrays: [
        arr(nodes.map((n) => colorLabel(color.get(n) ?? 0)), {
          label: '色',
          subLabels: nodes.slice(),
          marks: nodes.map((n, i) => ({ index: i, tone: colorTone(color.get(n) ?? 0) })),
        }),
      ],
    };
  };

  t.push(2, '隣接リストを作る。有向辺 u->v は u から v への一方通行。', frame(null, null), {
    vars: vars(['頂点数', nodes.length], ['辺数', edges.length]),
  });
  t.push(6, '各頂点の色を 0（未訪問）に初期化する。1=訪問中、2=確定。', frame(null, null), {
    vars: vars(['初期色', '0']),
  });

  let found = false;

  const dfs = (u: string): boolean => {
    color.set(u, 1);
    t.push(10, `頂点 ${u} に入る。色を 1（訪問中）にする。`, frame(u, null), {
      vars: vars(['u', u, 'active'], ['色', '訪問中', 'active']),
    });
    for (const v of adj.get(u) ?? []) {
      const cv = color.get(v) ?? 0;
      t.push(11, `${u} から ${v} への辺を調べる。${v} の色は ${colorLabel(cv)}。`, frame(u, v), {
        vars: vars(['u', u], ['v', v, cv === 1 ? 'warn' : 'compare'], ['色[v]', colorLabel(cv)]),
      });
      if (cv === 1) {
        t.push(12, `${v} は訪問中（後退辺）。${u}->${v} で閉路が見つかった。`, frame(u, v), {
          vars: vars(['閉路', `${u}->${v}`, 'warn']),
        });
        return true;
      }
      if (cv === 0) {
        t.push(13, `${v} は未訪問なので DFS で奥へ進む。`, frame(u, v), {
          vars: vars(['次', v, 'active']),
        });
        if (dfs(v)) return true;
        t.push(11, `${u} に戻って残りの辺を調べる。`, frame(u, null), {
          vars: vars(['u', u]),
        });
      }
    }
    color.set(u, 2);
    t.push(15, `${u} の探索が終わった。色を 2（確定）にする。`, frame(u, null), {
      vars: vars(['u', u, 'done'], ['色', '確定', 'done']),
    });
    return false;
  };

  for (const n of nodes) {
    if ((color.get(n) ?? 0) === 0) {
      t.push(20, `未訪問の頂点 ${n} から DFS を始める。`, frame(n, null), {
        vars: vars(['開始', n, 'active']),
      });
      if (dfs(n)) {
        found = true;
        break;
      }
    }
  }

  const out = found ? 'true' : 'false';
  t.push(22, found ? '閉路が見つかったので true を返す。' : '閉路は見つからなかったので false を返す。', frame(null, null), {
    vars: vars(['答え', out, found ? 'warn' : 'done']),
  });
  return t.done(out);
}

const CODE_TS = `function hasCycle(nodes: string[], edges: [string, string][]): boolean {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const [u, v] of edges) adj.get(u)!.push(v);

  const color = new Map<string, number>(); // 0:未訪問 1:訪問中 2:確定
  for (const n of nodes) color.set(n, 0);

  function dfs(u: string): boolean {
    color.set(u, 1);
    for (const v of adj.get(u) ?? []) {
      if (color.get(v) === 1) return true; // 後退辺
      if (color.get(v) === 0 && dfs(v)) return true;
    }
    color.set(u, 2);
    return false;
  }

  for (const n of nodes) {
    if (color.get(n) === 0 && dfs(n)) return true;
  }
  return false;
}`;

const CODE_PY = `def has_cycle(nodes, edges):
    adj = {n: [] for n in nodes}
    for u, v in edges:
        adj[u].append(v)

    color = {n: 0 for n in nodes}  # 0:未訪問 1:訪問中 2:確定

    def dfs(u):
        color[u] = 1
        for v in adj[u]:
            if color[v] == 1:
                return True  # 後退辺
            if color[v] == 0 and dfs(v):
                return True
        color[u] = 2
        return False

    for n in nodes:
        if color[n] == 0 and dfs(n):
            return True
    return False`;

const CODE_GO = `func hasCycle(nodes []string, edges [][2]string) bool {
	adj := map[string][]string{}
	for _, n := range nodes {
		adj[n] = []string{}
	}
	for _, e := range edges {
		u, v := e[0], e[1]
		adj[u] = append(adj[u], v)
	}

	color := map[string]int{} // 0:未訪問 1:訪問中 2:確定
	for _, n := range nodes {
		color[n] = 0
	}

	var dfs func(string) bool
	dfs = func(u string) bool {
		color[u] = 1
		for _, v := range adj[u] {
			if color[v] == 1 {
				return true // 後退辺
			}
			if color[v] == 0 && dfs(v) {
				return true
			}
		}
		color[u] = 2
		return false
	}

	for _, n := range nodes {
		if color[n] == 0 && dfs(n) {
			return true
		}
	}
	return false
}`;

export const directedCycleDetect: Lesson = {
  id: 'directed-cycle-detect',
  plate: 75,
  title: '有向グラフの閉路検出',
  pattern: '有向閉路検出 — 3 色 DFS',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '未訪問・訪問中・確定の 3 色で DFS し、訪問中の頂点へ戻る辺があれば閉路と判定する。',
  tags: ['グラフ', 'DFS', '閉路', '有向グラフ'],
  problem:
    'タスクの依存関係が有向グラフで与えられる。依存がぐるっと回っていて先に進めない状態（閉路）があるかを判定したい。\n\n頂点と有向辺の列が与えられる。閉路があれば true、なければ false を返せ。',
  inputSpec: '有向辺をカンマ区切りで入力する。形式は A->B。頂点は A〜F の 1 文字。例: A->B, B->C, C->A',
  outputSpec: '閉路があれば true、なければ false。',
  constraints: ['1 ≤ 頂点数 ≤ 8', '頂点は A〜F', '自己ループは入力しない', '同じ辺の重複は無視する'],
  applicability: [
    '有向グラフに閉路があるかだけ知りたい。',
    '依存関係が矛盾していないか（DAG か）を確認したい。',
    '再帰 DFS で辿れるサイズのグラフ。',
  ],
  counterexamples: [
    '無向グラフの閉路検出は「親に戻る辺」を別扱いする必要があり、この 3 色の判定とは少し違う。',
    '閉路そのもの（経路）を復元したいなら、親配列を持って戻す処理が必要。',
    '到達可能性だけなら普通の DFS/BFS で十分。',
  ],
  insight:
    'DFS 中の頂点を「訪問中（灰）」にしておくと、灰の頂点へ戻る辺は今まさに辿っている経路への後退辺になる。後退辺があることと有向閉路があることは同値。確定（黒）への辺は別経路の再訪なので閉路ではない。',
  pitfalls: [
    '無向グラフ用の「訪問済みなら閉路」と同じ判定をすると、有向グラフでは誤検出する。',
    '未訪問頂点からも DFS を始めないと、非連結な成分の閉路を見逃す。',
    '色を 2（確定）に戻すのを忘れると別経路を閉路と誤判定する。',
  ],
  complexity: { time: 'O(V + E)', space: 'O(V)', note: '各頂点・各辺を高々 1 回ずつ調べる。' },
  bruteForce: {
    name: '全パスを列挙して同じ頂点の再訪を探す',
    time: 'O(V! ) になりうる',
    space: 'O(V)',
    description: 'パスを全列挙すると組合せ爆発する。3 色 DFS なら一度の走査で判定できる。',
  },
  defaultInput: 'A->B, B->C, C->A',
  presets: [
    { label: '閉路あり', input: 'A->B, B->C, C->A' },
    { label: '閉路なし（DAG）', input: 'A->B, A->C, B->D, C->D' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '閉路あり', input: 'A->B, B->C, C->A', expect: 'true' },
    { label: '閉路なし（DAG）', input: 'A->B, A->C, B->D, C->D', expect: 'false' },
    { label: '非連結で閉路あり', input: 'A->B, C->D, D->C', expect: 'true' },
    { label: '頂点1つ', input: 'A->B', expect: 'false' },
  ],
  related: ['topological-sort', 'connected-components'],
};
