import type { LessonTranslation } from '../lessons.en'
import { translation as lesson0 } from './bst-lca'
import { translation as lesson1 } from './contains-duplicate'
import { translation as lesson2 } from './last-stone-weight'
import { translation as lesson3 } from './meet-in-the-middle'
import { translation as lesson4 } from './reverse-nodes-in-k-group'
import { translation as lesson5 } from './rotate-array'
import { translation as lesson6 } from './subsets'
import { translation as lesson7 } from './subsets-ii'
import { translation as lesson8 } from './two-sum'
import { translation as lesson9 } from './unique-paths'
import { translation as lesson10 } from './valid-parentheses'

/** Complete English translations, keyed by lesson id. */
export const EN_LESSONS: Record<string, LessonTranslation> = {
  'bst-lca': lesson0,
  'contains-duplicate': lesson1,
  'last-stone-weight': lesson2,
  'meet-in-the-middle': lesson3,
  'reverse-nodes-in-k-group': lesson4,
  'rotate-array': lesson5,
  'subsets': lesson6,
  'subsets-ii': lesson7,
  'two-sum': lesson8,
  'unique-paths': lesson9,
  'valid-parentheses': lesson10,
}

export const EN_LESSON_IDS = Object.keys(EN_LESSONS)
