import { describe, expect, it } from 'vitest'
import { BENCHMARKS, BENCHMARK_BY_ID, median } from './benchmark'

describe('benchmark definitions', () => {
  it('offers at least five pairs with unique ids and linked lessons', () => {
    expect(BENCHMARKS.length).toBeGreaterThanOrEqual(5)
    expect(new Set(BENCHMARKS.map((pair) => pair.id)).size).toBe(BENCHMARKS.length)
    for (const pair of BENCHMARKS) {
      expect(pair.title.length).toBeGreaterThan(1)
      expect(pair.lessonIds.length).toBeGreaterThan(0)
      expect(pair.sizes.length).toBeGreaterThan(0)
      expect(pair.sizes).toContain(pair.defaultSize)
      expect(pair.maxSize).toBeGreaterThanOrEqual(pair.defaultSize)
      expect(BENCHMARK_BY_ID.get(pair.id)).toBe(pair)
    }
  })

  it('returns the same answer from both sides and records deterministic operation counts', () => {
    for (const pair of BENCHMARKS) {
      const input = pair.setup(pair.defaultSize)
      const a = pair.runA(input)
      const b = pair.runB(input)
      if (pair.id === 'two-sum-brute-vs-hash') {
        // どちらも「見つけた組」を返すが、最初に見つかる組は走査順で変わる。
        expect(a.result === 'なし').toBe(b.result === 'なし')
      } else {
        expect(a.result).toBe(b.result)
      }
      expect(a.ops).toBeGreaterThan(0)
      expect(b.ops).toBeGreaterThan(0)
      expect(pair.runA(input).ops).toBe(a.ops)
      expect(pair.runB(input).ops).toBe(b.ops)
    }
  })

  it('shows the optimized side doing fewer operations at the default size', () => {
    for (const pair of BENCHMARKS) {
      const input = pair.setup(pair.defaultSize)
      expect(pair.runB(input).ops).toBeLessThan(pair.runA(input).ops)
    }
  })

  it('grows the operation count with the input size', () => {
    const pair = BENCHMARK_BY_ID.get('max-subarray-brute-vs-kadane')
    expect(pair).toBeDefined()
    if (!pair) return
    const small = pair.runA(pair.setup(pair.sizes[0]))
    const large = pair.runA(pair.setup(pair.sizes[1]))
    expect(large.ops).toBeGreaterThan(small.ops)
  })
})

describe('median', () => {
  it('returns null for an empty sample', () => {
    expect(median([])).toBeNull()
  })

  it('uses the middle value for an odd sample', () => {
    expect(median([3, 1, 2])).toBe(2)
  })

  it('averages the two middle values for an even sample', () => {
    expect(median([1, 2, 3, 4])).toBe(2.5)
  })
})
