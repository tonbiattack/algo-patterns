import type {
  ArrayLayer,
  ArrayRange,
  BitLayer,
  Frame,
  GraphEdge,
  GraphLayer,
  GraphNode,
  IntervalLayer,
  ListLayer,
  MapLayer,
  Pointer,
  Step,
  TableLayer,
  TableLink,
  Tone,
  Trace,
  TreeLayer,
  TreeNode,
  Var,
} from './types';
import { InputError } from './parse';

/** 1 つのトレースに残せるステップ数の上限。可視化と再生の応答性を守るための歯止め。 */
export const MAX_TRACE_STEPS = 600;

/* ------------------------------------------------------------------ *
 * レイヤーのビルダー。教材ファイルを短く、一貫した形に保つためのもの。
 * ------------------------------------------------------------------ */

type ArrayOptions = Omit<ArrayLayer, 'kind' | 'values'>;

export function arr(values: (number | string | null)[], options: ArrayOptions = {}): ArrayLayer {
  // フレームを作った時点の値で固定する。参照を共有すると、後の更新が過去のステップに漏れる。
  return { kind: 'array', values: values.slice(), ...options };
}

export function table(
  rows: (number | string | null)[][],
  options: Omit<TableLayer, 'kind' | 'rows'> = {},
): TableLayer {
  return { kind: 'table', rows: rows.map((row) => row.slice()), ...options };
}

export function stack(items: (number | string)[], options: Omit<ListLayer, 'kind' | 'style' | 'items'> = {}): ListLayer {
  return { kind: 'list', style: 'stack', items: items.slice(), ...options };
}

export function queue(items: (number | string)[], options: Omit<ListLayer, 'kind' | 'style' | 'items'> = {}): ListLayer {
  return { kind: 'list', style: 'queue', items: items.slice(), ...options };
}

export function mapOf(
  entries: [string | number, string | number, Tone?][],
  options: Omit<MapLayer, 'kind' | 'entries'> = {},
): MapLayer {
  return {
    kind: 'map',
    entries: entries.map(([key, value, tone]) => ({ key, value, tone })),
    ...options,
  };
}

export function bits(bits: (0 | 1)[], options: Omit<BitLayer, 'kind' | 'bits'> = {}): BitLayer {
  return { kind: 'bit', bits: bits.slice(), ...options };
}

export function intervals(
  data: { start: number; end: number; label?: string; tone?: Tone }[],
  max: number,
  options: Omit<IntervalLayer, 'kind' | 'intervals' | 'max'> = {},
): IntervalLayer {
  return { kind: 'interval', intervals: data.map((interval) => ({ ...interval })), max, ...options };
}

/* ------------------------------------------------------------------ *
 * グラフ・木のレイアウト
 * ------------------------------------------------------------------ */

export interface GraphSpec {
  id: string;
  label?: string;
  tone?: Tone;
  badge?: string;
}

export interface GraphOptions {
  label?: string;
  layout?: 'circle' | 'grid' | 'line';
  columns?: number;
  width?: number;
  height?: number;
  directed?: boolean;
  /** 無向辺を 1 本だけ描くためのキー（既定は from-to をソート）。 */
  undirected?: boolean;
}

function positions(
  ids: string[],
  layout: 'circle' | 'grid' | 'line',
  columns: number,
  width: number,
  height: number,
): Map<string, { x: number; y: number }> {
  const result = new Map<string, { x: number; y: number }>();
  if (layout === 'circle') {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2 - 42;
    ids.forEach((id, i) => {
      const angle = -Math.PI / 2 + (i / Math.max(ids.length, 1)) * Math.PI * 2;
      result.set(id, {
        x: Math.round(cx + Math.cos(angle) * radius),
        y: Math.round(cy + Math.sin(angle) * radius),
      });
    });
    return result;
  }
  const cols = layout === 'line' ? ids.length : Math.max(1, columns);
  const rows = Math.ceil(ids.length / cols);
  const left = 48;
  const right = width - 48;
  const top = 40;
  const bottom = height - 40;
  ids.forEach((id, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = cols === 1 ? width / 2 : left + (col / (cols - 1)) * (right - left);
    const y = rows === 1 ? height / 2 : top + (row / (rows - 1)) * (bottom - top);
    result.set(id, { x: Math.round(x), y: Math.round(y) });
  });
  return result;
}

export function buildGraph(
  nodes: (GraphSpec | string)[],
  edges: { from: string; to: string; label?: string | number; tone?: Tone; directed?: boolean }[],
  options: GraphOptions = {},
): GraphLayer {
  const width = options.width ?? 560;
  const height = options.height ?? 300;
  const specs: GraphSpec[] = nodes.map((n) => (typeof n === 'string' ? { id: n } : n));
  const pos = positions(
    specs.map((n) => n.id),
    options.layout ?? 'circle',
    options.columns ?? 3,
    width,
    height,
  );
  const graphNodes: GraphNode[] = specs.map((n) => ({
    id: n.id,
    label: n.label ?? n.id,
    tone: n.tone,
    badge: n.badge,
    x: pos.get(n.id)?.x ?? 0,
    y: pos.get(n.id)?.y ?? 0,
  }));
  const graphEdges: GraphEdge[] = edges.map((e) => ({ ...e, directed: e.directed ?? options.directed ?? false }));
  return { kind: 'graph', label: options.label, nodes: graphNodes, edges: graphEdges, width, height };
}

/**
 * レベル順配列（LeetCode 形式）から木を組み立てる。null は空き。
 * 例: [3, 9, 20, null, null, 15, 7]
 */
export function buildTree(
  values: (number | string | null)[],
  options: {
    label?: string;
    tones?: Record<string, Tone>;
    badges?: Record<string, string>;
    width?: number;
    height?: number;
    nodeLabel?: (id: string, value: number | string) => string;
  } = {},
): TreeLayer {
  const width = options.width ?? 560;
  const height = options.height ?? 300;
  const present = values
    .map((value, index) => ({ value, index }))
    .filter((entry): entry is { value: number | string; index: number } => entry.value !== null);
  const presentIndex = new Set(present.map((entry) => entry.index));

  // 中間順で x 座標を決め、親子が左右に重ならないようにする。
  const order = new Map<number, number>();
  let next = 0;
  const walk = (index: number) => {
    if (!presentIndex.has(index)) return;
    walk(index * 2 + 1);
    order.set(index, next++);
    walk(index * 2 + 2);
  };
  walk(0);
  const total = Math.max(next, 1);
  const maxDepth = Math.max(...present.map((entry) => Math.floor(Math.log2(entry.index + 1))), 0);

  const edges: TreeLayer['edges'] = [];
  const nodes: TreeNode[] = present.map((entry) => {
    const depth = Math.floor(Math.log2(entry.index + 1));
    const parent = Math.floor((entry.index - 1) / 2);
    if (entry.index > 0 && presentIndex.has(parent)) {
      edges.push({ from: `n${parent}`, to: `n${entry.index}` });
    }
    const x =
      total === 1
        ? width / 2
        : 52 + ((order.get(entry.index) ?? 0) / (total - 1)) * (width - 104);
    const y = maxDepth === 0 ? 60 : 44 + (depth / maxDepth) * (height - 96);
    return {
      id: `n${entry.index}`,
      label: options.nodeLabel ? options.nodeLabel(`n${entry.index}`, entry.value) : String(entry.value),
      x: Math.round(x),
      y: Math.round(y),
      tone: options.tones?.[`n${entry.index}`],
      badge: options.badges?.[`n${entry.index}`],
    };
  });
  return { kind: 'tree', label: options.label, nodes, edges, width, height };
}

/** 木のノード id を level-order の index から引くための補助。 */
export function treeId(index: number): string {
  return `n${index}`;
}

/* ------------------------------------------------------------------ *
 * ステップとトレース
 * ------------------------------------------------------------------ */

export function vars(...pairs: (Var | [string, string | number, Tone?])[]): Var[] {
  return pairs.map((p) =>
    Array.isArray(p) ? { name: p[0], value: p[1], tone: p[2] } : p,
  );
}

/** ポインタ指定の省略記法: ptr(0, 'i') */
export function ptr(index: number, label: string, tone: Tone = 'active'): Pointer {
  return { index, label, tone };
}

/** 範囲指定の省略記法: range(0, 3, 'window') */
export function range(from: number, to: number, label?: string, tone: Tone = 'active'): ArrayRange {
  return { from, to, label, tone };
}

/** DP 表の遷移元を示す線。 */
export function link(
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  tone: Tone = 'compare',
): TableLink {
  return { fromRow, fromCol, toRow, toCol, tone };
}

export class TraceBuilder {
  private steps: Step[] = [];

  push(line: number, note: string, frame: Frame, options: { vars?: Var[]; detail?: string } = {}): this {
    if (this.steps.length >= MAX_TRACE_STEPS) {
      throw new InputError(
        `ステップが ${MAX_TRACE_STEPS} を超えました。入力を小さくすると最後まで再生できます。`,
      );
    }
    this.steps.push({ line, note, frame, vars: options.vars, detail: options.detail });
    return this;
  }

  done(output: string): Trace {
    if (this.steps.length === 0) throw new Error('trace must have at least one step');
    return { steps: this.steps, output };
  }
}

/** 教材のコードから「表示用に安全な行数」を得る。 */
export function lineCount(code: string): number {
  return code.replace(/\n$/, '').split('\n').length;
}
