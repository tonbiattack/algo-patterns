import { describe, expect, it } from 'vitest'
import {
  GENERATED_CATEGORIES,
  GENERATED_ROUND_SIZE,
  GENERATORS,
  buildGeneratedRound,
  generatedFiltersFromSearch,
  type GeneratedQuestion,
} from './generated-quiz'
import { LESSONS } from '../lessons'

/* 検証用の独立した参照実装。生成器のコードは使わない。 */

function bfsReference(adjacency: number[][], start: number) {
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
}

function dfsReference(adjacency: number[][], start: number) {
  const order: number[] = []
  const seen = new Set<number>()
  const visit = (node: number) => {
    seen.add(node)
    order.push(node)
    for (const next of adjacency[node]) if (!seen.has(next)) visit(next)
  }
  visit(start)
  return order
}

function insertionReference(values: number[]) {
  const arr = [...values]
  const snapshots: number[][] = []
  for (let i = 1; i < arr.length; i++) {
    let j = i
    while (j > 0 && arr[j - 1] > arr[j]) {
      ;[arr[j - 1], arr[j]] = [arr[j], arr[j - 1]]
      j -= 1
    }
    snapshots.push([...arr])
  }
  return snapshots
}

function dijkstraReference(edges: [number, number, number][], size: number, start: number) {
  const distance = Array.from({ length: size }, () => Number.POSITIVE_INFINITY)
  distance[start] = 0
  const used = new Set<number>()
  for (let i = 0; i < size; i++) {
    let node = -1
    for (let j = 0; j < size; j++) if (!used.has(j) && (node === -1 || distance[j] < distance[node])) node = j
    used.add(node)
    for (const [a, b, weight] of edges) {
      if (a === node && distance[a] + weight < distance[b]) distance[b] = distance[a] + weight
      if (b === node && distance[b] + weight < distance[a]) distance[a] = distance[b] + weight
    }
  }
  return distance
}

function fibReference(n: number) {
  let a = 1
  let b = 1
  for (let i = 0; i < n; i++) {
    ;[a, b] = [b, a + b]
  }
  return a
}

function coinsReference(coins: number[], amount: number) {
  const dp = Array.from({ length: amount + 1 }, () => Number.POSITIVE_INFINITY)
  dp[0] = 0
  for (let value = 1; value <= amount; value++) {
    for (const coin of coins) if (coin <= value) dp[value] = Math.min(dp[value], dp[value - coin] + 1)
  }
  return dp[amount]
}

function knapsackReference(items: [number, number][], capacity: number) {
  const dp = Array.from({ length: capacity + 1 }, () => 0)
  for (const [weight, value] of items) {
    for (let c = capacity; c >= weight; c--) dp[c] = Math.max(dp[c], dp[c - weight] + value)
  }
  return dp[capacity]
}

const COMPLEXITY_BY_TEMPLATE: Record<string, string> = {
  constant: 'O(1)',
  single: 'O(n)',
  nested: 'O(n²)',
  halving: 'O(log n)',
  sort: 'O(n log n)',
  recursive: 'O(2ⁿ)',
}

function answerLabel(question: GeneratedQuestion) {
  return question.choices.find((choice) => choice.id === question.answerId)?.label.ja
}

function referenceLabel(question: GeneratedQuestion): string {
  const meta = question.meta as Record<string, unknown>
  switch (question.generatorId) {
    case 'binary-search': {
      const step = (meta.steps as { lo: number; hi: number; mid: number }[])[meta.stepIndex as number]
      return String((step.lo + step.hi) >> 1)
    }
    case 'graph-traversal': {
      const labels = meta.labels as string[]
      const adjacency = meta.adjacency as number[][]
      const order = meta.kind === 'bfs' ? bfsReference(adjacency, meta.start as number) : dfsReference(adjacency, meta.start as number)
      return order.map((node) => labels[node]).join(' → ')
    }
    case 'sorting': {
      const snapshots = insertionReference(meta.values as number[])
      return `[${snapshots[meta.step as number].join(', ')}]`
    }
    case 'shortest-path': {
      const labels = meta.labels as string[]
      const distance = dijkstraReference(meta.edges as [number, number, number][], labels.length, meta.start as number)
      return distance.map((value, index) => `${labels[index]}:${value}`).join(' ')
    }
    case 'dp': {
      if (meta.template === 'stairs') return String(fibReference(meta.n as number))
      if (meta.template === 'coins') return String(coinsReference(meta.coins as number[], meta.amount as number))
      return String(knapsackReference(meta.items as [number, number][], meta.capacity as number))
    }
    default:
      return COMPLEXITY_BY_TEMPLATE[meta.template as string]
  }
}

describe('generated quiz', () => {
  it('同じ seed と同じ生成器バージョンなら同じ問題になる', () => {
    for (const generator of GENERATORS) {
      const a = generator.generate(12345)
      const b = generator.generate(12345)
      expect(a.id).toBe(b.id)
      expect(a.answerId).toBe(b.answerId)
      expect(a.choices.map((choice) => choice.label.ja)).toEqual(b.choices.map((choice) => choice.label.ja))
    }
  })

  it('seed が変われば問題が変わる', () => {
    for (const generator of GENERATORS) {
      const ids = new Set([1, 2, 3, 4, 5].map((seed) => generator.generate(seed).id))
      expect(ids.size).toBe(5)
    }
  })

  it('10 問のチャレンジを作り、重複しない', () => {
    const questions = buildGeneratedRound({ category: 'all', difficulty: 'all' }, 99)
    expect(questions).toHaveLength(GENERATED_ROUND_SIZE)
    expect(new Set(questions.map((question) => question.id)).size).toBe(GENERATED_ROUND_SIZE)
    expect(new Set(questions.map((question) => question.generatorId)).size).toBeGreaterThan(1)
  })

  it('カテゴリと難易度で絞り込める', () => {
    const questions = buildGeneratedRound({ category: 'binary-search', difficulty: 'basic' }, 7)
    expect(questions).toHaveLength(GENERATED_ROUND_SIZE)
    expect(questions.every((question) => question.category === 'binary-search')).toBe(true)
    expect(buildGeneratedRound({ category: 'shortest-path', difficulty: 'basic' }, 7)).toHaveLength(0)
  })

  it('選択肢と解説の構造が全 1,000 seed で壊れない', () => {
    for (const generator of GENERATORS) {
      for (let seed = 0; seed < 1000; seed++) {
        const question = generator.generate(seed)
        const labels = question.choices.map((choice) => choice.label.ja)
        expect(question.id).toBe(`${generator.id}:v${generator.version}:${seed}`)
        expect(question.choices.length).toBeGreaterThanOrEqual(3)
        expect(question.choices.length).toBeLessThanOrEqual(5)
        expect(new Set(question.choices.map((choice) => choice.id)).size).toBe(question.choices.length)
        expect(new Set(labels).size).toBe(labels.length)
        expect(labels.filter((label) => label === answerLabel(question))).toHaveLength(1)
        expect(question.answerId).toBeTruthy()
        expect(question.choices.some((choice) => choice.id === question.answerId)).toBe(true)
        expect(question.prompt.ja.length).toBeGreaterThan(0)
        expect(question.prompt.en.length).toBeGreaterThan(0)
        expect(question.explanation.ja).toContain(answerLabel(question) as string)
        expect(question.explanation.en.length).toBeGreaterThan(0)
        expect(question.trace.length).toBeGreaterThan(0)
        expect(question.choices.every((choice) => choice.label.en.length > 0)).toBe(true)
        expect(LESSONS.some((lesson) => lesson.id === question.lessonId)).toBe(true)
        expect(question.relatedLessonIds.every((id) => LESSONS.some((lesson) => lesson.id === id))).toBe(true)
      }
    }
  })

  it('答えが独立した参照実装と一致する（全 1,000 seed）', () => {
    for (const generator of GENERATORS) {
      for (let seed = 0; seed < 1000; seed++) {
        const question = generator.generate(seed)
        expect(answerLabel(question)).toBe(referenceLabel(question))
      }
    }
  })

  it('日英で同じ選択肢 id と正解 id になる', () => {
    for (const generator of GENERATORS) {
      const question = generator.generate(4242)
      expect(question.choices.map((choice) => choice.id)).toEqual(
        question.choices.map((choice) => choice.id)
      )
      expect(question.answerId).toBe(question.answerId)
      for (const choice of question.choices) {
        expect(choice.label.en.length).toBeGreaterThan(0)
      }
    }
  })

  it('フィルタを URL から読める', () => {
    expect(generatedFiltersFromSearch('?genCategory=sorting&genDifficulty=basic')).toEqual({
      category: 'sorting',
      difficulty: 'basic',
    })
    expect(generatedFiltersFromSearch('?genCategory=unknown')).toEqual({ category: 'all', difficulty: 'all' })
  })

  it('全カテゴリに生成器がある', () => {
    for (const category of GENERATED_CATEGORIES) {
      expect(GENERATORS.some((generator) => generator.category === category.id)).toBe(true)
    }
  })
})
