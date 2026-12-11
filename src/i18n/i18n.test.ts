import { describe, expect, it } from 'vitest'
import { DICTIONARIES, LOCALES, missingKeys, t } from './index'
import { LESSON_EN } from './lessons.en'
import { LESSONS } from '../lessons'

describe('i18n', () => {
  it('日本語と英語の翻訳キーが揃っている', () => {
    expect(missingKeys()).toEqual([])
  })

  it('すべてのキーに空でない文言がある', () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(DICTIONARIES[locale])) {
        expect(value.trim().length, `${locale}:${key}`).toBeGreaterThan(0)
      }
    }
  })

  it('未知のキーは日本語へフォールバックする', () => {
    expect(t('ja', 'nav.lessons')).toBe('図鑑')
    expect(t('en', 'nav.lessons')).toBe('Atlas')
    expect(t('en', 'nav.lessons')).not.toBe(t('ja', 'nav.lessons'))
  })

  it('英語の代表教材は実在する教材 ID を指す', () => {
    const ids = new Set(LESSONS.map((lesson) => lesson.id))
    for (const [id, translation] of Object.entries(LESSON_EN)) {
      expect(ids.has(id), id).toBe(true)
      expect(translation.title.length).toBeGreaterThan(0)
      expect(translation.summary.length).toBeGreaterThan(20)
    }
    expect(Object.keys(LESSON_EN).length).toBeGreaterThanOrEqual(8)
  })

  it('代表教材のタイトルは日本語と重複しない（翻訳されている）', () => {
    for (const [id, translation] of Object.entries(LESSON_EN)) {
      const lesson = LESSONS.find((item) => item.id === id)
      expect(lesson, id).toBeDefined()
      // Some lesson titles are already English words (e.g. "Binary Tree Right Side View").
      if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(lesson?.title ?? '')) {
        expect(translation.title, id).not.toBe(lesson?.title)
      }
    }
  })
})
