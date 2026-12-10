import type { ComplexityQuestion } from './complexity-quiz'
import type { FillQuestion } from './fill-quiz'
import { LESSON_BY_ID } from '../lessons'
import type { RoundQuestion } from './random-quiz'
import type { StepQuestion } from './step-quiz'

/**
 * 出題データの機械的な検証。内容の正しさ（解説が分かりやすいか）ではなく、
 * 「答えが選択肢に 1 つだけあるか」「同じ入力で同じ問題が出るか」のような
 * 壊れたら気づける性質だけを見る。意図的に壊したデータを渡すと問題を返す。
 */
export function auditStepQuestions(questions: readonly StepQuestion[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const question of questions) {
    if (seen.has(question.id)) problems.push(`step: id が重複 ${question.id}`)
    seen.add(question.id)
    if (!question.prompt.trim()) problems.push(`step: id=${question.id} の設問が空`)
    if (question.choices.length !== 4) problems.push(`step: id=${question.id} の選択肢が 4 つでない`)
    if (new Set(question.choices).size !== question.choices.length) {
      problems.push(`step: id=${question.id} の選択肢が重複`)
    }
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.choices.length) {
      problems.push(`step: id=${question.id} の答えが選択肢の外`)
    }
    if (question.explanation.trim().length < 10) problems.push(`step: id=${question.id} の解説が短い`)
    const lesson = LESSON_BY_ID[question.lessonId]
    if (!lesson) {
      problems.push(`step: id=${question.id} の教材が存在しない`)
    } else {
      if (question.stepIndex < 0 || question.stepIndex >= lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput).steps.length) {
        problems.push(`step: id=${question.id} のステップが範囲外`)
      }
      if (question.revealStep < 0 || question.revealStep >= lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput).steps.length) {
        problems.push(`step: id=${question.id} の答え合わせ位置が範囲外`)
      }
    }
  }
  return problems
}

export function auditFillQuestions(questions: readonly FillQuestion[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const question of questions) {
    if (seen.has(question.id)) problems.push(`fill: id が重複 ${question.id}`)
    seen.add(question.id)
    if (question.choices.length < 2) problems.push(`fill: id=${question.id} の選択肢が少ない`)
    if (new Set(question.choices).size !== question.choices.length) {
      problems.push(`fill: id=${question.id} の選択肢が重複`)
    }
    if (question.correct.length === 0) problems.push(`fill: id=${question.id} に正解がない`)
    for (const index of question.correct) {
      if (!Number.isInteger(index) || index < 0 || index >= question.choices.length) {
        problems.push(`fill: id=${question.id} の正解が選択肢の外`)
      }
    }
    const lines = question.code.split('\n')
    if (question.blankLine < 1 || question.blankLine > lines.length) {
      problems.push(`fill: id=${question.id} の空欄行が範囲外`)
    } else if (!lines[question.blankLine - 1].trim()) {
      problems.push(`fill: id=${question.id} の空欄行が空`)
    }
    if (!question.explanation.trim()) problems.push(`fill: id=${question.id} の解説が空`)
  }
  return problems
}

export function auditRandomRound(questions: readonly RoundQuestion[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const question of questions) {
    if (seen.has(question.id)) problems.push(`random: id が重複 ${question.id}`)
    seen.add(question.id)
    if (question.options.length !== 4) problems.push(`random: id=${question.id} の選択肢が 4 つでない`)
    if (new Set(question.options).size !== question.options.length) {
      problems.push(`random: id=${question.id} の選択肢が重複`)
    }
    if (question.answer < 0 || question.answer >= question.options.length) {
      problems.push(`random: id=${question.id} の答えが選択肢の外`)
    }
    for (const index of question.alsoValid) {
      if (index < 0 || index >= question.options.length || index === question.answer) {
        problems.push(`random: id=${question.id} の別解が不正`)
      }
    }
  }
  return problems
}

export function auditComplexityQuestions(questions: readonly ComplexityQuestion[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const question of questions) {
    if (seen.has(question.id)) problems.push(`complexity: id が重複 ${question.id}`)
    seen.add(question.id)
    if (question.choices.length !== 4) problems.push(`complexity: id=${question.id} の選択肢が 4 つでない`)
    if (new Set(question.choices).size !== question.choices.length) {
      problems.push(`complexity: id=${question.id} の選択肢が重複`)
    }
    if (question.answer < 0 || question.answer >= question.choices.length) {
      problems.push(`complexity: id=${question.id} の答えが選択肢の外`)
    }
    if (!question.premise.trim()) problems.push(`complexity: id=${question.id} の前提が空`)
    if (!question.explanation.trim()) problems.push(`complexity: id=${question.id} の解説が空`)
  }
  return problems
}



