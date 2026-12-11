import { describe, expect, it } from 'vitest'
import { LESSONS } from '../lessons'
import { EN_LESSON_IDS, EN_LESSONS } from './en'
import { lessonCoverageGaps } from './lesson-coverage'

describe('英語教材の完全性', () => {
  const byId = new Map(LESSONS.map((lesson) => [lesson.id, lesson]))

  it('完全翻訳の教材 ID は実在する', () => {
    for (const id of EN_LESSON_IDS) expect(byId.has(id), id).toBe(true)
  })

  for (const id of EN_LESSON_IDS) {
    it(`${id} は全フィールドと全ステップに英語訳がある`, () => {
      const lesson = byId.get(id)
      expect(lesson, id).toBeDefined()
      const gaps = lessonCoverageGaps(lesson!, EN_LESSONS[id])
      expect(gaps.map((gap) => gap.field + ': ' + gap.ja)).toEqual([])
    })
  }
})
