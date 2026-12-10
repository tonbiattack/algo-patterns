import { describe, expect, it } from 'vitest'
import { BENCHMARK_BY_ID } from '../data/benchmark'
import { measurePair } from './benchmark-run'

const pair = BENCHMARK_BY_ID.get('linear-vs-binary-search')

describe('measurePair', () => {
  if (!pair) throw new Error('benchmark pair missing')

  it('reports deterministic operation counts and a median time', async () => {
    const result = await measurePair(pair, 10_000, { runs: 2, warmup: 0 })
    const input = pair.setup(10_000)
    expect(result.runs).toBe(2)
    expect(result.a.ops).toBe(pair.runA(input).ops)
    expect(result.b.ops).toBe(pair.runB(input).ops)
    expect(result.a.ms).not.toBeNull()
    expect(result.b.ms).not.toBeNull()
    expect(result.a.ms ?? -1).toBeGreaterThanOrEqual(0)
    expect(result.aborted).toBe(false)
  })

  it('stops early when the caller asks to abort', async () => {
    const result = await measurePair(pair, 10_000, {
      runs: 5,
      warmup: 0,
      shouldStop: () => true,
    })
    expect(result.aborted).toBe(true)
    expect(result.runs).toBe(0)
    expect(result.a.ms).toBeNull()
  })
})
