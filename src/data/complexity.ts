/**
 * 計算量の比較ページで使うデータ。
 *
 * ここに置くのは「理論曲線」と「決定的な入力での操作回数」の 2 種類だけ。
 * 実測値は実行時間ではなく操作回数（比較・参照）で数える。実行時間は
 * マシンや言語の実装に左右され、教材の主張を支える根拠にならないため。
 */

export interface ComplexityCurve {
  id: string;
  label: string;
  /** 表示用の数式 */
  formula: string;
  /** 操作回数の見積もり。n は 1 以上。 */
  ops: (n: number) => number;
  /** 曲線の色 */
  tone: 'muted' | 'active' | 'compare' | 'done' | 'warn';
  note: string;
}

export const CURVES: ComplexityCurve[] = [
  {
    id: 'constant',
    label: '定数',
    formula: 'O(1)',
    ops: () => 1,
    tone: 'muted',
    note: '入力の大きさに関係なく、同じ回数の操作で終わる。配列の添字アクセスや Map の参照がこれにあたる。',
  },
  {
    id: 'log',
    label: '対数',
    formula: 'O(log n)',
    ops: (n) => Math.max(1, Math.ceil(Math.log2(n + 1))),
    tone: 'active',
    note: '1 回の操作で候補が半分になる。二分探索が代表例で、n が 2 倍になっても操作は 1 回しか増えない。',
  },
  {
    id: 'linear',
    label: '線形',
    formula: 'O(n)',
    ops: (n) => n,
    tone: 'compare',
    note: '入力を 1 回走査する。n が 2 倍なら操作も 2 倍。',
  },
  {
    id: 'n-log-n',
    label: '線形対数',
    formula: 'O(n log n)',
    ops: (n) => n * Math.log2(Math.max(2, n)),
    tone: 'done',
    note: '分割して半分ずつ処理し、最後に統合する。マージソートや、比較によるソートの下限にあたる。',
  },
  {
    id: 'quadratic',
    label: '二乗',
    formula: 'O(n²)',
    ops: (n) => n * n,
    tone: 'warn',
    note: 'すべての組を調べる。n が 2 倍なら操作は 4 倍。入力が 1 万を超えると現実的でなくなる。',
  },
  {
    id: 'exponential',
    label: '指数',
    formula: 'O(2ⁿ)',
    ops: (n) => 2 ** n,
    tone: 'warn',
    note: '部分集合をすべて試すなど、n が 1 増えるだけで操作が 2 倍になる。n = 20 を超えると現実的でない。',
  },
];

/** 指数曲線を描く上限。これを超える n では曲線を打ち切る（計算しない）。 */
export const EXPONENTIAL_LIMIT = 20;

/** スライダーの上限。 */
export const MAX_N = 64;

/** スライダーの下限。 */
export const MIN_N = 1;

export interface MeasuredAlgorithm {
  id: string;
  label: string;
  /** 対応する教材の id（無い場合は null） */
  lessonId: string | null;
  /** 数えている操作 */
  counts: string;
  /** 決定的な入力での操作回数。n は入力サイズ。 */
  ops: (n: number) => number;
  /** 何を入力にしているか */
  inputNote: string;
  /** 計測を打ち切る n（重い処理を UI で回さないため） */
  limit: number;
}

/** 二分探索。見つからない値を探し、比較回数を数える。 */
function binarySearchComparisons(n: number): number {
  const lo = 0;
  let hi = n - 1;
  let comparisons = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    comparisons += 1;
    hi = mid - 1; // 常に小さい側へ進み、見つからない値を作る
  }
  return comparisons;
}

/** 2 つの整列済み配列をマージするときの比較回数。交互に並ぶ入力を最悪ケースとする。 */
function mergeComparisons(n: number): number {
  const left = Array.from({ length: n }, (_, i) => i * 2);
  const right = Array.from({ length: n }, (_, i) => i * 2 + 1);
  let i = 0;
  let j = 0;
  let comparisons = 0;
  while (i < left.length && j < right.length) {
    comparisons += 1;
    if (left[i] <= right[j]) i += 1;
    else j += 1;
  }
  return comparisons;
}

/** 2 数の和（ハッシュ版）。各要素で 1 回の参照を行う。 */
function twoSumLookups(n: number): number {
  return n;
}

export const MEASURED: MeasuredAlgorithm[] = [
  {
    id: 'binary-search',
    label: '二分探索（比較回数）',
    lessonId: 'binary-search-bound',
    counts: '比較',
    ops: binarySearchComparisons,
    inputNote: '0..n−1 の配列から、存在しない値を探す（常に小さい側へ進む最悪ケース）',
    limit: 100_000,
  },
  {
    id: 'merge',
    label: '整列済み配列のマージ（比較回数）',
    lessonId: 'merge-sorted-arrays',
    counts: '比較',
    ops: mergeComparisons,
    inputNote: '偶数と奇数が交互に並ぶ 2 本の配列をマージする（比較が最も多くなる入力）',
    limit: 100_000,
  },
  {
    id: 'two-sum',
    label: '2 数の和・ハッシュ版（参照回数）',
    lessonId: 'two-sum',
    counts: '参照',
    ops: twoSumLookups,
    inputNote: '重複のない整数列を 1 回走査し、各要素で 1 回 Map を参照する',
    limit: 100_000,
  },
];

/** 曲線の値を、指数の上限で打ち切った表示用の値にする。 */
export function displayOps(curve: ComplexityCurve, n: number): number | null {
  if (curve.id === 'exponential' && n > EXPONENTIAL_LIMIT) return null;
  return curve.ops(n);
}

/** 数値を 3 桁区切りで表示する。 */
export function formatOps(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value >= 1e12) return `${(value / 1e12).toFixed(1)} 兆`;
  if (value >= 1e8) return `${(value / 1e8).toFixed(1)} 億`;
  if (value >= 1e4) return `${(value / 1e4).toFixed(1)} 万`;
  return Math.round(value).toLocaleString('ja-JP');
}

/** グラフの高さ（px）。 */
export const CHART_HEIGHT = 320;
export const CHART_WIDTH = 720;
