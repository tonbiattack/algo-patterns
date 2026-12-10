import { describe, expect, it } from 'vitest'
import { COMPLEXITY_QUIZ } from './complexity-quiz'
import { buildFillQuestions } from './fill-quiz'
import { buildRound, DEFAULT_FILTERS } from './random-quiz'
import { buildStepQuestions } from './step-quiz'
import {
  auditComplexityQuestions,
  auditFillQuestions,
  auditRandomRound,
  auditStepQuestions,
} from './quiz-audit'

const SEEDS = [1, 2, 3, 7, 11, 19, 23, 31, 47, 97]

describe('quiz audit', () => {
  it('keeps step questions valid for many seeds', () => {
    for (const seed of SEEDS) {
      const questions = buildStepQuestions(seed)
      expect(questions.length).toBeGreaterThanOrEqual(8)
      expect(auditStepQuestions(questions), `seed=${seed}`).toEqual([])
    }
  })

  it('keeps fill questions valid for many seeds', () => {
    for (const seed of SEEDS) {
      const questions = buildFillQuestions(seed)
      expect(questions.length).toBeGreaterThanOrEqual(8)
      expect(auditFillQuestions(questions), `seed=${seed}`).toEqual([])
    }
  })

  it('keeps random rounds valid and reproducible for many seeds', () => {
    for (const seed of SEEDS) {
      const first = buildRound(DEFAULT_FILTERS, seed)
      const second = buildRound(DEFAULT_FILTERS, seed)
      expect(auditRandomRound(first), `seed=${seed}`).toEqual([])
      expect(first.map((q) => q.id)).toEqual(second.map((q) => q.id))
      expect(first.map((q) => q.options)).toEqual(second.map((q) => q.options))
    }
  })

  it('keeps the complexity quiz valid', () => {
    expect(COMPLEXITY_QUIZ.length).toBeGreaterThanOrEqual(10)
    expect(auditComplexityQuestions(COMPLEXITY_QUIZ)).toEqual([])
  })

  it('detects intentionally broken data', () => {
    const questions = buildStepQuestions(1)
    const broken = [
      { ...questions[0], choices: ['同じ', '同じ', 'b', 'c'], answer: 9, explanation: '' },
      ...questions.slice(1),
    ]
    const problems = auditStepQuestions(broken)
    expect(problems.some((problem) => problem.includes('選択肢が重複'))).toBe(true)
    expect(problems.some((problem) => problem.includes('答えが選択肢の外'))).toBe(true)
    expect(problems.some((problem) => problem.includes('解説が短い'))).toBe(true)

    const fills = buildFillQuestions(1)
    const brokenFill = [{ ...fills[0], correct: [] }, ...fills.slice(1)]
    expect(auditFillQuestions(brokenFill).some((problem) => problem.includes('正解がない'))).toBe(true)
  })
})
