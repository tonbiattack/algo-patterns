export class StepLimitError extends Error {
  constructor() {
    super("ステップ上限に達しました");
    this.name = "StepLimitError";
  }
}

export const STEP_LIMIT = 20000;

let steps = 0;

function tick(trace: string[] | undefined, note: string) {
  steps += 1;
  if (steps > STEP_LIMIT) throw new StepLimitError();
  if (trace && trace.length < 8) trace.push(note);
}

export interface FixCandidate {
  code: string;
  correct: boolean;
}

export interface BugChallenge {
  id: string;
  title: string;
  category: string;
  pattern: string;
  prompt: string;
  code: string;
  buggyLine: number;
  fixes: FixCandidate[];
  failingInput: string;
  expected: string;
  why: string;
  counterexample: string;
  lessonIds: string[];
  broken: (input: string, trace?: string[]) => string;
  fixed: (input: string, trace?: string[]) => string;
}

export interface RunResult {
  ok: boolean;
  output?: string;
  error?: "step-limit" | "error";
  message?: string;
  trace: string[];
}

export function runGuarded(fn: (input: string, trace?: string[]) => string, input: string): RunResult {
  steps = 0;
  const trace: string[] = [];
  try {
    return { ok: true, output: fn(input, trace), trace };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof StepLimitError ? "step-limit" : "error",
      message: error instanceof Error ? error.message : String(error),
      trace,
    };
  }
}

const parseNumbers = (input: string) => input.split(",").map(Number);

function lowerBound(a: number[], target: number, trace?: string[]): string {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    tick(trace, `lo=${lo} hi=${hi}`);
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < target) lo = mid; // バグ: mid + 1 にすべき
    else hi = mid;
  }
  return String(lo);
}

function lowerBoundFixed(a: number[], target: number, trace?: string[]): string {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    tick(trace, `lo=${lo} hi=${hi}`);
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return String(lo);
}

function twoSum(nums: number[], target: number, trace?: string[]): string {
  for (let i = 0; i < nums.length; i += 1) {
    for (let j = i; j < nums.length; j += 1) {
      tick(trace, `i=${i} j=${j}`);
      if (nums[i] + nums[j] === target) return `${i},${j}`;
    }
  }
  return "-1,-1";
}

function twoSumFixed(nums: number[], target: number, trace?: string[]): string {
  for (let i = 0; i < nums.length; i += 1) {
    for (let j = i + 1; j < nums.length; j += 1) {
      tick(trace, `i=${i} j=${j}`);
      if (nums[i] + nums[j] === target) return `${i},${j}`;
    }
  }
  return "-1,-1";
}

function climbStairs(n: number, trace?: string[]): string {
  const dp = [0, 1]; // バグ: [1, 1] にすべき
  for (let i = 2; i <= n; i += 1) {
    tick(trace, `dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]}`);
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return String(dp[n]);
}

function climbStairsFixed(n: number, trace?: string[]): string {
  const dp = [1, 1];
  for (let i = 2; i <= n; i += 1) {
    tick(trace, `dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]}`);
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return String(dp[n]);
}

function knapsack(input: string, trace?: string[]): string {
  const [itemsPart, capPart] = input.split("/");
  const cap = Number(capPart);
  const dp = new Array(cap + 1).fill(0);
  for (const item of itemsPart.split(",")) {
    const [w, v] = item.split(":").map(Number);
    for (let j = w; j <= cap; j += 1) {
      tick(trace, `item ${w}/${v}: dp[${j}]`);
      dp[j] = Math.max(dp[j], dp[j - w] + v);
    }
  }
  return String(dp[cap]);
}

function knapsackFixed(input: string, trace?: string[]): string {
  const [itemsPart, capPart] = input.split("/");
  const cap = Number(capPart);
  const dp = new Array(cap + 1).fill(0);
  for (const item of itemsPart.split(",")) {
    const [w, v] = item.split(":").map(Number);
    for (let j = cap; j >= w; j -= 1) {
      tick(trace, `item ${w}/${v}: dp[${j}]`);
      dp[j] = Math.max(dp[j], dp[j - w] + v);
    }
  }
  return String(dp[cap]);
}

function maxNonOverlap(input: string, trace?: string[]): string {
  const intervals = input
    .split(",")
    .map((part) => part.split("-").map(Number))
    .sort((a, b) => a[0] - b[0]); // バグ: 終了時刻で並べるべき
  let count = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of intervals) {
    tick(trace, `[${start},${end}] lastEnd=${lastEnd}`);
    if (start >= lastEnd) {
      count += 1;
      lastEnd = end;
    }
  }
  return String(count);
}

function maxNonOverlapFixed(input: string, trace?: string[]): string {
  const intervals = input
    .split(",")
    .map((part) => part.split("-").map(Number))
    .sort((a, b) => a[1] - b[1]);
  let count = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of intervals) {
    tick(trace, `[${start},${end}] lastEnd=${lastEnd}`);
    if (start >= lastEnd) {
      count += 1;
      lastEnd = end;
    }
  }
  return String(count);
}

function longestUnique(input: string, trace?: string[]): string {
  const last = new Map<string, number>();
  let best = 0;
  let left = 0;
  for (let right = 0; right < input.length; right += 1) {
    tick(trace, `right=${right} left=${left}`);
    const char = input[right];
    if (last.has(char)) {
      left = last.get(char) as number;
    }
    last.set(char, right);
    best = Math.max(best, right - left + 1);
  }
  return String(best);
}

function longestUniqueFixed(input: string, trace?: string[]): string {
  const last = new Map<string, number>();
  let best = 0;
  let left = 0;
  for (let right = 0; right < input.length; right += 1) {
    tick(trace, `right=${right} left=${left}`);
    const char = input[right];
    if (last.has(char)) {
      left = Math.max(left, (last.get(char) as number) + 1);
    }
    last.set(char, right);
    best = Math.max(best, right - left + 1);
  }
  return String(best);
}
function heapOrder(values: number[], trace?: string[]): string {
  const heap = [...values];
  const siftDown = (start: number) => {
    let i = start;
    for (;;) {
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      let best = i;
      if (left < heap.length) best = left; // バグ: 値の比較がない
      if (right < heap.length && heap[right] > heap[best]) best = right;
      if (best === i) return;
      [heap[i], heap[best]] = [heap[best], heap[i]];
      i = best;
      tick(trace, `sift ${i}`);
    }
  };
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i -= 1) siftDown(i);
  const order: number[] = [];
  while (heap.length > 0) {
    order.push(heap[0]);
    const last = heap.pop() as number;
    if (heap.length > 0) {
      heap[0] = last;
      siftDown(0);
    }
  }
  return order.join(",");
}

function heapOrderFixed(values: number[], trace?: string[]): string {
  const heap = [...values];
  const siftDown = (start: number) => {
    let i = start;
    for (;;) {
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      let best = i;
      if (left < heap.length && heap[left] > heap[best]) best = left;
      if (right < heap.length && heap[right] > heap[best]) best = right;
      if (best === i) return;
      [heap[i], heap[best]] = [heap[best], heap[i]];
      i = best;
      tick(trace, `sift ${i}`);
    }
  };
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i -= 1) siftDown(i);
  const order: number[] = [];
  while (heap.length > 0) {
    order.push(heap[0]);
    const last = heap.pop() as number;
    if (heap.length > 0) {
      heap[0] = last;
      siftDown(0);
    }
  }
  return order.join(",");
}

function mergeLists(input: string, trace?: string[]): string {
  const [leftPart, rightPart] = input.split("|");
  const left = leftPart.split(",").filter(Boolean).map(Number);
  const right = rightPart.split(",").filter(Boolean).map(Number);
  const merged: number[] = [];
  while (left.length > 0 && right.length > 0) {
    tick(trace, `left=${left[0]} right=${right[0]}`);
    merged.push(left[0] < right[0] ? (right.shift() as number) : (left.shift() as number)); // バグ: 左右が逆
  }
  return [...merged, ...left, ...right].join(",");
}

function mergeListsFixed(input: string, trace?: string[]): string {
  const [leftPart, rightPart] = input.split("|");
  const left = leftPart.split(",").filter(Boolean).map(Number);
  const right = rightPart.split(",").filter(Boolean).map(Number);
  const merged: number[] = [];
  while (left.length > 0 && right.length > 0) {
    tick(trace, `left=${left[0]} right=${right[0]}`);
    merged.push(left[0] < right[0] ? (left.shift() as number) : (right.shift() as number));
  }
  return [...merged, ...left, ...right].join(",");
}

export const BUG_CHALLENGES: BugChallenge[] = [
  {
    id: "lower-bound",
    title: "a[mid] < target のときに無限ループする",
    category: "binary",
    pattern: "二分探索",
    prompt: "昇順配列 a と target が与えられます。target 以上の要素が最初に現れる位置を返してください。",
    code: `function lowerBound(a, target) {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < target) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return lo;
}`,
    buggyLine: 7,
    fixes: [
      { code: "      lo = mid + 1;", correct: true },
      { code: "      hi = mid - 1;", correct: false },
      { code: "      lo = mid + 0.5;", correct: false },
    ],
    failingInput: "1,3,5|4",
    expected: "2",
    why: "lo = mid のままだと、mid が lo と等しいときに区間が縮まりません。target が配列に無いと lo が動かず無限ループになります。",
    counterexample: "1,3,5 に 4 を探すと mid=1 のまま止まる。lo = mid + 1 なら [3,5] に絞られ、次で hi=1 になり終了する。",
    lessonIds: ["binary-search"],
    broken: (raw, trace) => {
      const [list, target] = raw.split("|");
      return lowerBound(parseNumbers(list), Number(target), trace);
    },
    fixed: (raw, trace) => {
      const [list, target] = raw.split("|");
      return lowerBoundFixed(parseNumbers(list), Number(target), trace);
    },
  },
  {
    id: "two-sum-same-index",
    title: "同じ要素を 2 回使ってしまう",
    category: "hash",
    pattern: "ハッシュ / 全探索",
    prompt: "配列 nums と target が与えられます。合計が target になる 2 つの添字を返してください（同じ要素は使えません）。",
    code: `function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i += 1) {
    for (let j = i; j < nums.length; j += 1) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return [-1, -1];
}`,
    buggyLine: 3,
    fixes: [
      { code: "    for (let j = i + 1; j < nums.length; j += 1) {", correct: true },
      { code: "    for (let j = 0; j < nums.length; j += 1) {", correct: false },
      { code: "    for (let j = i; j < nums.length - 1; j += 1) {", correct: false },
    ],
    failingInput: "3,3,6|6",
    expected: "0,1",
    why: "j を i から始めると、同じ要素を 2 回足せてしまいます。target が 2 倍の要素で作れるとき、[i, i] が返ります。",
    counterexample: "[3,3,6] に 6 を探すと、正解は 3+3 だが j=i だと nums[0]+nums[0] で [0,0] になる。",
    lessonIds: ["two-sum"],
    broken: (raw, trace) => {
      const [list, target] = raw.split("|");
      return twoSum(parseNumbers(list), Number(target), trace);
    },
    fixed: (raw, trace) => {
      const [list, target] = raw.split("|");
      return twoSumFixed(parseNumbers(list), Number(target), trace);
    },
  },
  {
    id: "climb-stairs-init",
    title: "DP の初期値が 1 つずれている",
    category: "dp",
    pattern: "動的計画法",
    prompt: "階段を 1 段か 2 段ずつ上るとき、n 段目までの上り方は何通りか返してください。",
    code: `function climbStairs(n) {
  const dp = [0, 1];
  for (let i = 2; i <= n; i += 1) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}`,
    buggyLine: 2,
    fixes: [
      { code: "  const dp = [1, 1];", correct: true },
      { code: "  const dp = [1, 2];", correct: false },
      { code: "  const dp = [2, 1];", correct: false },
    ],
    failingInput: "2",
    expected: "2",
    why: "0 段目にも「何も選ばない」1 通りがあるので dp[0] = 1。dp[0] = 0 のままだと、2 段目が dp[1] + dp[0] = 1 になってしまいます。",
    counterexample: "n=2 の正解は「1+1」「2」で 2 通り。dp[0]=0 だと 1 と答える。",
    lessonIds: ["climb-stairs"],
    broken: (raw, trace) => climbStairs(Number(raw), trace),
    fixed: (raw, trace) => climbStairsFixed(Number(raw), trace),
  },
  {
    id: "knapsack-order",
    title: "0/1 ナップサックが同じ品を何度も使ってしまう",
    category: "dp",
    pattern: "動的計画法",
    prompt: "重さと価値の組 (w:v) と容量 cap が与えられます。各品を 1 回だけ選べるときの最大価値を返してください。",
    code: `function knapsack(items, cap) {
  const dp = new Array(cap + 1).fill(0);
  for (const [w, v] of items) {
    for (let j = w; j <= cap; j += 1) {
      dp[j] = Math.max(dp[j], dp[j - w] + v);
    }
  }
  return dp[cap];
}`,
    buggyLine: 4,
    fixes: [
      { code: "    for (let j = cap; j >= w; j -= 1) {", correct: true },
      { code: "    for (let j = w; j < cap; j += 1) {", correct: false },
      { code: "    for (let j = 1; j <= cap; j += 1) {", correct: false },
    ],
    failingInput: "2:3,3:4/4",
    expected: "4",
    why: "小さい j から更新すると、同じ品を更新直後に再利用できます（無制限ナップサック）。0/1 では j を大きい側から回して、前の行の値だけを見ます。",
    counterexample: "w=2,v=3 を容量 4 に入れると、昇順では dp[4] = dp[2]+3 = 6 になり、同じ品を 2 回使ったことになる。",
    lessonIds: ["knapsack"],
    broken: (raw, trace) => knapsack(raw, trace),
    fixed: (raw, trace) => knapsackFixed(raw, trace),
  },
  {
    id: "greedy-sort-key",
    title: "終了時刻で並べるべきところを開始時刻で並べる",
    category: "greedy",
    pattern: "貪欲法",
    prompt: "区間 [start,end] の一覧から、重ならずに選べる区間の最大個数を返してください。",
    code: `function maxNonOverlap(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  let count = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= lastEnd) {
      count += 1;
      lastEnd = end;
    }
  }
  return count;
}`,
    buggyLine: 2,
    fixes: [
      { code: "  intervals.sort((a, b) => a[1] - b[1]);", correct: true },
      { code: "  intervals.sort((a, b) => b[0] - a[0]);", correct: false },
      { code: "  intervals.sort((a, b) => a[1] - b[1] || b[0] - a[0]);", correct: false },
    ],
    failingInput: "1-10,2-3,4-5",
    expected: "2",
    why: "選べる数を増やすには、早く終わる区間を優先します。開始順だと、長い区間を先に選んでしまい、後続を締め出します。",
    counterexample: "[1,10] を先に選ぶと [2,3] と [4,5] が入らない。終了順なら [2,3] → [4,5] の 2 個。",
    lessonIds: ["meeting-rooms", "merge-intervals"],
    broken: (raw, trace) => maxNonOverlap(raw, trace),
    fixed: (raw, trace) => maxNonOverlapFixed(raw, trace),
  },
  {
    id: "window-shrink",
    title: "重複を 1 回しか取り除かずに窓を縮める",
    category: "sliding",
    pattern: "スライディングウィンドウ",
    prompt: "文字列 s のうち、同じ文字を含まない最長の部分文字列の長さを返してください。",
    code: `function longestUnique(s) {
  const last = new Map();
  let best = 0;
  let left = 0;
  for (let right = 0; right < s.length; right += 1) {
    const char = s[right];
    if (last.has(char)) {
      left = last.get(char);
    }
    last.set(char, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    buggyLine: 7,
    fixes: [
      { code: "      left = Math.max(left, last.get(char) + 1);", correct: true },
      { code: "      left = last.get(char) + 1;", correct: false },
      { code: "      left = Math.max(left, last.get(char));", correct: false },
    ],
    failingInput: "abba",
    expected: "2",
    why: "見つけた位置まで戻すだけだと、窓に重複が残ったまま長さを数えてしまいます。直前の出現位置 + 1 と現在の left の大きい方へ進めます。",
    counterexample: "abba の最後の a で last[a] = 0 なので left が 0 に戻り、長さ 4 と数えてしまう。正しくは left = 1 で「ba」の 2。",
    lessonIds: ["longest-unique-substring"],
    broken: (raw, trace) => longestUnique(raw, trace),
    fixed: (raw, trace) => longestUniqueFixed(raw, trace),
  },
  {
    id: "heap-child",
    title: "ヒープの子を値で比べず左を選ぶ",
    category: "heap",
    pattern: "ヒープ",
    prompt: "配列を最大ヒープにして、大きい順に取り出した並びを返してください。",
    code: `function heapOrder(values) {
  const heap = [...values];
  const siftDown = (start) => {
    let i = start;
    for (;;) {
      const left = i * 2 + 1;
      const right = i * 2 + 2;
      let best = i;
      if (left < heap.length) best = left;
      if (right < heap.length && heap[right] > heap[best]) best = right;
      if (best === i) return;
      [heap[i], heap[best]] = [heap[best], heap[i]];
      i = best;
    }
  };
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i -= 1) siftDown(i);
  const order = [];
  while (heap.length > 0) {
    order.push(heap[0]);
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      siftDown(0);
    }
  }
  return order;
}`,
    buggyLine: 8,
    fixes: [
      { code: "      if (left < heap.length && heap[left] > heap[best]) best = left;", correct: true },
      { code: "      if (left < heap.length && heap[left] < heap[best]) best = left;", correct: false },
      { code: "      if (right < heap.length) best = right;", correct: false },
    ],
    failingInput: "1,3,2,5,4",
    expected: "5,4,3,2,1",
    why: "左の子が存在するだけで選ぶと、親より小さい子を上に持ち上げてヒープ条件が壊れます。左右の子を値で比べて、最も大きいものを選びます。",
    counterexample: "親 3・左 1 のとき、左を無条件に選ぶと 1 が上に来て、次に取り出す値が 5 の次に 1 になる。",
    lessonIds: ["heap-top-k"],
    broken: (raw, trace) => heapOrder(parseNumbers(raw), trace),
    fixed: (raw, trace) => heapOrderFixed(parseNumbers(raw), trace),
  },
  {
    id: "merge-compare",
    title: "マージの比較で左右を取り違える",
    category: "merge",
    pattern: "分割統治",
    prompt: "昇順に並んだ 2 つの配列を、昇順の 1 本にマージしてください。",
    code: `function merge(left, right) {
  const merged = [];
  while (left.length > 0 && right.length > 0) {
    merged.push(left[0] < right[0] ? right.shift() : left.shift());
  }
  return [...merged, ...left, ...right];
}`,
    buggyLine: 3,
    fixes: [
      { code: "    merged.push(left[0] < right[0] ? left.shift() : right.shift());", correct: true },
      { code: "    merged.push(left[0] > right[0] ? left.shift() : right.shift());", correct: false },
      { code: "    merged.push(left[0] > right[0] ? left.shift() : right.shift());", correct: false },
    ],
    failingInput: "1,3|2,4",
    expected: "1,2,3,4",
    why: "小さい方を先に取り出す必要があります。条件と取り出す側が逆だと、大きい方が先に並びます。",
    counterexample: "[1,3] と [2,4] で 1 < 2 のとき、right を取ると 2 が先頭になり [2,1,...] になる。",
    lessonIds: ["merge-sort"],
    broken: (raw, trace) => mergeLists(raw, trace),
    fixed: (raw, trace) => mergeListsFixed(raw, trace),
  },
];







