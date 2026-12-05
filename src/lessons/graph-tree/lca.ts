import type { Lesson } from '../../engine/lesson';
import { arr, buildGraph, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface LcaInput {
  parent: number[];
  u: number;
  v: number;
}

function parse(raw: string): LcaInput {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「親配列 | u, v」の形式です（例: -1, 0, 0, 1, 1, 2, 2, 5 | 4, 6）。');
  }
  const parent = parseNumberList(parts[0], { min: 2, max: 12, name: '親配列' });
  const query = parseNumberList(parts[1], { min: 2, max: 2, name: '問い合わせ' });
  const n = parent.length;

  let rootCount = 0;
  for (let i = 0; i < n; i++) {
    const p = parent[i];
    if (p === -1) {
      rootCount++;
      continue;
    }
    if (p < 0 || p >= n) throw new InputError(`parent[${i}] = ${p} は範囲外です。-1 か 0 以上 ${n - 1} 以下にしてください。`);
    if (p === i) throw new InputError(`parent[${i}] = ${i} は自己ループです。根は -1 にしてください。`);
  }
  if (rootCount !== 1) throw new InputError(`根（parent が -1 の頂点）はちょうど 1 つ必要です（現在 ${rootCount} 個）。`);

  // cycle / disconnected check by climbing from every node
  const state = Array(n).fill(0); // 0=unseen,1=visiting,2=ok
  const climb = (start: number): boolean => {
    const path: number[] = [];
    let cur = start;
    while (state[cur] === 0) {
      state[cur] = 1;
      path.push(cur);
      const p = parent[cur];
      if (p === -1) {
        for (const node of path) state[node] = 2;
        return true;
      }
      cur = p;
    }
    if (state[cur] === 1) return false; // cycle
    for (const node of path) state[node] = 2;
    return true;
  };
  for (let i = 0; i < n; i++) {
    if (!climb(i)) throw new InputError('親配列に閉路があるか、根に到達できない頂点があります。木（根付き木）を入力してください。');
  }
  // connectivity: all nodes must reach the same root
  const root = parent.indexOf(-1);
  const reachesRoot = (start: number): boolean => {
    let cur = start;
    for (let step = 0; step < n; step++) {
      if (cur === -1) return false;
      if (cur === root) return true;
      cur = parent[cur];
    }
    return false;
  };
  for (let i = 0; i < n; i++) {
    if (!reachesRoot(i)) throw new InputError(`頂点 ${i} が根 ${root} に到達しません。入力は 1 本の根付き木にしてください。`);
  }

  const [u, v] = query;
  if (u < 0 || u >= n || v < 0 || v >= n) {
    throw new InputError(`問い合わせの頂点は 0 以上 ${n - 1} 以下にしてください。`);
  }
  return { parent, u, v };
}

function buildTreeGraph(parent: number[], highlight: number[], labels: Map<number, string>): ReturnType<typeof buildGraph> {
  const n = parent.length;
  const root = parent.indexOf(-1);
  const children: number[][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) {
    if (parent[i] !== -1) children[parent[i]].push(i);
  }
  for (let i = 0; i < n; i++) children[i].sort((a, b) => a - b);

  // BFS to assign depth and order
  const depth = Array(n).fill(0);
  const q: number[] = [root];
  for (let head = 0; head < q.length; head++) {
    const cur = q[head];
    for (const c of children[cur]) {
      depth[c] = depth[cur] + 1;
      q.push(c);
    }
  }
  const maxDepth = Math.max(...depth, 0);

  // compute x positions by inorder-like leaf spread
  const xPos = Array(n).fill(0);
  let nextX = 0;
  const assignX = (node: number): void => {
    if (children[node].length === 0) {
      xPos[node] = nextX++;
      return;
    }
    for (const c of children[node]) assignX(c);
    const first = xPos[children[node][0]];
    const last = xPos[children[node][children[node].length - 1]];
    xPos[node] = (first + last) / 2;
  };
  assignX(root);
  const total = Math.max(nextX - 1, 1);

  const width = 420;
  const height = 280;
  const nodes = Array.from({ length: n }, (_, i) => {
    const x = total === 0 ? width / 2 : 50 + (xPos[i] / total) * (width - 100);
    const y = maxDepth === 0 ? height / 2 : 45 + (depth[i] / maxDepth) * (height - 90);
    let tone: Tone = 'muted';
    if (highlight.includes(i)) tone = 'active';
    const badge = labels.get(i);
    return { id: String(i), label: String(i), x: Math.round(x), y: Math.round(y), tone, badge };
  });
  const edges = [] as { from: string; to: string }[];
  for (let i = 0; i < n; i++) {
    if (parent[i] !== -1) edges.push({ from: String(parent[i]), to: String(i) });
  }
  return {
    kind: 'graph',
    label: '根付き木（番号 = 頂点）',
    nodes,
    edges,
    width,
    height,
  };
}

function run(raw: string): Trace {
  const input = parse(raw);
  const parent = input.parent.slice();
  let u = input.u;
  let v = input.v;
  const n = parent.length;
  const t = new TraceBuilder();

  const LOG = Math.floor(Math.log2(Math.max(n - 1, 1))) + 1;
  const up: number[][] = Array.from({ length: n }, () => Array(LOG).fill(-1));
  const depth = Array(n).fill(0);

  // build children and depth by BFS from root
  const children: number[][] = Array.from({ length: n }, () => []);
  let root = 0;
  for (let i = 0; i < n; i++) {
    if (parent[i] === -1) root = i;
    else children[parent[i]].push(i);
  }
  for (let i = 0; i < n; i++) children[i].sort((a, b) => a - b);
  const order: number[] = [root];
  for (let head = 0; head < order.length; head++) {
    const cur = order[head];
    for (const next of children[cur]) {
      depth[next] = depth[cur] + 1;
      order.push(next);
    }
  }

  const upTable = () =>
    table(
      Array.from({ length: n }, (_, i) => up[i].map((val) => (val === -1 ? '-' : val))),
      {
        label: 'up[v][k]（2^k 個上の祖先、なければ -）',
        rowLabels: Array.from({ length: n }, (_, i) => String(i)),
        colLabels: Array.from({ length: LOG }, (_, k) => `2^${k}`),
        cellWidth: 44,
      },
    );

  t.push(2, `頂点数 n=${n}、持ち上げ段数 LOG=${LOG}。up テーブルと depth 配列を用意する。`, {
    graph: buildTreeGraph(parent, [u, v], new Map([[u, 'u'], [v, v === u ? 'u=v' : 'v']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)) })],
  }, { vars: vars(['n', n], ['LOG', LOG], ['u', u], ['v', v]) });

  for (let i = 0; i < n; i++) up[i][0] = parent[i];
  t.push(5, 'up[i][0] に親を入れる（1 個上の祖先）。根の親は -1。', {
    graph: buildTreeGraph(parent, [root], new Map([[root, 'root']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)) })],
    table: upTable(),
  }, { vars: vars(['root', root, 'active']) });

  t.push(9, `BFS で根 ${root} から各頂点の深さ depth を求める。`, {
    graph: buildTreeGraph(parent, [root], new Map([[root, 'root']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), marks: [{ index: root, tone: 'active' as const }] })],
    table: upTable(),
  }, { vars: vars(['root', root, 'active']) });

  // record depth fill
  t.push(16, `各頂点の depth が確定した。depth = [${depth.join(', ')}]。`, {
    graph: buildTreeGraph(parent, [], new Map()),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), marks: depth.map((_, i) => ({ index: i, tone: 'done' as const })) })],
    table: upTable(),
  }, { vars: vars(['depth', depth.join(','), 'done']) });

  for (let k = 1; k < LOG; k++) {
    for (let i = 0; i < n; i++) {
      const mid = up[i][k - 1];
      up[i][k] = mid === -1 ? -1 : up[mid][k - 1];
    }
    t.push(24, `k=${k}（2^${k} 個上）を埋める。up[i][${k}] = up[ up[i][${k - 1}] ][${k - 1}]。`, {
      graph: buildTreeGraph(parent, [], new Map()),
      arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)) })],
      table: upTable(),
    }, { vars: vars(['k', k, 'active'], ['2^k', 2 ** k]) });
  }

  t.push(27, `問い合わせ LCA(${input.u}, ${input.v}) を解く。まず深い方を浅い方に合わせる。`, {
    graph: buildTreeGraph(parent, [u, v], new Map([[u, 'u'], [v, v === u ? 'u=v' : 'v']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: u, label: 'u', tone: 'active' as const }, { index: v, label: 'v', tone: 'compare' as const }] })],
    table: upTable(),
  }, { vars: vars(['u', u], ['depth[u]', depth[u]], ['v', v], ['depth[v]', depth[v]]) });

  if (depth[u] < depth[v]) {
    const temp = u;
    u = v;
    v = temp;
    t.push(30, `depth[u] < depth[v] だったので u と v を入れ替え、u を深い方にする。`, {
      graph: buildTreeGraph(parent, [u, v], new Map([[u, 'u'], [v, 'v']])),
      arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: u, label: 'u', tone: 'active' as const }, { index: v, label: 'v', tone: 'compare' as const }] })],
      table: upTable(),
    }, { vars: vars(['u', u, 'active'], ['v', v, 'compare']) });
  }

  const diff = depth[u] - depth[v];
  t.push(33, `深さの差 diff = depth[u] - depth[v] = ${diff}。u を diff だけ持ち上げる。`, {
    graph: buildTreeGraph(parent, [u, v], new Map([[u, 'u'], [v, 'v']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: u, label: 'u', tone: 'active' as const }, { index: v, label: 'v', tone: 'compare' as const }] })],
    table: upTable(),
  }, { vars: vars(['diff', diff, 'active'], ['u', u]) });

  for (let k = 0; k < LOG; k++) {
    if (((diff >> k) & 1) === 1) {
      const nextU = up[u][k];
      t.push(35, `diff の bit ${k}（2^${k}）が立っているので u を ${u} から ${nextU} へ持ち上げる。`, {
        graph: buildTreeGraph(parent, [nextU, v], new Map([[nextU, 'u'], [v, 'v']])),
        arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: nextU, label: 'u', tone: 'active' as const }, { index: v, label: 'v', tone: 'compare' as const }] })],
        table: upTable(),
      }, { vars: vars(['k', k], ['u', nextU, 'active'], ['v', v]) });
      u = nextU;
    }
  }

  t.push(37, `深さを揃えた結果: u=${u}, v=${v}。`, {
    graph: buildTreeGraph(parent, [u, v], new Map([[u, 'u'], [v, v === u ? 'u=v' : 'v']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: u, label: 'u', tone: 'active' as const }, { index: v, label: 'v', tone: 'compare' as const }] })],
    table: upTable(),
  }, { vars: vars(['u', u, 'active'], ['v', v, 'compare']) });

  if (u === v) {
    t.push(37, `u と v が同じ頂点 ${u} になった。これが LCA。`, {
      graph: buildTreeGraph(parent, [u], new Map([[u, 'LCA']])),
      arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: u, label: 'LCA', tone: 'done' as const }] })],
      table: upTable(),
    }, { vars: vars(['答え', u, 'done']) });
    return t.done(String(u));
  }

  for (let k = LOG - 1; k >= 0; k--) {
    if (up[u][k] !== -1 && up[u][k] !== up[v][k]) {
      const nextU = up[u][k];
      const nextV = up[v][k];
      t.push(40, `k=${k}: up[u][k]=${nextU}, up[v][k]=${nextV} は異なるので、まだ LCA より下。2 つとも持ち上げる。`, {
        graph: buildTreeGraph(parent, [nextU, nextV], new Map([[nextU, 'u'], [nextV, 'v']])),
        arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: nextU, label: 'u', tone: 'active' as const }, { index: nextV, label: 'v', tone: 'compare' as const }] })],
        table: upTable(),
      }, { vars: vars(['k', k], ['u', nextU, 'active'], ['v', nextV, 'compare']) });
      u = nextU;
      v = nextV;
    } else {
      const uu = up[u][k];
      const vv = up[v][k];
      t.push(40, `k=${k}: up[u][k]=${uu}, up[v][k]=${vv} は同じか到達不能。飛び越すと LCA を通り過ぎるので動かさない。`, {
        graph: buildTreeGraph(parent, [u, v], new Map([[u, 'u'], [v, 'v']])),
        arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: u, label: 'u', tone: 'active' as const }, { index: v, label: 'v', tone: 'compare' as const }] })],
        table: upTable(),
      }, { vars: vars(['k', k], ['u', u], ['v', v]) });
    }
  }

  const ans = up[u][0];
  t.push(43, `いま u と v は LCA の直下にいる。親 up[u][0] = ${ans} が LCA。`, {
    graph: buildTreeGraph(parent, [ans], new Map([[ans, 'LCA']])),
    arrays: [arr(depth, { label: 'depth', subLabels: Array.from({ length: n }, (_, i) => String(i)), pointers: [{ index: ans, label: 'LCA', tone: 'done' as const }] })],
    table: upTable(),
  }, { vars: vars(['答え', ans, 'done']) });
  return t.done(String(ans));
}

const CODE_TS = `function lca(parent: number[], u: number, v: number): number {
  const n = parent.length;
  const LOG = Math.floor(Math.log2(n)) + 1;
  const up: number[][] = Array.from({ length: n }, () => Array(LOG).fill(-1));
  const depth = Array(n).fill(0);
  for (let i = 0; i < n; i++) up[i][0] = parent[i];
  const children: number[][] = Array.from({ length: n }, () => []);
  let root = 0;
  for (let i = 0; i < n; i++) {
    if (parent[i] === -1) root = i;
    else children[parent[i]].push(i);
  }
  const order: number[] = [root];
  for (let head = 0; head < order.length; head++) {
    const cur = order[head];
    for (const next of children[cur]) {
      depth[next] = depth[cur] + 1;
      order.push(next);
    }
  }
  for (let k = 1; k < LOG; k++) {
    for (let i = 0; i < n; i++) {
      const mid = up[i][k - 1];
      up[i][k] = mid === -1 ? -1 : up[mid][k - 1];
    }
  }
  if (depth[u] < depth[v]) {
    const temp = u;
    u = v;
    v = temp;
  }
  let diff = depth[u] - depth[v];
  for (let k = 0; k < LOG; k++) {
    if (((diff >> k) & 1) === 1) u = up[u][k];
  }
  if (u === v) return u;
  for (let k = LOG - 1; k >= 0; k--) {
    if (up[u][k] !== -1 && up[u][k] !== up[v][k]) {
      u = up[u][k];
      v = up[v][k];
    }
  }
  return up[u][0];
}`;

const CODE_PY = `def lca(parent, u, v):
    n = len(parent)
    LOG = n.bit_length()
    up = [[-1] * LOG for _ in range(n)]
    depth = [0] * n
    for i in range(n):
        up[i][0] = parent[i]
    children = [[] for _ in range(n)]
    root = 0
    for i in range(n):
        if parent[i] == -1:
            root = i
        else:
            children[parent[i]].append(i)
    order = [root]
    head = 0
    while head < len(order):
        cur = order[head]
        head += 1
        for nxt in children[cur]:
            depth[nxt] = depth[cur] + 1
            order.append(nxt)
    for k in range(1, LOG):
        for i in range(n):
            mid = up[i][k - 1]
            up[i][k] = -1 if mid == -1 else up[mid][k - 1]
    if depth[u] < depth[v]:
        u, v = v, u
    diff = depth[u] - depth[v]
    for k in range(LOG):
        if ((diff >> k) & 1) == 1:
            u = up[u][k]
    if u == v:
        return u
    for k in range(LOG - 1, -1, -1):
        if up[u][k] != -1 and up[u][k] != up[v][k]:
            u = up[u][k]
            v = up[v][k]
    return up[u][0]`;

const CODE_GO = `func lca(parent []int, u, v int) int {
	n := len(parent)
	LOG := bits.Len(uint(n))
	up := make([][]int, n)
	for i := 0; i < n; i++ {
		up[i] = make([]int, LOG)
		for k := 0; k < LOG; k++ {
			up[i][k] = -1
		}
	}
	depth := make([]int, n)
	for i := 0; i < n; i++ {
		up[i][0] = parent[i]
	}
	children := make([][]int, n)
	root := 0
	for i := 0; i < n; i++ {
		if parent[i] == -1 {
			root = i
		} else {
			children[parent[i]] = append(children[parent[i]], i)
		}
	}
	order := []int{root}
	for head := 0; head < len(order); head++ {
		cur := order[head]
		for _, next := range children[cur] {
			depth[next] = depth[cur] + 1
			order = append(order, next)
		}
	}
	for k := 1; k < LOG; k++ {
		for i := 0; i < n; i++ {
			mid := up[i][k-1]
			if mid == -1 {
				up[i][k] = -1
			} else {
				up[i][k] = up[mid][k-1]
			}
		}
	}
	if depth[u] < depth[v] {
		u, v = v, u
	}
	diff := depth[u] - depth[v]
	for k := 0; k < LOG; k++ {
		if ((diff >> k) & 1) == 1 {
			u = up[u][k]
		}
	}
	if u == v {
		return u
	}
	for k := LOG - 1; k >= 0; k-- {
		if up[u][k] != -1 && up[u][k] != up[v][k] {
			u = up[u][k]
			v = up[v][k]
		}
	}
	return up[u][0]
}`;

export const lcaLesson: Lesson = {
  id: 'lca',
  plate: 70,
  title: '二分累乗法による LCA',
  pattern: 'LCA — 二分累乗法（Binary Lifting）',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '2^k 個上の祖先テーブルを前計算し、2 つの頂点の深さを揃えてから同時に持ち上げて最小共通祖先を求める。',
  tags: ['木', 'LCA', 'Binary Lifting', 'ダブリング'],
  problem:
    '根付き木で 2 頂点 u, v の最小共通祖先（LCA: u と v の両方の祖先で最も深い頂点）を求めたい。各頂点の親を表す配列（根は -1）と問い合わせ u, v が与えられる。二分累乗法（binary lifting）で LCA の頂点番号を返せ。',
  inputSpec: '「親配列 | u, v」の形式で入力する。親配列は頂点 0..n-1 の親を順に並べ、根は -1。例: -1, 0, 0, 1, 1, 2, 2, 5 | 4, 6',
  outputSpec: 'LCA の頂点番号を整数で返す。',
  constraints: ['2 ≤ 頂点数 ≤ 12', '親配列はちょうど 1 つの根を持つ根付き木', '閉路・非連結は不可', 'u, v は 0 以上 n-1 以下'],
  applicability: [
    '根付き木で 2 点の共通祖先や距離を繰り返し求めたい。',
    '木が固定で問い合わせが複数ある（前計算 O(n log n) を活かせる）。',
    '祖先へのジャンプを 2^k 単位でまとめたい。',
  ],
  counterexamples: [
    'グラフが木でない（閉路あり・非連結）場合は LCA の前提が崩れる。',
    '木の形が変わる（辺の追加削除）なら静的な binary lifting は作り直しが必要。',
    '問い合わせが 1 回だけなら、親をたどる素朴法でも十分で実装が簡単。',
  ],
  insight:
    '任意の距離の持ち上げは 2 の冪の和に分解できる。up[v][k] = 「v の 2^k 個上」を持てば、深さ合わせも「LCA の直下まで同時に跳ぶ」も O(log n) 回のジャンプで済む。',
  pitfalls: [
    '深さ合わせを先に行わないと、同時ジャンプの判定がずれる。',
    '同時ジャンプは「同じにならない限り跳ぶ」。同じになるところまで跳ぶと LCA を通り過ぎる。',
    'up の 2^k は 2^(k-1) を 2 回使う（doubling）。mid が -1 のときは -1 のままにする。',
  ],
  complexity: { time: '前計算 O(n log n)・問い合わせ O(log n)', space: 'O(n log n)', note: 'up テーブルが n × log n を持つ。' },
  bruteForce: {
    name: '親ポインタを 1 段ずつたどる',
    time: '前計算 O(1)・問い合わせ O(n)',
    space: 'O(n)',
    description: '深い方を 1 段ずつ上げて深さを揃え、その後 2 つを同時に 1 段ずつ上げる。偏った木では毎回 O(n) かかる。',
  },
  defaultInput: '-1, 0, 0, 1, 1, 2, 2, 5 | 4, 6',
  presets: [
    { label: '基本', input: '-1, 0, 0, 1, 1, 2, 2, 5 | 4, 6' },
    { label: '同じ頂点（境界）', input: '-1, 0, 0, 1, 1 | 3, 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '-1, 0, 0, 1, 1, 2, 2, 5 | 4, 6', expect: '0' },
    { label: '同じ頂点（境界）', input: '-1, 0, 0, 1, 1 | 3, 3', expect: '3' },
    { label: '片方が祖先', input: '-1, 0, 0, 1, 1, 2, 2, 5 | 1, 4', expect: '1' },
    { label: '一直線の端どうし', input: '-1, 0, 1, 2, 3 | 4, 2', expect: '2' },
  ],
  related: ['tree-dfs', 'tree-diameter'],
};
