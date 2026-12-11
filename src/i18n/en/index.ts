import type { LessonTranslation } from '../lessons.en'
import { translation as twoSum } from './two-sum'

/** Complete English translations, keyed by lesson id. */
export const EN_LESSONS: Record<string, LessonTranslation> = {
  'two-sum': twoSum,
}

export const EN_LESSON_IDS = Object.keys(EN_LESSONS)
