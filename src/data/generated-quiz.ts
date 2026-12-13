import type { Difficulty } from '../engine/lesson'
import { createRandom } from './random-quiz'

/**
 * 条件そのものを生成する問題。教材の QuizItem（固定問題）とは別に、
 * seed と生成器のバージョンから問題を作り直せるようにする。
 *
 * 選択肢は id（c0, c1, ...）で採点し、表示文言だけを言語ごとに変える。
 * そのため日英で同じ seed なら answerId が一致する。
 */

export type GeneratedCategory =
  | 'binary-search'
  | 'graph-traversal'
  | 'sorting'
  | 'shortest-path'
  | 'dynamic-programming'
  | 'complexity'

export interface Bilingual {
  ja: string
  en: string
}

export interface GeneratedChoice {
  id: string
  label: Bilingual
}

export interface GeneratedQuestion {
  id: string
  generatorId: string
  version: number
  category: GeneratedCategory
  lessonId: string
  difficulty: Difficulty
  prompt: Bilingual
  choices: GeneratedChoice[]
  answerId: string
  explanation: Bilingual
  /** 途中経過。回答後に 1 行ずつ表示する。 */
  trace: Bilingual[]
  relatedLessonIds: string[]
  /** 検証用の入力（表示しない）。 */
  meta: Record<string, unknown>
}

export interface GeneratedFilters {
  category: GeneratedCategory | 'all'
  difficulty: Difficulty | 'all'
}

export const GENERATED_CATEGORIES: { id: GeneratedCategory; label: Bilingual }[] = [
  { id: 'binary-search', label: { ja: '二分探索', en: 'Binary search' } },
  { id: 'graph-traversal', label: { ja: 'BFS・DFS', en: 'BFS / DFS' } },
  { id: 'sorting', label: { ja: 'ソート', en: 'Sorting' } },
  { id: 'shortest-path', label: { ja: '最短経路', en: 'Shortest path' } },
  { id: 'dynamic-programming', label: { ja: '動的計画法', en: 'Dynamic programming' } },
  { id: 'complexity', label: { ja: '計算量', en: 'Complexity' } },
]

export const GENERATED_DIFFICULTIES: Difficulty[] = ['basic', 'intermediate', 'advanced']

interface Generator {
  id: string
  version: number
  category: GeneratedCategory
  difficulty: Difficulty
  lessonId: string
  generate(seed: number): GeneratedQuestion
}

function pick<T>(random: () => number, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)]
}

function int(random: () => number, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1))
}

function uniqueLabels(labels: Bilingual[]): Bilingual[] {
  const seen = new Set<string>()
  return labels.filter((label) => {
    if (seen.has(label.ja)) return false
    seen.add(label.ja)
    return true
  })
}

/** 正解 1 つと不正解 3 つから選択肢を作る。並び順は seed から決まる。 */
function makeChoices(
  random: () => number,
  correct: Bilingual,
  distractors: Bilingual[]
): { choices: GeneratedChoice[]; answerId: string } {
  const labels = uniqueLabels([correct, ...distractors]).slice(0, 4)
  const entries = labels.map((label, index) => ({
    id: `c${index}`,
    label,
    correct: label.ja === correct.ja,
  }))
  const shuffled = entries
    .map((entry) => ({ entry, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ entry }) => entry)
  const answer = shuffled.find((entry) => entry.correct)
  return {
    choices: shuffled.map(({ id, label }) => ({ id, label })),
    answerId: answer ? answer.id : 'c0',
  }
}

function questionId(generatorId: string, version: number, seed: number) {
  return `${generatorId}:v${version}:${seed}`
}

function mixSeed(seed: number, slot: number, salt: number) {
  let value = (seed ^ Math.imul(slot + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d) >>> 0
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b) >>> 0
  return (value ^ (value >>> 16)) >>> 0
}

/* ------------------------------------------------------------------ */
/* 二分探索                                                            */
/* ------------------------------------------------------------------ */

function binarySearchGenerator(seed: number): GeneratedQuestion {
  const random = createRandom(mixSeed(seed, 1, 0))
  const size = int(random, 5, 9)
  const values: number[] = []
  let current = int(random, 0, 6)
  for (let i = 0; i < size; i++) {
    current += int(random, 1, 4)
    values.push(current)
  }
  const target = random() < 0.75 ? pick(random, values) : values[values.length - 1] + int(random, 1, 5)

  const steps: { lo: number; hi: number; mid: number; result: 'equal' | 'less' | 'greater' }[] = []
  let lo = 0
  let hi = values.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    const result = values[mid] === target ? 'equal' : values[mid] < target ? 'less' : 'greater'
    steps.push({ lo, hi, mid, result })
    if (result === 'equal') break
    if (result === 'less') lo = mid + 1
    else hi = mid - 1
  }
  const stepIndex = int(random, 0, steps.length - 1)
  const step = steps[stepIndex]
  const correct = { ja: String(step.mid), en: String(step.mid) }
  const distractors = [
    { ja: String(step.lo), en: String(step.lo) },
    { ja: String(step.hi), en: String(step.hi) },
    { ja: String(step.mid + 1), en: String(step.mid + 1) },
    { ja: String(step.mid - 1), en: String(step.mid - 1) },
  ]
  const { choices, answerId } = makeChoices(random, correct, distractors)
  const trace = steps.slice(0, stepIndex + 1).map((entry) => ({
    ja: `lo=${entry.lo}, hi=${entry.hi} → mid=${entry.mid}（配列の値 ${values[entry.mid]}）`,
    en: `lo=${entry.lo}, hi=${entry.hi} → mid=${entry.mid} (value ${values[entry.mid]})`,
  }))
  return {
    id: questionId('binary-search', 1, seed),
    generatorId: 'binary-search',
    version: 1,
    category: 'binary-search',
    lessonId: 'binary-search-bound',
    difficulty: 'basic',
    prompt: {
      ja: `昇順の配列 [${values.join(', ')}] から ${target} を二分探索します。${stepIndex + 1} 回目の比較で見る添字 mid はどれですか。`,
      en: `Binary search for ${target} in the sorted array [${values.join(', ')}]. Which index mid is compared on comparison ${stepIndex + 1}?`,
    },
    choices,
    answerId,
    explanation: {
      ja: `lo=${step.lo}, hi=${step.hi} なので mid=(lo+hi)/2=${step.mid}。比較結果は「${step.result === 'equal' ? '一致' : step.result === 'less' ? 'target の方が大きい' : 'target の方が小さい'}」。`,
      en: `lo=${step.lo}, hi=${step.hi}, so mid=(lo+hi)/2=${step.mid}. The comparison is "${step.result}".`,
    },
    trace,
    relatedLessonIds: ['binary-search-bound', 'binary-search-answer'],
    meta: { values, target, stepIndex, steps },
  }
}

/* ------------------------------------------------------------------ */
/* BFS / DFS                                                           */
/* ------------------------------------------------------------------ */

function graphTraversalGenerator(seed: number): GeneratedQuestion {
  const random = createRandom(mixSeed(seed, 2, 0))
  const size = int(random, 4, 6)
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, size)
  const edges: [number, number][] = []
  for (let i = 0; i + 1 < size; i++) edges.push([i, i + 1])
  for (let i = 0; i < size; i++) {
    for (let j = i + 2; j < size; j++) {
      if (random() < 0.35) edges.push([i, j])
    }
  }
  const adjacency = labels.map((_, node) =>
    edges
      .filter(([a, b]) => a === node || b === node)
      .map(([a, b]) => (a === node ? b : a))
      .sort((a, b) => a - b)
  )
  const start = int(random, 0, size - 1)
  const kind = random() < 0.5 ? 'bfs' : 'dfs'

  const bfs = (() => {
    const order: number[] = []
    const seen = new Set<number>([start])
    const queue = [start]
    while (queue.length) {
      const node = queue.shift() as number
      order.push(node)
      for (const next of adjacency[node]) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
    return order
  })()
  const dfs = (() => {
    const order: number[] = []
    const seen = new Set<number>()
    const visit = (node: number) => {
      seen.add(node)
      order.push(node)
      for (const next of adjacency[node]) {
        if (!seen.has(next)) visit(next)
      }
    }
    visit(start)
    return order
  })()

  const order = kind === 'bfs' ? bfs : dfs
  const text = (list: number[]) => list.map((node) => labels[node]).join(' → ')
  const correct = { ja: text(order), en: text(order) }
  const distractors = [
    { ja: text([...order].reverse()), en: text([...order].reverse()) },
    { ja: text(kind === 'bfs' ? dfs : bfs), en: text(kind === 'bfs' ? dfs : bfs) },
    { ja: text([...order.slice(1), order[0]]), en: text([...order.slice(1), order[0]]) },
  ]
  const { choices, answerId } = makeChoices(random, correct, distractors)
  const trace = [
    {
      ja: `隣接リスト（昇順）: ${labels.map((label, node) => `${label}→[${adjacency[node].map((next) => labels[next]).join(',')}]`).join(' ')}`,
      en: `Adjacency (ascending): ${labels.map((label, node) => `${label}→[${adjacency[node].map((next) => labels[next]).join(',')}]`).join(' ')}`,
    },
    { ja: `始点 ${labels[start]}、${kind.toUpperCase()} の訪問順`, en: `Start ${labels[start]}, ${kind.toUpperCase()} order` },
  ]
  return {
    id: questionId('graph-traversal', 1, seed),
    generatorId: 'graph-traversal',
    version: 1,
    category: 'graph-traversal',
    lessonId: 'tree-dfs',
    difficulty: 'intermediate',
    prompt: {
      ja: `無向グラフの隣接リストは下の通り（各頂点の隣接頂点は昇順）。${labels[start]} から ${kind.toUpperCase()} で訪れる順はどれですか。\n${trace[0].ja}`,
      en: `The undirected graph's adjacency lists are below (neighbours ascending). Which order does ${kind.toUpperCase()} visit starting at ${labels[start]}?\n${trace[0].en}`,
    },
    choices,
    answerId,
    explanation: {
      ja: `始点 ${labels[start]} から ${kind === 'bfs' ? '近い頂点を先に' : '行けるところまで深く'} 訪れます。正解は ${text(order)}。`,
      en: `Starting at ${labels[start]}, ${kind === 'bfs' ? 'visit nearer vertices first' : 'go as deep as possible'}. The order is ${text(order)}.`,
    },
    trace,
    relatedLessonIds: ['tree-dfs', 'multi-source-bfs', 'iterative-dfs'],
    meta: { labels, edges, adjacency, start, kind },
  }
}

/* ------------------------------------------------------------------ */
/* ソート（挿入ソートの途中経過）                                       */
/* ------------------------------------------------------------------ */

function insertionSnapshots(values: number[]): number[][] {
  const arr = [...values]
  const snapshots: number[][] = []
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i]
    let j = i - 1
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j]
      j -= 1
    }
    arr[j + 1] = key
    snapshots.push([...arr])
  }
  return snapshots
}

function sortingGenerator(seed: number): GeneratedQuestion {
  const random = createRandom(mixSeed(seed, 3, 0))
  const size = int(random, 4, 6)
  const values: number[] = []
  while (values.length < size) {
    const value = int(random, 1, 30)
    if (!values.includes(value)) values.push(value)
  }
  const snapshots = insertionSnapshots(values)
  const step = int(random, 0, snapshots.length - 1)
  const state = snapshots[step]
  const text = (arr: number[]) => `[${arr.join(', ')}]`
  const swapped = [...state]
  if (step + 1 < swapped.length) {
    const a = step
    const b = step + 1
    ;[swapped[a], swapped[b]] = [swapped[b], swapped[a]]
  }
  const correct = { ja: text(state), en: text(state) }
  const distractors = [
    { ja: text(swapped), en: text(swapped) },
    { ja: text(values), en: text(values) },
    { ja: text(snapshots[Math.max(0, step - 1)]), en: text(snapshots[Math.max(0, step - 1)]) },
    { ja: text([...state].reverse()), en: text([...state].reverse()) },
  ]
  const { choices, answerId } = makeChoices(random, correct, distractors)
  const trace = snapshots.slice(0, step + 1).map((snapshot, index) => ({
    ja: `${index + 1} 回目の挿入後: ${text(snapshot)}`,
    en: `After insertion ${index + 1}: ${text(snapshot)}`,
  }))
  return {
    id: questionId('sorting', 1, seed),
    generatorId: 'sorting',
    version: 1,
    category: 'sorting',
    lessonId: 'merge-sorted-arrays',
    difficulty: 'basic',
    prompt: {
      ja: `挿入ソートで [${values.join(', ')}] を昇順に並べます。${step + 1} 回目の挿入を終えた直後の配列はどれですか。`,
      en: `Insertion sort sorts [${values.join(', ')}] ascending. Which array is the state right after insertion ${step + 1}?`,
    },
    choices,
    answerId,
    explanation: {
      ja: `各回で先頭から i+1 個が昇順になります。${step + 1} 回目の後は ${text(state)}。`,
      en: `After each pass, the first i+1 elements are sorted. After pass ${step + 1} the array is ${text(state)}.`,
    },
    trace,
    relatedLessonIds: ['merge-sorted-arrays', 'quickselect-kth'],
    meta: { values, step, snapshots },
  }
}

/* ------------------------------------------------------------------ */
/* 最短経路（Dijkstra）                                                 */
/* ------------------------------------------------------------------ */

function shortestPathGenerator(seed: number): GeneratedQuestion {
  const random = createRandom(mixSeed(seed, 4, 0))
  const size = int(random, 4, 5)
  const labels = ['A', 'B', 'C', 'D', 'E'].slice(0, size)
  const edgeMap = new Map<string, number>()
  const addEdge = (a: number, b: number) => {
    const key = `${Math.min(a, b)}-${Math.max(a, b)}`
    if (!edgeMap.has(key)) edgeMap.set(key, int(random, 1, 9))
  }
  for (let i = 0; i + 1 < size; i++) addEdge(i, i + 1)
  for (let i = 0; i < size; i++) {
    for (let j = i + 2; j < size; j++) {
      if (random() < 0.3) addEdge(i, j)
    }
  }
  const edges: [number, number, number][] = [...edgeMap.entries()].map(([key, weight]) => {
    const [a, b] = key.split('-').map(Number)
    return [a, b, weight]
  })
  const start = 0
  const distance = Array.from({ length: size }, () => Number.POSITIVE_INFINITY)
  distance[start] = 0
  const used = new Set<number>()
  for (let i = 0; i < size; i++) {
    let node = -1
    for (let j = 0; j < size; j++) {
      if (!used.has(j) && (node === -1 || distance[j] < distance[node])) node = j
    }
    used.add(node)
    for (const [a, b, weight] of edges) {
      if (a === node && distance[a] + weight < distance[b]) distance[b] = distance[a] + weight
      if (b === node && distance[b] + weight < distance[a]) distance[a] = distance[b] + weight
    }
  }
  const text = (values: number[]) => values.map((value, index) => `${labels[index]}:${value}`).join(' ')
  const correct = { ja: text(distance), en: text(distance) }
  const hops = Array.from({ length: size }, () => 0)
  const seen = new Set([start])
  const queue = [start]
  while (queue.length) {
    const node = queue.shift() as number
    for (const [a, b] of edges) {
      const next = a === node ? b : b === node ? a : -1
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        hops[next] = hops[node] + 1
        queue.push(next)
      }
    }
  }
  const distractors = [
    { ja: text(hops), en: text(hops) },
    { ja: text(distance.map((value) => value + 1)), en: text(distance.map((value) => value + 1)) },
    { ja: text([...distance].reverse()), en: text([...distance].reverse()) },
    { ja: text(distance.map((value) => value * 2)), en: text(distance.map((value) => value * 2)) },
  ]
  const { choices, answerId } = makeChoices(random, correct, distractors)
  return {
    id: questionId('shortest-path', 1, seed),
    generatorId: 'shortest-path',
    version: 1,
    category: 'shortest-path',
    lessonId: 'dijkstra',
    difficulty: 'advanced',
    prompt: {
      ja: `重み付き無向グラフの辺は ${edges.map(([a, b, w]) => `${labels[a]}-${labels[b]}:${w}`).join(', ')}。${labels[start]} から各頂点への最短距離はどれですか。`,
      en: `Weighted undirected edges: ${edges.map(([a, b, w]) => `${labels[a]}-${labels[b]}:${w}`).join(', ')}. Which shortest distances from ${labels[start]}?`,
    },
    choices,
    answerId,
    explanation: {
      ja: `Dijkstra で近い頂点から確定します。最短距離は ${text(distance)}。`,
      en: `Dijkstra fixes the nearest vertex first. Distances: ${text(distance)}.`,
    },
    trace: [
      { ja: `辺: ${edges.map(([a, b, w]) => `${labels[a]}-${labels[b]}(${w})`).join(', ')}`, en: `Edges: ${edges.map(([a, b, w]) => `${labels[a]}-${labels[b]}(${w})`).join(', ')}` },
      { ja: `始点 ${labels[start]} から確定: ${text(distance)}`, en: `From ${labels[start]}: ${text(distance)}` },
    ],
    relatedLessonIds: ['dijkstra', 'bellman-ford', 'floyd-warshall'],
    meta: { labels, edges, start, distance },
  }
}

/* ------------------------------------------------------------------ */
/* 動的計画法                                                           */
/* ------------------------------------------------------------------ */

function stairs(n: number) {
  let a = 1
  let b = 1
  for (let i = 0; i < n; i++) {
    const next = a + b
    a = b
    b = next
  }
  return a
}

function minCoins(coins: number[], amount: number) {
  const dp = Array.from({ length: amount + 1 }, () => Number.POSITIVE_INFINITY)
  dp[0] = 0
  for (let value = 1; value <= amount; value++) {
    for (const coin of coins) {
      if (coin <= value && dp[value - coin] + 1 < dp[value]) dp[value] = dp[value - coin] + 1
    }
  }
  return dp[amount]
}

function knapsack(items: [number, number][], capacity: number) {
  const dp = Array.from({ length: capacity + 1 }, () => 0)
  for (const [weight, value] of items) {
    for (let c = capacity; c >= weight; c--) {
      dp[c] = Math.max(dp[c], dp[c - weight] + value)
    }
  }
  return dp[capacity]
}

function dpGenerator(seed: number): GeneratedQuestion {
  const random = createRandom(mixSeed(seed, 5, 0))
  const template = pick(random, ['stairs', 'coins', 'knapsack'] as const)
  if (template === 'stairs') {
    const n = int(random, 5, 12)
    const answer = stairs(n)
    const { choices, answerId } = makeChoices(random, { ja: String(answer), en: String(answer) }, [
      { ja: String(answer - 1), en: String(answer - 1) },
      { ja: String(answer + 1), en: String(answer + 1) },
      { ja: String(answer + 2), en: String(answer + 2) },
    ])
    return {
      id: questionId('dp', 1, seed),
      generatorId: 'dp',
      version: 1,
      category: 'dynamic-programming',
      lessonId: 'climb-stairs',
      difficulty: 'basic',
      prompt: {
        ja: `1 回に 1 段か 2 段のぼれる階段を ${n} 段のぼる方法は何通りですか。`,
        en: `How many ways to climb ${n} stairs when each step climbs 1 or 2 stairs?`,
      },
      choices,
      answerId,
      explanation: { ja: `f(k)=f(k-1)+f(k-2)。f(0)=1, f(1)=1 として f(${n})=${answer}。`, en: `f(k)=f(k-1)+f(k-2), f(0)=1, f(1)=1, so f(${n})=${answer}.` },
      trace: [{ ja: `f(0)=1, f(1)=1 から順に足す`, en: `Start from f(0)=1, f(1)=1 and add` }],
      relatedLessonIds: ['climb-stairs', 'min-cost-climbing-stairs'],
      meta: { template, n, answer },
    }
  }
  if (template === 'coins') {
    const coins = [1, 2, 5].filter((coin) => coin === 1 || random() < 0.6)
    const amount = int(random, 5, 15)
    const answer = minCoins(coins, amount)
    const { choices, answerId } = makeChoices(random, { ja: String(answer), en: String(answer) }, [
      { ja: String(answer + 1), en: String(answer + 1) },
      { ja: String(answer - 1), en: String(answer - 1) },
      { ja: String(amount), en: String(amount) },
    ])
    return {
      id: questionId('dp', 1, seed),
      generatorId: 'dp',
      version: 1,
      category: 'dynamic-programming',
      lessonId: 'coin-change',
      difficulty: 'intermediate',
      prompt: {
        ja: `硬貨 [${coins.join(', ')}] で ${amount} 円を払うとき、使う硬貨の最小枚数は何枚ですか。`,
        en: `With coins [${coins.join(', ')}], what is the minimum number of coins to pay ${amount}?`,
      },
      choices,
      answerId,
      explanation: { ja: `dp[v]=min(dp[v-coin]+1)。dp[${amount}]=${answer}。`, en: `dp[v]=min(dp[v-coin]+1), so dp[${amount}]=${answer}.` },
      trace: [{ ja: `1 円から順に最小枚数を埋める`, en: `Fill the minimum counts from 1 upward` }],
      relatedLessonIds: ['coin-change', 'coin-change-ii'],
      meta: { template, coins, amount, answer },
    }
  }
  const itemCount = int(random, 3, 4)
  const items: [number, number][] = Array.from({ length: itemCount }, () => [int(random, 1, 4), int(random, 1, 9)])
  const capacity = int(random, 5, 10)
  const answer = knapsack(items, capacity)
  const { choices, answerId } = makeChoices(random, { ja: String(answer), en: String(answer) }, [
    { ja: String(answer + 1), en: String(answer + 1) },
    { ja: String(answer + 3), en: String(answer + 3) },
    { ja: String(items.reduce((sum, [, value]) => sum + value, 0)), en: String(items.reduce((sum, [, value]) => sum + value, 0)) },
  ])
  return {
    id: questionId('dp', 1, seed),
    generatorId: 'dp',
    version: 1,
    category: 'dynamic-programming',
    lessonId: 'knapsack',
    difficulty: 'intermediate',
    prompt: {
      ja: `品物（重さ, 価値）が ${items.map(([weight, value]) => `(${weight}, ${value})`).join(' ')}、ナップサックの容量が ${capacity}。価値の最大はいくつですか。`,
      en: `Items (weight, value): ${items.map(([weight, value]) => `(${weight}, ${value})`).join(' ')}, knapsack capacity ${capacity}. What is the maximum value?`,
    },
    choices,
    answerId,
    explanation: { ja: `容量を大きい方から更新する 0/1 ナップサック。最大価値は ${answer}。`, en: `0/1 knapsack updating capacity downward. Maximum value is ${answer}.` },
    trace: [{ ja: `各品物で dp[c]=max(dp[c], dp[c-w]+v)`, en: `For each item: dp[c]=max(dp[c], dp[c-w]+v)` }],
    relatedLessonIds: ['knapsack', 'partition-equal-subset'],
    meta: { template, items, capacity, answer },
  }
}

/* ------------------------------------------------------------------ */
/* 計算量                                                               */
/* ------------------------------------------------------------------ */

const COMPLEXITY_CHOICES: { id: string; label: Bilingual }[] = [
  { id: 'c0', label: { ja: 'O(1)', en: 'O(1)' } },
  { id: 'c1', label: { ja: 'O(log n)', en: 'O(log n)' } },
  { id: 'c2', label: { ja: 'O(n)', en: 'O(n)' } },
  { id: 'c3', label: { ja: 'O(n log n)', en: 'O(n log n)' } },
  { id: 'c4', label: { ja: 'O(n²)', en: 'O(n²)' } },
  { id: 'c5', label: { ja: 'O(2ⁿ)', en: 'O(2ⁿ)' } },
]

function complexityGenerator(seed: number): GeneratedQuestion {
  const random = createRandom(mixSeed(seed, 6, 0))
  const template = pick(random, ['constant', 'single', 'nested', 'halving', 'sort', 'recursive'] as const)
  const info: Record<typeof template, { code: string; answer: string; why: Bilingual }> = {
    constant: { code: 'x ← a + b\nreturn x', answer: 'c0', why: { ja: '入力の大きさによらず一定', en: 'Constant regardless of input size' } },
    single: { code: 'for i in 0..n-1:\n  x ← x + i', answer: 'c2', why: { ja: 'n 回の繰り返し', en: 'n iterations' } },
    nested: { code: 'for i in 0..n-1:\n  for j in 0..n-1:\n    x ← x + i * j', answer: 'c4', why: { ja: 'n 回の外側 × n 回の内側', en: 'n outer × n inner iterations' } },
    halving: { code: 'while n > 1:\n  n ← n / 2\n  x ← x + 1', answer: 'c1', why: { ja: 'n が半分ずつ小さくなる', en: 'n halves each iteration' } },
    sort: { code: 'sort(a)\nfor x in a:\n  y ← y + x', answer: 'c3', why: { ja: '比較ソート O(n log n) + 1 回の走査 O(n)', en: 'Comparison sort O(n log n) plus one pass O(n)' } },
    recursive: { code: 'f(n):\n  if n == 0: return 1\n  return f(n-1) + f(n-1)', answer: 'c5', why: { ja: '1 段ごとに 2 回呼ぶので 2ⁿ', en: 'Two calls per level gives 2ⁿ' } },
  }
  const chosen = info[template]
  const correctLabel = COMPLEXITY_CHOICES.find((choice) => choice.id === chosen.answer)!.label
  const distractors = COMPLEXITY_CHOICES.filter((choice) => choice.id !== chosen.answer).slice(0, 4)
  const labels = uniqueLabels([COMPLEXITY_CHOICES.find((choice) => choice.id === chosen.answer)!.label, ...distractors.map((choice) => choice.label)])
  const entries = labels.map((label) => ({
    id: COMPLEXITY_CHOICES.find((choice) => choice.label.ja === label.ja)!.id,
    label,
  }))
  const shuffled = entries.map((entry) => ({ entry, key: random() })).sort((a, b) => a.key - b.key).map(({ entry }) => entry)
  return {
    id: questionId('complexity', 1, seed),
    generatorId: 'complexity',
    version: 1,
    category: 'complexity',
    lessonId: 'binary-search-bound',
    difficulty: 'basic',
    prompt: {
      ja: `次の処理の最悪時の時間計算量はどれですか。\n${chosen.code}`,
      en: `What is the worst-case time complexity of this code?\n${chosen.code}`,
    },
    choices: shuffled,
    answerId: chosen.answer,
    explanation: {
      ja: `最悪時の計算量は ${correctLabel.ja}。${chosen.why.ja}。`,
      en: `Worst-case time complexity is ${correctLabel.en}. ${chosen.why.en}.`,
    },
    trace: [{ ja: '入力の大きさ n に対して、繰り返しの回数を数える', en: 'Count the iterations in terms of input size n' }],
    relatedLessonIds: ['binary-search-bound', 'dijkstra'],
    meta: { template, answer: chosen.answer },
  }
}

export const GENERATORS: Generator[] = [
  { id: 'binary-search', version: 1, category: 'binary-search', difficulty: 'basic', lessonId: 'binary-search-bound', generate: binarySearchGenerator },
  { id: 'graph-traversal', version: 1, category: 'graph-traversal', difficulty: 'intermediate', lessonId: 'tree-dfs', generate: graphTraversalGenerator },
  { id: 'sorting', version: 1, category: 'sorting', difficulty: 'basic', lessonId: 'merge-sorted-arrays', generate: sortingGenerator },
  { id: 'shortest-path', version: 1, category: 'shortest-path', difficulty: 'advanced', lessonId: 'dijkstra', generate: shortestPathGenerator },
  { id: 'dp', version: 1, category: 'dynamic-programming', difficulty: 'intermediate', lessonId: 'knapsack', generate: dpGenerator },
  { id: 'complexity', version: 1, category: 'complexity', difficulty: 'basic', lessonId: 'binary-search-bound', generate: complexityGenerator },
]

export const GENERATED_ROUND_SIZE = 10

export function buildGeneratedRound(
  filters: GeneratedFilters,
  seed: number,
  count: number = GENERATED_ROUND_SIZE
): GeneratedQuestion[] {
  const pool = GENERATORS.filter(
    (generator) =>
      (filters.category === 'all' || generator.category === filters.category) &&
      (filters.difficulty === 'all' || generator.difficulty === filters.difficulty)
  )
  if (pool.length === 0) return []
  const random = createRandom(mixSeed(seed, 7, 0))
  const questions: GeneratedQuestion[] = []
  const seen = new Set<string>()
  let slot = 0
  while (questions.length < count && slot < count * 40) {
    const generator = pool[Math.floor(random() * pool.length)]
    let salt = 0
    let question: GeneratedQuestion
    do {
      question = generator.generate(mixSeed(seed, slot, salt))
      salt += 1
    } while (seen.has(question.id) && salt < 25)
    if (!seen.has(question.id)) {
      seen.add(question.id)
      questions.push(question)
    }
    slot += 1
  }
  return questions
}

export function generatedFiltersFromSearch(search: string): GeneratedFilters {
  const params = new URLSearchParams(search)
  const category = params.get('genCategory')
  const difficulty = params.get('genDifficulty')
  return {
    category: GENERATED_CATEGORIES.some((item) => item.id === category) ? (category as GeneratedCategory) : 'all',
    difficulty: GENERATED_DIFFICULTIES.includes(difficulty as Difficulty) ? (difficulty as Difficulty) : 'all',
  }
}
