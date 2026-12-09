import type { Lesson } from '../../engine/lesson';
import { arr, mapOf, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { GraphLayer, Trace } from '../../engine/types';

const CODE_TS = `class DetectSquares {
  private cnt = new Map<string, number>();
  private points: [number, number][] = [];

  add(point: [number, number]): void {
    const [x, y] = point;
    const key = x + ',' + y;
    this.cnt.set(key, (this.cnt.get(key) ?? 0) + 1);
    this.points.push([x, y]);
  }

  count(point: [number, number]): number {
    const [x, y] = point;
    let ans = 0;
    for (const [px, py] of this.points) {
      if (px === x || py === y) continue;
      if (Math.abs(px - x) !== Math.abs(py - y)) continue;
      const c1 = this.cnt.get(x + ',' + py) ?? 0;
      const c2 = this.cnt.get(px + ',' + y) ?? 0;
      ans += c1 * c2;
    }
    return ans;
  }
}`;

const CODE_PYTHON = `class DetectSquares:
    def __init__(self):
        self.cnt = {}
        self.points = []

    def add(self, point):
        x, y = point
        key = (x, y)
        self.cnt[key] = self.cnt.get(key, 0) + 1
        self.points.append((x, y))

    def count(self, point):
        x, y = point
        ans = 0
        for px, py in self.points:
            if px == x or py == y:
                continue
            if abs(px - x) != abs(py - y):
                continue
            ans += self.cnt.get((x, py), 0) * self.cnt.get((px, y), 0)
        return ans`;

const CODE_GO = `type DetectSquares struct {
	cnt    map[[2]int]int
	points [][2]int
}

func Constructor() DetectSquares {
	return DetectSquares{cnt: map[[2]int]int{}, points: [][2]int{}}
}

func (ds *DetectSquares) Add(point []int) {
	x, y := point[0], point[1]
	key := [2]int{x, y}
	ds.cnt[key]++
	ds.points = append(ds.points, key)
}

func abs(x int) int {
	if x < 0 {
		return -x
	}
	return x
}

func (ds *DetectSquares) Count(point []int) int {
	x, y := point[0], point[1]
	ans := 0
	for _, p := range ds.points {
		px, py := p[0], p[1]
		if px == x || py == y {
			continue
		}
		if abs(px-x) != abs(py-y) {
			continue
		}
		ans += ds.cnt[[2]int{x, py}] * ds.cnt[[2]int{px, y}]
	}
	return ans
}`;

type Op = { kind: 'add' | 'count'; x: number; y: number };

function parse(raw: string): Op[] {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    throw new InputError('操作を 1 行ずつ入力してください（例: add 3 10）。');
  }
  const ops: Op[] = [];
  for (const line of lines) {
    const m = line.match(/^(add|count)\s+(-?\d+)\s+(-?\d+)$/i);
    if (!m) {
      throw new InputError(`「${line}」を操作として読めません。形式: "add x y" または "count x y"。`);
    }
    const kind = m[1].toLowerCase() as 'add' | 'count';
    const x = Number(m[2]);
    const y = Number(m[3]);
    if (x < 0 || y < 0 || x > 1000 || y > 1000) {
      throw new InputError('座標は 0 以上 1000 以下にしてください。');
    }
    ops.push({ kind, x, y });
  }
  if (ops.length > 20) {
    throw new InputError('操作は 20 行までにしてください。');
  }
  const hasCount = ops.some((o) => o.kind === 'count');
  if (!hasCount) {
    throw new InputError('少なくとも 1 つの count 操作を含めてください。');
  }
  return ops;
}

function key(x: number, y: number): string {
  return `${x},${y}`;
}

function buildPointGraph(
  points: [number, number][],
  cnt: Map<string, number>,
  highlight: { x: number; y: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[],
): GraphLayer {
  // Collect unique points with bounds
  const unique = new Map<string, { x: number; y: number; c: number }>();
  for (const [x, y] of points) {
    const k = key(x, y);
    unique.set(k, { x, y, c: cnt.get(k) ?? 0 });
  }
  for (const h of highlight) {
    const k = key(h.x, h.y);
    if (!unique.has(k)) unique.set(k, { x: h.x, y: h.y, c: cnt.get(k) ?? 0 });
  }
  const entries = Array.from(unique.values());
  const xs = entries.map((p) => p.x);
  const ys = entries.map((p) => p.y);
  const minX = Math.min(...xs, 0);
  const maxX = Math.max(...xs, 10);
  const minY = Math.min(...ys, 0);
  const maxY = Math.max(...ys, 10);
  const pad = 40;
  const width = 420;
  const height = 320;
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scaleX = (width - pad * 2) / spanX;
  const scaleY = (height - pad * 2) / spanY;

  const toneOf = (x: number, y: number): 'active' | 'compare' | 'done' | 'warn' | 'muted' | undefined => {
    const h = highlight.find((p) => p.x === x && p.y === y);
    return h?.tone;
  };

  const nodes = entries.map((p) => {
    const k = key(p.x, p.y);
    return {
      id: k,
      label: `(${p.x},${p.y})`,
      x: Math.round(pad + (p.x - minX) * scaleX),
      y: Math.round(height - pad - (p.y - minY) * scaleY),
      tone: toneOf(p.x, p.y),
      badge: p.c > 1 ? `x${p.c}` : undefined,
    };
  });

  return { kind: 'graph', label: 'points', nodes, edges: [], width, height };
}

export const detectSquares: Lesson = {
  id: 'detect-squares',
  plate: 183,
  title: 'Detect Squares',
  pattern: '点の個数マップで対角を探す',
  category: 'math',
  difficulty: 'intermediate',
  summary:
    '点を追加しながら、クエリ点と軸平行な正方形を作れる点の組を数える。対角候補を走査し、残り 2 点の個数を掛け合わせる。',
  tags: ['hash-map', 'geometry', 'design'],
  problem:
    '2D 平面上の点を追加する add(x,y) と、点 (x,y) を 1 つの頂点として含む軸平行な正方形の個数を返す count(x,y) を実装せよ。正方形の辺は軸に平行で、面積は正でなければならない。同じ座標の点が複数回追加されることがある。',
  inputSpec:
    '操作を 1 行ずつ入力する。例:\nadd 3 10\nadd 11 2\nadd 3 2\ncount 11 10\nadd 11 2\ncount 11 10',
  outputSpec: '各 count 操作の結果を順にスペース区切りで返す。',
  constraints: ['0 <= x, y <= 1000', 'add と count の合計回数は 5000 以下（可視化入力は 20 行まで）', 'count は少なくとも 1 回含める'],
  applicability: [
    'クエリ点を固定したとき、対角の点が決まれば正方形が一意に決まる問題。',
    '点の重複を個数として持ち、組み合わせ数を掛け算で数えたいとき。',
  ],
  counterexamples: [
    '軸平行でない（回転した）正方形まで数える場合は条件が変わる。',
    '点数が非常に多く対角走査が重い場合は、座標ごとの索引など別の工夫が必要。',
  ],
  insight:
    'クエリ点 (x,y) と対角候補 (px,py) が正方形を作る条件は、x!=px かつ y!=py かつ |px-x| == |py-y|。このとき残りの 2 点は (x,py) と (px,y) に確定するので、答えはその 2 点の出現回数の積を全候補で足したもの。',
  pitfalls: [
    '同じ x または同じ y の点は対角になれず、面積 0 になるので除外する。',
    '|px-x| == |py-y|（辺の長さが等しい）を確認しないと長方形を数えてしまう。',
    '同じ座標の点が複数ある場合、個数を掛け合わせる（1 とみなさない）。',
  ],
  complexity: { time: 'add O(1), count O(p)', space: 'O(p)', note: 'p は追加済み点の数。count は既存点を 1 回走査する。' },
  defaultInput: `add 3 10
add 11 2
add 3 2
count 11 10
count 3 2
add 11 2
count 11 10`,
  presets: [
    {
      label: '基本',
      input: `add 3 10
add 11 2
add 3 2
count 11 10
count 3 2
add 11 2
count 11 10`,
    },
    {
      label: '重複点',
      input: `add 1 1
add 2 2
add 1 2
add 2 2
add 1 2
count 2 1`,
    },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw): Trace => {
    const ops = parse(raw);
    const t = new TraceBuilder();
    const cnt = new Map<string, number>();
    const points: [number, number][] = [];
    const outputs: number[] = [];

    t.push(2, '点の個数マップ cnt と点リスト points を空で初期化する。', {
      graph: buildPointGraph(points, cnt, []),
      maps: [mapOf([], { label: 'cnt（座標→個数）' })],
    }, {
      vars: vars(['points', 0], ['count結果数', 0]),
    });

    for (const op of ops) {
      if (op.kind === 'add') {
        const k = key(op.x, op.y);
        cnt.set(k, (cnt.get(k) ?? 0) + 1);
        points.push([op.x, op.y]);
        t.push(8, `add(${op.x}, ${op.y}): 点を追加する。cnt[${k}] = ${cnt.get(k)}。`, {
          graph: buildPointGraph(points, cnt, [{ x: op.x, y: op.y, tone: 'active' }]),
          maps: [mapOf(Array.from(cnt.entries()).map(([kk, v]) => [kk, v] as [string, number]), { label: 'cnt（座標→個数）' })],
        }, {
          vars: vars(['op', `add ${op.x} ${op.y}`, 'active'], ['points', points.length]),
        });
      } else {
        // count
        let ans = 0;
        // find one illustrative diagonal if exists
        let example: { px: number; py: number; c1: number; c2: number } | null = null;
        for (const [px, py] of points) {
          if (px === op.x || py === op.y) continue;
          if (Math.abs(px - op.x) !== Math.abs(py - op.y)) continue;
          const c1 = cnt.get(key(op.x, py)) ?? 0;
          const c2 = cnt.get(key(px, op.y)) ?? 0;
          if (c1 * c2 > 0 && !example) example = { px, py, c1, c2 };
          ans += c1 * c2;
        }
        outputs.push(ans);

        const highlights: { x: number; y: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = [
          { x: op.x, y: op.y, tone: 'active' },
        ];
        let detail = `対角候補を走査し、|px-x| == |py-y| を満たす点から (x,py),(px,y) の個数を掛ける。`;
        if (example) {
          highlights.push({ x: example.px, y: example.py, tone: 'compare' });
          highlights.push({ x: op.x, y: example.py, tone: 'done' });
          highlights.push({ x: example.px, y: op.y, tone: 'done' });
          detail = `例: 対角 (${example.px},${example.py}) が有効。(${op.x},${example.py}) の個数 ${example.c1} × (${example.px},${op.y}) の個数 ${example.c2} を加算。`;
        }
        t.push(17, `count(${op.x}, ${op.y}): 軸平行な正方形の個数は ${ans}。`, {
          graph: buildPointGraph(points, cnt, highlights),
          arrays: [arr(outputs.slice(), { label: 'count結果', indexBase: 0 })],
        }, {
          vars: vars(['op', `count ${op.x} ${op.y}`], ['ans', ans, 'done']),
          detail,
        });
      }
    }

    const output = outputs.join(' ');
    t.push(22, `全操作が完了。count の結果は "${output}"。`, {
      graph: buildPointGraph(points, cnt, []),
      arrays: [arr(outputs.slice(), { label: 'count結果（最終）', indexBase: 0 })],
    }, {
      vars: vars(['結果', output, 'done']),
    });
    return t.done(output);
  },
  cases: [
    {
      label: '基本',
      input: `add 3 10
add 11 2
add 3 2
count 11 10
count 3 2
add 11 2
count 11 10`,
      expect: '1 0 2',
    },
    {
      label: '重複点',
      input: `add 1 1
add 2 2
add 1 2
add 2 2
add 1 2
count 2 1`,
      expect: '4',
    },
    {
      label: '正方形なし',
      input: `add 1 1
add 2 3
count 5 5`,
      expect: '0',
    },
  ],
  related: ['set-matrix-zeroes', 'rotate-image'],
};
