import type { CategoryId } from "../engine/lesson";

export interface CounterexamplePattern {
  id: string;
  title: string;
  category: CategoryId;
  naiveName: string;
  correctName: string;
  format: string;
  defaultInput: string;
  samples: { label: string; input: string; breaks: boolean }[];
  run: (raw: string) => { naive: string; correct: string } | null;
  invariant: string;
  explanation: string;
  lessonId?: string;
}

function numbers(raw: string): number[] | null {
  if (!raw.trim()) return null;
  const values = raw
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);
  return values.some((value) => Number.isNaN(value)) ? null : values;
}

function pairs(raw: string): number[][] | null {
  const out: number[][] = [];
  for (const part of raw.split(";")) {
    if (!part.trim()) continue;
    const values = part.split(",").map(Number);
    if (values.some((value) => Number.isNaN(value))) return null;
    out.push(values);
  }
  return out.length ? out : null;
}

function edges(
  raw: string,
): { v: number; list: [number, number, number][] } | null {
  const parsed = pairs(raw);
  if (!parsed) return null;
  const list: [number, number, number][] = [];
  let v = 0;
  for (const [a, b, w] of parsed) {
    if (a === undefined || b === undefined || w === undefined) return null;
    list.push([a, b, w]);
    v = Math.max(v, a, b);
  }
  return { v: v + 1, list };
}

function shortest(
  v: number,
  list: [number, number, number][],
  source: number,
): number[] {
  const dist = Array.from({ length: v }, () => Infinity);
  dist[source] = 0;
  for (let i = 0; i < v - 1; i += 1) {
    for (const [a, b, w] of list) {
      if (dist[a] + w < dist[b]) dist[b] = dist[a] + w;
    }
  }
  return dist;
}

function dijkstra(
  v: number,
  list: [number, number, number][],
  source: number,
): number[] {
  const dist = Array.from({ length: v }, () => Infinity);
  const used = Array.from({ length: v }, () => false);
  dist[source] = 0;
  for (let i = 0; i < v; i += 1) {
    let u = -1;
    for (let node = 0; node < v; node += 1) {
      if (
        !used[node] &&
        dist[node] < Infinity &&
        (u === -1 || dist[node] < dist[u])
      )
        u = node;
    }
    if (u === -1) break;
    used[u] = true;
    for (const [a, b, w] of list) {
      if (a !== u || used[b]) continue;
      if (dist[u] + w < dist[b]) dist[b] = dist[u] + w;
    }
  }
  return dist;
}

function fmtDistances(dist: number[]): string {
  return dist
    .map((value) => (Number.isFinite(value) ? String(value) : "∞"))
    .join(", ");
}

export const COUNTEREXAMPLE_PATTERNS: CounterexamplePattern[] = [
  {
    id: "coin-greedy",
    title: "硬貨の両替を大きい順の貪欲で解く",
    category: "dp-backtracking",
    naiveName: "貪欲（大きい硬貨から）",
    correctName: "動的計画法（最小枚数）",
    format: "硬貨をカンマ区切り | 金額（例: 1,3,4|6）",
    defaultInput: "1,3,4|6",
    samples: [
      { label: "1,3,4|6", input: "1,3,4|6", breaks: true },
      { label: "1,2,5|11", input: "1,2,5|11", breaks: false },
      { label: "1,5,10|12", input: "1,5,10|12", breaks: false },
    ],
    run(raw) {
      const [coinsPart, amountPart] = raw.split("|");
      const coins = numbers(coinsPart ?? "");
      const amount = Number(amountPart);
      if (!coins || !Number.isFinite(amount) || amount < 0) return null;
      const sorted = [...coins].sort((a, b) => b - a);
      let rest = amount;
      let greedy = 0;
      for (const coin of sorted) {
        greedy += Math.floor(rest / coin);
        rest %= coin;
        if (rest === 0) break;
      }
      const dp = Array.from({ length: amount + 1 }, () => Infinity);
      dp[0] = 0;
      for (let i = 1; i <= amount; i += 1) {
        for (const coin of coins) {
          if (i - coin >= 0 && dp[i - coin] + 1 < dp[i])
            dp[i] = dp[i - coin] + 1;
        }
      }
      return {
        naive: rest === 0 ? `${greedy} 枚` : "作れない",
        correct: Number.isFinite(dp[amount]) ? `${dp[amount]} 枚` : "作れない",
      };
    },
    invariant:
      "貪欲が最適になるのは、硬貨の額面が互いに倍数の関係にあるときだけです。",
    explanation:
      "1,3,4 で 6 円を作ると、貪欲は 4+1+1 の 3 枚、最適は 3+3 の 2 枚です。大きい硬貨を選んだ時点で、残りを最適に作るという部分構造が崩れています。",
  },
  {
    id: "interval-earliest-start",
    title: "区間の最大数を開始時刻の早い順に選ぶ",
    category: "search-stack",
    naiveName: "開始時刻の早い順に選ぶ",
    correctName: "終了時刻の早い順に選ぶ",
    format: "開始,終了;開始,終了;...（例: 0,5;1,2;2,3）",
    defaultInput: "0,5;1,2;2,3",
    samples: [
      { label: "0,5;1,2;2,3", input: "0,5;1,2;2,3", breaks: true },
      { label: "1,2;2,3;3,4", input: "1,2;2,3;3,4", breaks: false },
      { label: "0,2;2,4", input: "0,2;2,4", breaks: false },
    ],
    run(raw) {
      const list = pairs(raw);
      if (
        !list ||
        list.some(
          ([start, end]) =>
            start === undefined || end === undefined || end < start,
        )
      )
        return null;
      const byStart = [...list].sort((a, b) => a[0] - b[0]);
      let end = -Infinity;
      let greedy = 0;
      for (const [start, finish] of byStart) {
        if (start >= end) {
          greedy += 1;
          end = finish;
        }
      }
      const byFinish = [...list].sort((a, b) => a[1] - b[1]);
      end = -Infinity;
      let best = 0;
      for (const [start, finish] of byFinish) {
        if (start >= end) {
          best += 1;
          end = finish;
        }
      }
      return { naive: `${greedy} 個`, correct: `${best} 個` };
    },
    invariant:
      "区間選択が貪欲で最適になるのは、終了時刻で並べたときです。開始時刻で並べると、長い区間が後続を潰します。",
    explanation:
      "0,5 を最初に選ぶと 1,2 と 2,3 を選べません。終了時刻で並べれば 1,2 → 2,3 の 2 個を選べます。",
  },
  {
    id: "knapsack-ratio",
    title: "価値/重さの比が高い順に詰める（0/1 ナップサック）",
    category: "dp-backtracking",
    naiveName: "比の高い順に貪欲",
    correctName: "動的計画法",
    format: "重さ,価値;重さ,価値;...|容量（例: 10,60;20,100;30,120|50）",
    defaultInput: "10,60;20,100;30,120|50",
    samples: [
      {
        label: "10,60;20,100;30,120|50",
        input: "10,60;20,100;30,120|50",
        breaks: true,
      },
      { label: "10,60;20,100|30", input: "10,60;20,100|30", breaks: false },
    ],
    run(raw) {
      const [itemsPart, capPart] = raw.split("|");
      const items = pairs(itemsPart ?? "");
      const capacity = Number(capPart);
      if (!items || !Number.isFinite(capacity) || capacity < 1) return null;
      const sorted = [...items].sort((a, b) => b[1] / b[0] - a[1] / a[0]);
      let used = 0;
      let greedy = 0;
      for (const [weight, value] of sorted) {
        if (used + weight <= capacity) {
          used += weight;
          greedy += value;
        }
      }
      const dp = Array.from({ length: capacity + 1 }, () => 0);
      for (const [weight, value] of items) {
        for (let w = capacity; w >= weight; w -= 1)
          dp[w] = Math.max(dp[w], dp[w - weight] + value);
      }
      return { naive: `${greedy}`, correct: `${dp[capacity]}` };
    },
    invariant:
      "比の貪欲は「分割できる」ナップサックでは最適ですが、0/1 では容量の隙間が生まれて最適になりません。",
    explanation:
      "比 6,5,4 の順に 10+20 を選ぶと価値 160。20+30 なら容量 50 に収まり価値 220 になります。",
  },
  {
    id: "dijkstra-negative",
    title: "負の辺があるグラフで Dijkstra を使う",
    category: "graph-tree",
    naiveName: "Dijkstra",
    correctName: "Bellman–Ford",
    format: "u,v,w;u,v,w;...（例: 0,1,1;1,2,-5;0,2,2）",
    defaultInput: "0,2,1;0,1,2;1,2,-2",
    samples: [
      {
        label: "0,2,1;0,1,2;1,2,-2",
        input: "0,2,1;0,1,2;1,2,-2",
        breaks: true,
      },
      { label: "0,1,1;1,2,2;0,2,5", input: "0,1,1;1,2,2;0,2,5", breaks: false },
    ],
    run(raw) {
      const graph = edges(raw);
      if (!graph) return null;
      return {
        naive: fmtDistances(dijkstra(graph.v, graph.list, 0)),
        correct: fmtDistances(shortest(graph.v, graph.list, 0)),
      };
    },
    invariant:
      "Dijkstra は「確定した頂点への距離は今後更新されない」ことを前提にします。負の辺があるとこの前提が崩れます。",
    explanation:
      "0→1→2 が 1 + (-5) = -4 になるのに、Dijkstra は 0→2 の距離 1 を確定してしまい、後から見つかる 0→1→2 の 0 で更新しません。",
  },
  {
    id: "bfs-weighted",
    title: "重み付きグラフの最短経路を BFS で求める",
    category: "graph-tree",
    naiveName: "BFS で見つけた経路の重みの和",
    correctName: "Dijkstra（重みの和）",
    format: "u,v,w;u,v,w;...（例: 0,1,1;1,2,1;0,2,3）",
    defaultInput: "0,1,1;1,2,1;0,2,3",
    samples: [
      { label: "0,1,1;1,2,1;0,2,3", input: "0,1,1;1,2,1;0,2,3", breaks: true },
      { label: "0,1,2;1,2,2;0,2,4", input: "0,1,2;1,2,2;0,2,4", breaks: false },
    ],
    run(raw) {
      const graph = edges(raw);
      if (!graph) return null;
      const adjacency = new Map<number, number[]>();
      for (const [a, b] of graph.list) {
        if (!adjacency.has(a)) adjacency.set(a, []);
        if (!adjacency.has(b)) adjacency.set(b, []);
        adjacency.get(a)!.push(b);
        adjacency.get(b)!.push(a);
      }
      const weights = new Map<string, number>();
      for (const [a, b, w] of graph.list) {
        weights.set(`${a}-${b}`, w);
        weights.set(`${b}-${a}`, w);
      }
      const bfsDist = Array.from({ length: graph.v }, () => Infinity);
      bfsDist[0] = 0;
      const queue = [0];
      while (queue.length) {
        const node = queue.shift()!;
        for (const next of adjacency.get(node) ?? []) {
          if (bfsDist[next] === Infinity) {
            bfsDist[next] =
              bfsDist[node] + (weights.get(`${node}-${next}`) ?? 0);
            queue.push(next);
          }
        }
      }
      return {
        naive: fmtDistances(bfsDist),
        correct: fmtDistances(shortest(graph.v, graph.list, 0)),
      };
    },
    invariant:
      "BFS の「辺の数が少ないほど近い」は、辺の重みがすべて同じときだけ成り立ちます。",
    explanation:
      "0→1→2 は重みの和 2 ですが、BFS は 1 辺で着く 0→2 を先に発見し、距離 3 と記録します。",
  },
  {
    id: "binary-search-unsorted",
    title: "並んでいない配列に二分探索を使う",
    category: "search-stack",
    naiveName: "二分探索",
    correctName: "線形探索",
    format: "配列|探索値（例: 5,1,9,3|9）",
    defaultInput: "2,3,4,5,1|1",
    samples: [
      { label: "2,3,4,5,1|1", input: "2,3,4,5,1|1", breaks: true },
      { label: "1,3,5,9|9", input: "1,3,5,9|9", breaks: false },
    ],
    run(raw) {
      const [arrayPart, targetPart] = raw.split("|");
      const array = numbers(arrayPart ?? "");
      const target = Number(targetPart);
      if (!array || !Number.isFinite(target)) return null;
      let low = 0;
      let high = array.length - 1;
      let found = -1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (array[mid] === target) {
          found = mid;
          break;
        }
        if (array[mid] < target) low = mid + 1;
        else high = mid - 1;
      }
      return {
        naive: found === -1 ? "見つからない" : `index ${found}`,
        correct: `index ${array.indexOf(target)}`,
      };
    },
    invariant:
      "二分探索は配列が昇順に並んでいることが前提です。並びが崩れると探索範囲の絞り込みが誤ります。",
    explanation:
      "2,3,4,5,1 で 1 を探すと、中央の 4 より小さいので左半分だけを見ますが、1 は右端にあります。",
  },
  {
    id: "two-sum-sorted",
    title: "ソート前提の two-pointer を未ソート配列に使う",
    category: "array-string",
    naiveName: "two-pointer（昇順前提）",
    correctName: "ハッシュマップ",
    format: "配列|目標値（例: 3,1,4,2|5）",
    defaultInput: "1,5,2,4|6",
    samples: [
      { label: "1,5,2,4|6", input: "1,5,2,4|6", breaks: true },
      { label: "1,2,3,4|5", input: "1,2,3,4|5", breaks: false },
    ],
    run(raw) {
      const [arrayPart, targetPart] = raw.split("|");
      const array = numbers(arrayPart ?? "");
      const target = Number(targetPart);
      if (!array || !Number.isFinite(target)) return null;
      let low = 0;
      let high = array.length - 1;
      let pair: string | null = null;
      while (low < high) {
        const sum = array[low] + array[high];
        if (sum === target) {
          pair = `[${low},${high}]`;
          break;
        }
        if (sum < target) low += 1;
        else high -= 1;
      }
      const seen = new Map<number, number>();
      for (let i = 0; i < array.length; i += 1) {
        if (seen.has(target - array[i])) {
          return {
            naive: pair ? "見つかった" : "見つからない",
            correct: "見つかった",
          };
        }
        seen.set(array[i], i);
      }
      return {
        naive: pair ? "見つかった" : "見つからない",
        correct: "見つからない",
      };
    },
    invariant:
      "two-pointer の「和が小さいなら左を進める」は、配列が昇順のときだけ正しい方向です。",
    explanation:
      "1,5,2,4 で 6 を作るには 2+4 ですが、two-pointer は端の 1+4=5 から内側へ進み、5 と 4 の比較で範囲を捨てて見つけられません。",
  },
  {
    id: "subarray-sum-k",
    title: "負数を許す部分配列和をスライディングウィンドウで解く",
    category: "array-string",
    naiveName: "スライディングウィンドウ",
    correctName: "累積和 + ハッシュマップ",
    format: "配列|合計（例: 1,-1,2,-2|0）",
    defaultInput: "1,-1,2,-2|0",
    samples: [
      { label: "1,-1,2,-2|0", input: "1,-1,2,-2|0", breaks: true },
      { label: "1,2,3|3", input: "1,2,3|3", breaks: false },
    ],
    run(raw) {
      const [arrayPart, targetPart] = raw.split("|");
      const array = numbers(arrayPart ?? "");
      const target = Number(targetPart);
      if (!array || !Number.isFinite(target)) return null;
      let left = 0;
      let sum = 0;
      let windowCount = 0;
      for (let right = 0; right < array.length; right += 1) {
        sum += array[right];
        while (sum > target && left <= right) {
          sum -= array[left];
          left += 1;
        }
        if (sum === target) windowCount += 1;
      }
      const prefix = new Map<number, number>([[0, 1]]);
      let running = 0;
      let correct = 0;
      for (const value of array) {
        running += value;
        correct += prefix.get(running - target) ?? 0;
        prefix.set(running, (prefix.get(running) ?? 0) + 1);
      }
      return { naive: `${windowCount} 個`, correct: `${correct} 個` };
    },
    invariant:
      "スライディングウィンドウの「和が大きすぎたら左を縮める」は、要素が非負で単調に増えるときだけ成り立ちます。",
    explanation:
      "負数があると、左を縮めても和が減るとは限りません。1,-1,2,-2 では合計 0 の区間が複数ありますが、窓は 0 個と数えます。",
  },
  {
    id: "subsets-duplicates",
    title: "重複を含む配列の部分集合をそのまま列挙する",
    category: "dp-backtracking",
    naiveName: "重複を除かずに列挙",
    correctName: "重複を除いて列挙",
    format: "配列（例: 1,2,2）",
    defaultInput: "1,2,2",
    samples: [
      { label: "1,2,2", input: "1,2,2", breaks: true },
      { label: "1,2,3", input: "1,2,3", breaks: false },
    ],
    run(raw) {
      const array = numbers(raw);
      if (!array) return null;
      const unique = new Set<string>();
      const sorted = [...array].sort((a, b) => a - b);
      const walkDedupe = (index: number, acc: number[]) => {
        if (index === sorted.length) {
          unique.add(acc.join(","));
          return;
        }
        walkDedupe(index + 1, acc);
        walkDedupe(index + 1, [...acc, sorted[index]]);
      };
      walkDedupe(0, []);
      return { naive: `${2 ** array.length} 個`, correct: `${unique.size} 個` };
    },
    invariant:
      "部分集合の列挙は、同じ値の要素を区別すると重複した集合を作ります。",
    explanation: "1,2,2 では [2] が 2 通り作られ、数え上げが 1 個ずれます。",
  },
  {
    id: "merge-unsorted-intervals",
    title: "未ソートの区間をそのまま結合する",
    category: "array-string",
    naiveName: "ソートせずに結合",
    correctName: "開始でソートして結合",
    format: "開始,終了;開始,終了;...（例: 5,7;1,4;2,6）",
    defaultInput: "5,7;1,4;2,6",
    samples: [
      { label: "5,7;1,4;2,6", input: "5,7;1,4;2,6", breaks: true },
      { label: "1,3;2,5;7,9", input: "1,3;2,5;7,9", breaks: false },
    ],
    run(raw) {
      const list = pairs(raw);
      if (
        !list ||
        list.some(
          ([start, end]) =>
            start === undefined || end === undefined || end < start,
        )
      )
        return null;
      const merge = (intervals: number[][]) => {
        const result: number[][] = [];
        for (const [start, end] of intervals) {
          const last = result[result.length - 1];
          if (last && start <= last[1]) last[1] = Math.max(last[1], end);
          else result.push([start, end]);
        }
        return result;
      };
      const naive = merge(list);
      const sorted = [...list].sort((a, b) => a[0] - b[0]);
      const correct = merge(sorted);
      return {
        naive: naive.map(([a, b]) => `${a}-${b}`).join(" "),
        correct: correct.map(([a, b]) => `${a}-${b}`).join(" "),
      };
    },
    invariant:
      "区間の結合は、開始時刻でソートされていることが前提です。未ソートだと隣同士の比較が成り立ちません。",
    explanation:
      "5,7 → 1,4 → 2,6 の順では 1-4 と 2-6 が結合されず、1-4 と 2-6 が別々に残ります。",
  },
];

export function runPattern(pattern: CounterexamplePattern, raw: string) {
  return pattern.run(raw);
}
