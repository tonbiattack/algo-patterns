import { describe, expect, it } from 'vitest'
import { LESSONS } from '../lessons'
import { LESSON_EN } from './lessons.en'
import { lessonCoverageGaps } from './lesson-coverage'

/** 翻訳の抜けが「見逃されずに検出される」ことを固定する。 */
describe('翻訳の抜けの検出', () => {
  const lesson = LESSONS.find((item) => item.id === 'two-sum')
  const translation = LESSON_EN['two-sum']

  it('タイトルを空にすると欠落として扱う', () => {
    expect(lesson).toBeDefined()
    expect(translation).toBeDefined()
    const broken = { ...translation!, title: '' }
    const fields = lessonCoverageGaps(lesson!, broken).map((gap) => gap.field)
    expect(fields).toContain('title')
  })

  it('ステップの訳を落とすと欠落として扱う', () => {
    const broken = { ...translation!, steps: {} }
    const fields = lessonCoverageGaps(lesson!, broken).map((gap) => gap.field)
    expect(fields.some((field) => field.startsWith('steps'))).toBe(true)
  })

  it('完全な翻訳は欠落なし', () => {
    expect(lessonCoverageGaps(lesson!, translation!)).toEqual([])
  })
})
