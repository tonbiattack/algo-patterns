import type { Lesson } from '../engine/lesson'
import type { LessonTranslation } from './lessons.en'

export type CoverageGap = { field: string; ja: string }

/**
 * 教材の表示文字列のうち、英語訳が無いものを集める。
 * 「英語モードで日本語が残る」状態を CI とテストで検出するための関数。
 */
export function lessonCoverageGaps(lesson: Lesson, t: LessonTranslation): CoverageGap[] {
  const gaps: CoverageGap[] = []
  const seen = new Set<string>()
  const add = (field: string, ja: string) => {
    const key = field + '\u0000' + ja
    if (seen.has(key)) return
    seen.add(key)
    gaps.push({ field, ja })
  }
  const text = (field: string, ja: string | undefined, en: string | undefined) => {
    if (!ja) return
    if (!en || en.trim() === '') add(field, ja)
  }
  const list = (field: string, ja: string[], en: string[] | undefined) => {
    if (ja.length === 0) return
    if (!en || en.length !== ja.length) {
      add(field, ja.join(' / '))
      return
    }
    ja.forEach((item, index) => text(field + '[' + index + ']', item, en[index]))
  }

  text('title', lesson.title, t.title)
  text('summary', lesson.summary, t.summary)
  text('pattern', lesson.pattern, t.pattern)
  text('problem', lesson.problem, t.problem)
  text('inputSpec', lesson.inputSpec, t.inputSpec)
  text('outputSpec', lesson.outputSpec, t.outputSpec)
  list('constraints', lesson.constraints, t.constraints)
  list('applicability', lesson.applicability, t.applicability)
  list('counterexamples', lesson.counterexamples, t.counterexamples)
  text('insight', lesson.insight, t.insight)
  list('pitfalls', lesson.pitfalls, t.pitfalls)
  list('tags', lesson.tags, t.tags)
  list('presets', lesson.presets.map((preset) => preset.label), t.presets)
  list('cases', lesson.cases.map((testCase) => testCase.label), t.cases)
  if (lesson.complexity.note) text('complexityNote', lesson.complexity.note, t.complexityNote)
  if (lesson.bruteForce) text('bruteForce', lesson.bruteForce.description, t.bruteForce)

  const inputs = new Set<string>([lesson.defaultInput])
  lesson.presets.forEach((preset) => inputs.add(preset.input))
  lesson.cases.forEach((testCase) => inputs.add(testCase.input))
  for (const raw of inputs) {
    let steps
    try {
      steps = lesson.run(raw).steps
    } catch {
      continue
    }
    for (const step of steps) {
      text('steps', step.note, t.steps?.[step.note])
      if (step.detail) text('details', step.detail, t.details?.[step.detail])
    }
  }
  return gaps
}

export function lessonTranslationComplete(lesson: Lesson, t: LessonTranslation): boolean {
  return lessonCoverageGaps(lesson, t).length === 0
}


