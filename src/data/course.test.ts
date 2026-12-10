import { describe, expect, it } from 'vitest'
import {
  COURSES,
  courseProgress,
  nextRecommendation,
  parseCourseDone,
  validateCourses,
} from './course'

describe('course data', () => {
  it('3 コース以上あり、参照切れも重複も無い', () => {
    expect(COURSES.length).toBeGreaterThanOrEqual(3)
    expect(validateCourses()).toEqual([])
  })

  it('コースごとに章が 3 つ以上あり、教材 ID は実在する', () => {
    for (const course of COURSES) {
      expect(course.chapters.length).toBeGreaterThanOrEqual(3)
      for (const chapter of course.chapters) {
        expect(chapter.lessonIds.length).toBeGreaterThan(0)
        expect(chapter.checkpoint.choices.length).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('壊れた参照を検出する', () => {
    const broken = structuredClone(COURSES[0])
    broken.chapters[0].lessonIds.push('missing-lesson')
    expect(validateCourses([broken])).toContainEqual(
      expect.stringContaining('missing-lesson'),
    )
    broken.chapters[0].checkpoint.answer = 9
    expect(validateCourses([broken])).toContainEqual(
      expect.stringContaining('正解の添字'),
    )
  })
})

describe('course progress', () => {
  it('完了章から進捗と次の章を返す', () => {
    const course = COURSES[0]
    const progress = courseProgress(course, [course.chapters[0].id])
    expect(progress.done).toBe(1)
    expect(progress.total).toBe(course.chapters.length)
    expect(progress.percent).toBe(20)
    expect(progress.nextChapter?.id).toBe(course.chapters[1].id)
  })

  it('全部完了なら nextChapter は null', () => {
    const course = COURSES[0]
    const all = course.chapters.map((chapter) => chapter.id)
    expect(courseProgress(course, all).nextChapter).toBeNull()
  })

  it('未読の教材を次のおすすめとして返す', () => {
    const course = COURSES[0]
    const first = course.chapters[0]
    const recommendation = nextRecommendation(course, [], [first.lessonIds[0]])
    expect(recommendation?.chapter.id).toBe(first.id)
    expect(recommendation?.lessonId).toBe(first.lessonIds[1])
  })

  it('章が完了していれば次の章へ進む', () => {
    const course = COURSES[0]
    const recommendation = nextRecommendation(
      course,
      [course.chapters[0].id],
      course.chapters[0].lessonIds,
    )
    expect(recommendation?.chapter.id).toBe(course.chapters[1].id)
  })
})

describe('parseCourseDone', () => {
  it('壊れた保存値は空として扱う', () => {
    expect(parseCourseDone('{')).toEqual({})
    expect(parseCourseDone('[]')).toEqual({})
    expect(parseCourseDone(JSON.stringify({ beginner: [1, 'x'] }))).toEqual({
      beginner: ['x'],
    })
  })
})
