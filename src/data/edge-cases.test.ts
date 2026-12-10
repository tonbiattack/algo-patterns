import { describe, expect, it } from 'vitest'
import { EDGE_CASES, EDGE_CASE_KIND_LABELS, type EdgeCaseKind } from './edge-cases'
import { LESSON_BY_ID } from '../lessons'

describe('edge cases', () => {
  it('has unique ids and covers at least five kinds', () => {
    expect(EDGE_CASES.length).toBeGreaterThanOrEqual(5)
    expect(new Set(EDGE_CASES.map((item) => item.id)).size).toBe(EDGE_CASES.length)
    const kinds = new Set(EDGE_CASES.map((item) => item.kind))
    expect(kinds.size).toBeGreaterThanOrEqual(5)
    for (const kind of kinds) {
      expect(EDGE_CASE_KIND_LABELS[kind as EdgeCaseKind]).toBeTruthy()
    }
  })

  it('points every case at an existing lesson', () => {
    for (const item of EDGE_CASES) {
      expect(LESSON_BY_ID[item.lessonId], item.id).toBeTruthy()
      expect(item.title.length).toBeGreaterThan(0)
      expect(item.input.length).toBeGreaterThan(0)
      expect(item.why.length).toBeGreaterThan(10)
      expect(item.expected.length).toBeGreaterThan(5)
      expect(item.learn.length).toBeGreaterThan(10)
    }
  })
})
