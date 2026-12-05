/** 可視化レイヤーの共通型。すべて JSON 化できるプレーンな値で、ステップごとの完全なスナップショットを表す。 */

export type Tone = 'active' | 'compare' | 'done' | 'warn' | 'muted';

export interface Pointer {
  index: number;
  label: string;
  tone?: Tone;
}

export interface ArrayRange {
  /** 開始インデックス（含む） */
  from: number;
  /** 終了インデックス（含む） */
  to: number;
  label?: string;
  tone?: Tone;
}

export interface CellMark {
  index: number;
  tone: Tone;
  note?: string;
}

export interface ArrayLayer {
  kind: 'array';
  label?: string;
  values: (number | string | null)[];
  pointers?: Pointer[];
  ranges?: ArrayRange[];
  marks?: CellMark[];
  /** セル内の値の下に出す小さな注記 */
  subLabels?: (string | undefined)[];
  /** 添字の開始値。既定は 0。 */
  indexBase?: 0 | 1;
  /** 値を表示しない（添字だけを見せたい）場合 */
  hideValues?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export interface TableLink {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  tone?: Tone;
  label?: string;
}

export interface TableLayer {
  kind: 'table';
  label?: string;
  rows: (number | string | null)[][];
  rowLabels?: (number | string)[];
  colLabels?: (number | string)[];
  marks?: { row: number; col: number; tone: Tone }[];
  links?: TableLink[];
  indexBase?: 0 | 1;
  cellWidth?: number;
}

export interface ListLayer {
  kind: 'list';
  style: 'stack' | 'queue';
  label?: string;
  /** 先頭が底（stack）または先頭（queue）。 */
  items: (number | string)[];
  marks?: { index: number; tone: Tone }[];
  /** 底・先頭に付ける注記 */
  headLabel?: string;
}

export interface MapEntry {
  key: string | number;
  value: string | number;
  tone?: Tone;
}

export interface MapLayer {
  kind: 'map';
  label?: string;
  entries: MapEntry[];
}

export interface GraphNode {
  id: string;
  label?: string;
  x: number;
  y: number;
  tone?: Tone;
  badge?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  label?: string | number;
  tone?: Tone;
  directed?: boolean;
}

export interface GraphLayer {
  kind: 'graph';
  label?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  width?: number;
  height?: number;
}

export interface TreeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  tone?: Tone;
  badge?: string;
}

export interface TreeEdge {
  from: string;
  to: string;
  tone?: Tone;
}

export interface TreeLayer {
  kind: 'tree';
  label?: string;
  nodes: TreeNode[];
  edges: TreeEdge[];
  width?: number;
  height?: number;
}

export interface Interval {
  start: number;
  end: number;
  label?: string;
  tone?: Tone;
}

export interface IntervalLayer {
  kind: 'interval';
  label?: string;
  max: number;
  intervals: Interval[];
  cursor?: number;
}

export interface BitLayer {
  kind: 'bit';
  label?: string;
  /** 左が上位ビット。 */
  bits: (0 | 1)[];
  marks?: { index: number; tone: Tone }[];
  valueLabel?: string;
}

export type Layer =
  | ArrayLayer
  | TableLayer
  | ListLayer
  | MapLayer
  | GraphLayer
  | TreeLayer
  | IntervalLayer
  | BitLayer;

/** 1 ステップの描画内容。レイヤーは同時に複数出せる（例: 配列 + Map）。 */
export interface Frame {
  arrays?: ArrayLayer[];
  table?: TableLayer;
  lists?: ListLayer[];
  maps?: MapLayer[];
  graph?: GraphLayer;
  tree?: TreeLayer;
  intervals?: IntervalLayer;
  bits?: BitLayer;
  caption?: string;
}

export interface Var {
  name: string;
  value: string | number;
  tone?: Tone;
}

/** 実行トレースの 1 ステップ。frame はその時点の完全な状態。 */
export interface Step {
  /** コードの行番号（1 始まり、TypeScript 版が基準） */
  line: number;
  /** 現在の処理を短く表す文 */
  note: string;
  /** 補足説明（任意） */
  detail?: string;
  vars?: Var[];
  frame: Frame;
}

export interface Trace {
  steps: Step[];
  /** 最終的な答え。テストはこの文字列を照合する。 */
  output: string;
}
