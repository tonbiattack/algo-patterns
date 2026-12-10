export type ComplexityKind = 'time' | 'space';
export type ComplexityCase = 'worst' | 'average' | 'amortized' | 'best';

export interface ComplexityQuestion {
  id: string;
  kind: ComplexityKind;
  caseType: ComplexityCase;
  /** 予測の対象になったコード。行番号は表示時に振る。 */
  code: string;
  /** 入力規模と前提。ここが曖昧な問題は入れない。 */
  premise: string;
  choices: string[];
  answer: number;
  explanation: string;
  /** 「n = この値なら何回くらいか」の実例 */
  opsExample: {
    n: number;
    count: (n: number) => number;
    note: string;
  };
  /** 関連する比較ページ（任意） */
  compareId?: string;
  lessonId?: string;
}

export const COMPLEXITY_LABEL: Record<ComplexityCase, string> = {
  worst: '最悪',
  average: '平均',
  amortized: '償却',
  best: '最良',
};

export const COMPLEXITY_KIND_LABEL: Record<ComplexityKind, string> = {
  time: '時間計算量',
  space: '空間計算量',
};

export const COMPLEXITY_QUIZ: ComplexityQuestion[] = [
  {
    id: 'sum-loop',
    kind: 'time',
    caseType: 'worst',
    code: `function sum(a: number[]): number {
  let total = 0;
  for (let i = 0; i < a.length; i += 1) {
    total += a[i];
  }
  return total;
}`,
    premise: '配列 a の長さを n とする。各要素は 1 回ずつ読む。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: '要素を先頭から 1 回ずつ見るだけ。ループ回数は n に比例する。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら加算は 1,000 回' },
  },
  {
    id: 'pair-loop',
    kind: 'time',
    caseType: 'worst',
    code: `for (let i = 0; i < n; i += 1) {
  for (let j = i + 1; j < n; j += 1) {
    check(a[i], a[j]);
  }
}`,
    premise: '内側のループは i + 1 から n の手前まで回る。',
    choices: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
    answer: 2,
    explanation: '比較回数は n(n-1)/2。最高次の項は n^2。',
    opsExample: {
      n: 1000,
      count: (n) => (n * (n - 1)) / 2,
      note: 'n = 1,000 なら約 499,500 回',
    },
  },
  {
    id: 'binary-search',
    kind: 'time',
    caseType: 'worst',
    code: `let lo = 0;
let hi = a.length - 1;
while (lo <= hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (a[mid] === target) return mid;
  if (a[mid] < target) lo = mid + 1;
  else hi = mid - 1;
}`,
    premise: '配列 a は昇順にソート済み。見つからない場合も含めた最悪を考える。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 1,
    explanation: '1 回の比較で候補が半分になる。候補が 1 つになるまでの回数は log2 n。',
    opsExample: { n: 1000, count: (n) => Math.ceil(Math.log2(n)), note: 'n = 1,000 なら約 10 回' },
    lessonId: 'binary-search-answer',
  },
  {
    id: 'sort-then-scan',
    kind: 'time',
    caseType: 'worst',
    code: `a.sort((x, y) => x - y);
let best = 0;
for (let i = 1; i < n; i += 1) {
  best = Math.max(best, a[i] - a[i - 1]);
}`,
    premise: '比較ソートを使う。走査は 1 回だけ。',
    choices: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(n + log n)'],
    answer: 1,
    explanation: '比較ソートが O(n log n)、走査が O(n)。大きいほうを残す。',
    opsExample: {
      n: 1000,
      count: (n) => n * Math.log2(n),
      note: 'n = 1,000 ならソートの比較が約 9,966 回',
    },
  },
  {
    id: 'hash-insert',
    kind: 'time',
    caseType: 'average',
    code: `const seen = new Map<number, number>();
for (let i = 0; i < n; i += 1) {
  seen.set(a[i], i);
}`,
    premise: 'ハッシュの衝突は平均的に少ないものとする（平均の場合）。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: '1 回の挿入が平均 O(1) なので、n 回で平均 O(n)。最悪は衝突次第で悪化する。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら挿入 1,000 回' },
    lessonId: 'two-sum',
  },
  {
    id: 'dynamic-array-push',
    kind: 'time',
    caseType: 'amortized',
    code: `const list: number[] = [];
for (let i = 0; i < n; i += 1) {
  list.push(i);
}`,
    premise: '配列は容量が足りなくなると 2 倍に伸びる（再配置）。n 回 push したときの 1 回あたりを償却で考える。',
    choices: ['O(1)（償却）', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 0,
    explanation:
      '再配置は容量 1, 2, 4, … のときだけ起き、合計コピー回数は 2n 未満。n 回で割ると 1 回あたり定数なので償却 O(1)。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 ならコピー総数は 2,047 回程度' },
  },
  {
    id: 'fib-naive',
    kind: 'time',
    caseType: 'worst',
    code: `function fib(k: number): number {
  if (k <= 1) return k;
  return fib(k - 1) + fib(k - 2);
}`,
    premise: 'メモ化はしない。引数 k = n で呼ぶ。',
    choices: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
    answer: 3,
    explanation: '同じ部分問題を何度も計算する。呼び出し回数はフィボナッチ数と同じ速さで増える。',
    opsExample: {
      n: 30,
      count: (n) => Math.round(1.618 ** n / Math.sqrt(5)),
      note: 'n = 30 なら呼び出しは約 130 万回',
    },
  },
  {
    id: 'fib-memo',
    kind: 'time',
    caseType: 'worst',
    code: `const memo = new Map<number, number>();
function fib(k: number): number {
  if (k <= 1) return k;
  if (memo.has(k)) return memo.get(k)!;
  const value = fib(k - 1) + fib(k - 2);
  memo.set(k, value);
  return value;
}`,
    premise: 'メモ化あり。k = n で呼ぶ。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(2^n)'],
    answer: 2,
    explanation: '各部分問題は 1 回だけ計算され、状態は n 個。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら計算は約 1,000 回' },
  },
  {
    id: 'bfs-list',
    kind: 'time',
    caseType: 'worst',
    code: `const queue = [start];
const seen = new Set([start]);
while (queue.length > 0) {
  const node = queue.shift()!;
  for (const next of adj[node]) {
    if (!seen.has(next)) {
      seen.add(next);
      queue.push(next);
    }
  }
}`,
    premise: '頂点数 n、辺数 m の隣接リスト。各辺は両方向から 1 回ずつ見る。',
    choices: ['O(n)', 'O(m)', 'O(n + m)', 'O(n * m)'],
    answer: 2,
    explanation: '各頂点を 1 回、各辺を定数回たどる。',
    opsExample: { n: 1000, count: (n) => n, note: '頂点 1,000・辺 3,000 なら約 4,000 回の確認' },
    lessonId: 'shortest-path-bfs',
  },
  {
    id: 'dijkstra-heap',
    kind: 'time',
    caseType: 'worst',
    code: `// 二分ヒープを使った Dijkstra
const dist = Array(n).fill(Infinity);
const pq = new MinHeap();
dist[start] = 0;
pq.push([0, start]);
while (pq.size() > 0) {
  const [d, node] = pq.pop();
  if (d > dist[node]) continue;
  for (const [next, weight] of adj[node]) {
    const nd = d + weight;
    if (nd < dist[next]) {
      dist[next] = nd;
      pq.push([nd, next]);
    }
  }
}`,
    premise: '二分ヒープ。頂点数 n、辺数 m。負の辺は無い。',
    choices: ['O(n + m)', 'O((n + m) log n)', 'O(n^2)', 'O(n * m)'],
    answer: 1,
    explanation: '辺の緩和が m 回、ヒープ操作が O(log n)。',
    opsExample: { n: 1000, count: (n) => n * Math.log2(n), note: 'n = 1,000・m = 3,000 なら log の付いた項が支配的' },
    lessonId: 'dijkstra',
    compareId: 'bfs-vs-dijkstra',
  },
  {
    id: 'union-find',
    kind: 'time',
    caseType: 'worst',
    code: `function union(a: number, b: number) {
  const ra = find(a);
  const rb = find(b);
  if (ra === rb) return;
  if (rank[ra] < rank[rb]) parent[ra] = rb;
  else if (rank[ra] > rank[rb]) parent[rb] = ra;
  else {
    parent[rb] = ra;
    rank[ra] += 1;
  }
}`,
    premise: '経路圧縮とランク付けの両方を行う。n 回の union の合計を考える。',
    choices: ['O(1)', 'O(log n)', 'O(n α(n))（実質 O(n)）', 'O(n^2)'],
    answer: 2,
    explanation: 'アッカーマンの逆関数 α(n) は実用上ほぼ定数。合計は n α(n)。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら α(n) は 4 程度' },
  },
  {
    id: 'quicksort-worst',
    kind: 'time',
    caseType: 'worst',
    code: `function quickSort(a: number[]): number[] {
  if (a.length <= 1) return a;
  const pivot = a[0];
  const left = a.slice(1).filter((x) => x < pivot);
  const right = a.slice(1).filter((x) => x >= pivot);
  return [...quickSort(left), pivot, ...quickSort(right)];
}`,
    premise: '毎回、最小値（または最大値）がピボットになる最悪の入力を考える。',
    choices: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
    answer: 2,
    explanation: '分割が 0 件と n-1 件に偏ると、深さ n の再帰で毎回 n 件をコピーする。',
    opsExample: {
      n: 1000,
      count: (n) => (n * (n + 1)) / 2,
      note: 'n = 1,000 なら約 500,500 回',
    },
  },
  {
    id: 'quicksort-avg',
    kind: 'time',
    caseType: 'average',
    code: `// ピボットをランダムに選ぶクイックソート
function quickSort(a: number[]): number[] {
  if (a.length <= 1) return a;
  const pi = Math.floor(Math.random() * a.length);
  const pivot = a[pi];
  const rest = a.filter((_, i) => i !== pi);
  const left = rest.filter((x) => x < pivot);
  const right = rest.filter((x) => x >= pivot);
  return [...quickSort(left), pivot, ...quickSort(right)];
}`,
    premise: 'ピボットは一様ランダムに選ぶ。入力は任意。平均の場合を考える。',
    choices: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(n!)'],
    answer: 1,
    explanation: '平均すると分割は両側にほぼ半分ずつ。期待深さは log n。',
    opsExample: {
      n: 1000,
      count: (n) => n * Math.log2(n),
      note: 'n = 1,000 なら約 9,966 回',
    },
  },
  {
    id: 'string-concat',
    kind: 'time',
    caseType: 'worst',
    code: `let result = '';
for (let i = 0; i < n; i += 1) {
  result += chars[i];
}`,
    premise: '文字列はイミュータブルで、+= のたびに新しい文字列を作る。',
    choices: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
    answer: 2,
    explanation: 'i 文字目までの文字列を毎回作り直すので、コピー量は 1+2+…+n。',
    opsExample: {
      n: 1000,
      count: (n) => (n * (n + 1)) / 2,
      note: 'n = 1,000 なら約 500,500 文字をコピー',
    },
  },
  {
    id: 'two-pointer',
    kind: 'time',
    caseType: 'worst',
    code: `let left = 0;
let right = a.length - 1;
while (left < right) {
  const sum = a[left] + a[right];
  if (sum === target) return [left, right];
  if (sum < target) left += 1;
  else right -= 1;
}`,
    premise: '配列 a は昇順にソート済み。見つからない場合も含む。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: 'left と right は合わせて最大 n 回しか動かない。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 ならポインタは最大 1,000 回動く' },
    lessonId: 'two-sum-sorted',
    compareId: 'two-pointers-vs-hash',
  },
  {
    id: 'subsets-enum',
    kind: 'time',
    caseType: 'worst',
    code: `function subsets(items: number[]): number[][] {
  const out: number[][] = [];
  const total = 1 << items.length;
  for (let mask = 0; mask < total; mask += 1) {
    const part: number[] = [];
    for (let i = 0; i < items.length; i += 1) {
      if (mask & (1 << i)) part.push(items[i]);
    }
    out.push(part);
  }
  return out;
}`,
    premise: '要素数 n。すべての部分集合を列挙する。',
    choices: ['O(n)', 'O(n^2)', 'O(2^n)', 'O(n!)'],
    answer: 2,
    explanation: '部分集合は 2^n 個。1 個あたり最大 n 回見るので O(n 2^n) だが、支配項は 2^n。',
    opsExample: { n: 20, count: (n) => 2 ** n, note: 'n = 20 なら約 104 万通り' },
    lessonId: 'subsets',
  },
  {
    id: 'permutations-enum',
    kind: 'time',
    caseType: 'worst',
    code: `function permute(items: number[]): number[][] {
  if (items.length <= 1) return [items];
  const out: number[][] = [];
  for (let i = 0; i < items.length; i += 1) {
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const p of permute(rest)) out.push([items[i], ...p]);
  }
  return out;
}`,
    premise: '要素数 n。すべての順列を列挙する。',
    choices: ['O(n^2)', 'O(2^n)', 'O(n log n)', 'O(n!)'],
    answer: 3,
    explanation: '順列は n! 通り。1 通り作るのに n 回のコピーがかかる。',
    opsExample: { n: 8, count: (n) => {
      let value = 1;
      for (let i = 2; i <= n; i += 1) value *= i;
      return value;
    }, note: 'n = 8 なら 40,320 通り' },
  },
  {
    id: 'prefix-sum-build',
    kind: 'time',
    caseType: 'worst',
    code: `const prefix = new Array(n + 1).fill(0);
for (let i = 0; i < n; i += 1) {
  prefix[i + 1] = prefix[i] + a[i];
}`,
    premise: '配列 a の長さ n。累積和を 1 回作る。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: '各要素を 1 回ずつ足すだけ。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら 1,000 回の加算' },
    lessonId: 'prefix-sum',
  },
  {
    id: 'sliding-window-max',
    kind: 'time',
    caseType: 'worst',
    code: `const dq: number[] = [];
for (let i = 0; i < n; i += 1) {
  while (dq.length > 0 && a[dq[dq.length - 1]] <= a[i]) dq.pop();
  dq.push(i);
  if (dq[0] <= i - k) dq.shift();
  if (i >= k - 1) out.push(a[dq[0]]);
}`,
    premise: '長さ n の配列、窓の幅 k。各要素は両端のキューに 1 回ずつ入る。',
    choices: ['O(n)', 'O(n log n)', 'O(n * k)', 'O(n^2)'],
    answer: 0,
    explanation: '各添字は高々 1 回 push され、1 回 pop される。合計 O(n)。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら push/pop は合わせて 2,000 回未満' },
    lessonId: 'sliding-window-max',
  },
  {
    id: 'array-copy-space',
    kind: 'space',
    caseType: 'worst',
    code: `function copy(a: number[]): number[] {
  const out = new Array(a.length);
  for (let i = 0; i < a.length; i += 1) {
    out[i] = a[i];
  }
  return out;
}`,
    premise: '長さ n の配列をコピーする。入力と出力以外の作業領域は定数。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: '出力用に長さ n の配列を確保する。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら 1,000 個の領域' },
  },
  {
    id: 'dfs-stack-space',
    kind: 'space',
    caseType: 'worst',
    code: `function dfs(node: TreeNode | null, depth: number): number {
  if (!node) return depth;
  return Math.max(dfs(node.left, depth + 1), dfs(node.right, depth + 1));
}`,
    premise: '木が 1 本の鎖（各節点が子を 1 つだけ持つ）で、節点数 n。再帰の呼び出しスタックを考える。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: '偏った木では深さが n になり、呼び出しスタックも n 段になる。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 ならスタックは 1,000 段' },
    lessonId: 'maximum-depth-of-binary-tree',
  },
  {
    id: 'hash-map-space',
    kind: 'space',
    caseType: 'worst',
    code: `const index = new Map<string, number>();
for (const word of words) {
  index.set(word, index.get(word) ?? 0 + 1);
}`,
    premise: '相異なる単語が n 個。1 語あたりの保存コストは単語長に依存しないものとする。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: 'n 個のキーと値を保持する。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら 1,000 件のエントリ' },
    lessonId: 'group-anagrams',
  },
  {
    id: 'inplace-reverse-space',
    kind: 'space',
    caseType: 'worst',
    code: `let left = 0;
let right = a.length - 1;
while (left < right) {
  [a[left], a[right]] = [a[right], a[left]];
  left += 1;
  right -= 1;
}`,
    premise: '入力配列をその場で反転する。出力用の配列は作らない。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 0,
    explanation: '添字 2 つと一時変数だけ。入力そのものを書き換える。',
    opsExample: { n: 1000, count: () => 1, note: '追加の領域は定数個' },
  },
  {
    id: 'dp-table-space',
    kind: 'space',
    caseType: 'worst',
    code: `const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));
for (let i = 1; i <= n; i += 1) {
  for (let w = 0; w <= W; w += 1) {
    dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - weight[i]] + value[i]);
  }
}`,
    premise: '品物 n 個、容量 W。2 次元の DP 表を全部持つ。',
    choices: ['O(n)', 'O(W)', 'O(n + W)', 'O(n * W)'],
    answer: 3,
    explanation: '表のマスは (n+1) × (W+1) 個。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000・W = 1,000 なら 100 万マス' },
    lessonId: 'knapsack',
  },
  {
    id: 'merge-sort-space',
    kind: 'space',
    caseType: 'worst',
    code: `function mergeSort(a: number[]): number[] {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  const left = mergeSort(a.slice(0, mid));
  const right = mergeSort(a.slice(mid));
  return merge(left, right);
}`,
    premise: 'マージソート。slice で左右を作り、merge で新しい配列を返す。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 2,
    explanation: '再帰の各段で合計 n 個の配列を作るが、同時に保持するのは O(n)。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら作業用に約 1,000 個' },
  },
  {
    id: 'memo-table-space',
    kind: 'space',
    caseType: 'worst',
    code: `const memo = new Array(n + 1).fill(-1);
function solve(k: number): number {
  if (k <= 1) return k;
  if (memo[k] !== -1) return memo[k];
  memo[k] = solve(k - 1) + solve(k - 2);
  return memo[k];
}`,
    premise: 'メモ化用に長さ n+1 の配列を確保する。',
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    answer: 2,
    explanation: 'n+1 個のマスを保持する。',
    opsExample: { n: 1000, count: (n) => n, note: 'n = 1,000 なら 1,001 マス' },
  },
];

export function getComplexityQuestion(id: string): ComplexityQuestion | undefined {
  return COMPLEXITY_QUIZ.find((question) => question.id === id);
}

export function formatOps(question: ComplexityQuestion, n: number): string {
  const raw = question.opsExample.count(n);
  return Math.round(raw).toLocaleString('ja-JP');
}


