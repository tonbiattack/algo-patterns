import type { Lesson } from '../../engine/lesson';
import { arr, ptr, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function coordinateCompress(values: number[]): number[] {
  const sorted: number[] = Array.from(new Set(values)).sort((a, b) => a - b);
  const indexByValue = new Map<number, number>();
  for (let i = 0; i < sorted.length; i++) {
    indexByValue.set(sorted[i], i);
  }
  const compressed: number[] = [];
  for (let i = 0; i < values.length; i++) {
    compressed.push(indexByValue.get(values[i]) ?? 0);
  }
  return compressed;
}`;

const CODE_PY = `def coordinate_compress(values):
    sorted_vals = sorted(set(values))
    index_by_value = {}
    for i, v in enumerate(sorted_vals):
        index_by_value[v] = i
    compressed = []
    for v in values:
        compressed.append(index_by_value[v])
    return compressed`;

const CODE_GO = `func coordinateCompress(values []int) []int {
	sorted := make([]int, 0)
	seen := map[int]bool{}
	for _, v := range values {
		if !seen[v] {
			seen[v] = true
			sorted = append(sorted, v)
		}
	}
	sort.Ints(sorted)
	indexByValue := map[int]int{}
	for i, v := range sorted {
		indexByValue[v] = i
	}
	compressed := make([]int, 0, len(values))
	for _, v := range values {
		compressed = append(compressed, indexByValue[v])
	}
	return compressed
}`;

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 1, max: 12, name: '値' });
}

function fmt(nums: number[]): string {
  return nums.join(', ');
}

function run(raw: string): Trace {
  const values = parse(raw);
  const t = new TraceBuilder();
  const sorted = Array.from(new Set(values)).sort((a, b) => a - b);
  const indexByValue = new Map<number, number>();

  t.push(1, `入力は [${fmt(values)}]。重複を除いて昇順に並べると座標の順番が作れる。`, {
    arrays: [arr(values, { label: 'values' })],
    caption: '入力',
  }, { vars: vars(['要素数', values.length]) });

  t.push(2, `重複を除いた昇順列は [${fmt(sorted)}]。この並びが圧縮後の番号になる。`, {
    arrays: [arr(values, { label: 'values' }), arr(sorted, { label: 'sorted unique' })],
    caption: '値を順番に並べる',
  }, { vars: vars(['種類数', sorted.length]) });

  for (let i = 0; i < sorted.length; i++) {
    indexByValue.set(sorted[i], i);
    t.push(4, `sorted[${i}] = ${sorted[i]} に番号 ${i} を割り当てる。`, {
      arrays: [arr(sorted, { label: 'sorted unique', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'done' as const }] })],
      maps: [{ kind: 'map', label: 'indexByValue', entries: sorted.slice(0, i + 1).map((v, idx) => ({ key: v, value: idx, tone: idx === i ? 'active' as const : 'done' as const })) }],
      caption: '値→番号の対応を作る',
    }, { vars: vars(['値', sorted[i]], ['番号', i, 'active']) });
  }

  const compressed: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    const idx = indexByValue.get(v) ?? 0;
    compressed.push(idx);
    t.push(9, `values[${i}] = ${v} は番号 ${idx} に置き換わる。`, {
      arrays: [
        arr(values, { label: 'values', pointers: [ptr(i, 'i', 'active')], marks: [{ index: i, tone: 'active' as const }] }),
        arr(compressed, { label: 'compressed', marks: compressed.map((_, j) => ({ index: j, tone: j === i ? 'active' as const : 'done' as const })) }),
      ],
      caption: '元の順序で置き換える',
    }, { vars: vars(['i', i], ['値', v], ['番号', idx, 'done']) });
  }

  t.push(12, `圧縮結果は [${fmt(compressed)}]。大小関係は元のまま。`, {
    arrays: [arr(values, { label: 'values' }), arr(compressed, { label: 'compressed', marks: compressed.map((_, i) => ({ index: i, tone: 'done' as const })) })],
    caption: '完了',
  }, { vars: vars(['答え', fmt(compressed), 'done']) });

  return t.done(fmt(compressed));
}

export const coordinateCompression: Lesson = {
  id: 'coordinate-compression',
  plate: 42,
  title: '座標圧縮',
  pattern: 'Coordinate Compression — 順位付け',
  category: 'array-string',
  difficulty: 'basic',
  summary: '値の大小関係だけを残して、重複なしの順位番号に置き換える。',
  tags: ['Coordinate Compression', 'ソート', 'ハッシュ'],
  problem:
    '点数が 100, 5, 100, 20 のように飛び飛びでも、大小関係だけ分かれば十分な場面がある。整数列 values が与えられたとき、各値を「小さい順の順位番号（0 始まり）」に置き換えた列を返せ。同じ値は同じ番号にする。',
  inputSpec: 'カンマ区切りの整数列を入力する。例: 100, 5, 100, 20',
  outputSpec: '各要素を圧縮した順位番号の列（カンマ区切り）。',
  constraints: ['1 ≤ 要素数 ≤ 10^5（教材例は短い）', '値は整数（負数も可）', '同じ値は同じ番号'],
  applicability: [
    '値の範囲が広いが、必要なのは大小関係だけ。',
    '配列や Fenwick Tree の添字として使いたい。',
    '重複をまとめて順番を付けたい。',
  ],
  counterexamples: [
    '値の差そのもの（距離や金額差）が必要なら、圧縮すると失われる。',
    '値が最初から 0..n-1 に収まっているなら圧縮は不要。',
    '大小関係ではなく出現回数だけが必要なら、頻度表で十分。',
  ],
  insight:
    '重複を除いてソートした列は「値 → 順位」の辞書になる。元の配列をこの辞書で引き直せば、値の飛びは消えても「どちらが大きいか」は保たれる。',
  pitfalls: [
    '重複を除かないと、同じ値に別番号が付いて大小関係が壊れる。',
    'ソートは昇順にする。降順にすると番号の意味が逆になる。',
    '元の配列の順序は変えず、番号に置き換えるだけにする。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: '重複除去後のソートが支配的。置き換え自体は O(n)。' },
  bruteForce: {
    name: '毎回「自分より小さい値」を数える',
    time: 'O(n^2)',
    space: 'O(n)',
    description: '各要素について他の値を調べて順位を作る。正しいが重複した比較が多い。',
  },
  defaultInput: '100, 5, 100, 20',
  presets: [
    { label: '基本', input: '100, 5, 100, 20' },
    { label: '負数あり', input: '3, -2, 3, 0' },
    { label: 'すでに小さい', input: '2, 0, 1, 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '100, 5, 100, 20', expect: '2, 0, 2, 1' },
    { label: '負数あり', input: '3, -2, 3, 0', expect: '2, 0, 2, 1' },
    { label: '1 要素', input: '42', expect: '0' },
    { label: '同じ値だけ', input: '7, 7, 7', expect: '0, 0, 0' },
  ],
  related: ['fenwick-tree', 'most-frequent-number'],
};