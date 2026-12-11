import type { QuizItem } from '../../data/quiz'
import type { ComplexityQuestion } from '../../data/complexity-quiz'
import { SELECT_QUIZ_EN } from './select-en'
import { COMPLEXITY_QUIZ_EN } from './complexity-en'

/**
 * クイズの問題バンクを英語に差し替える（#53）。
 * 未翻訳の項目は日本語のまま返し、画面側で「日本語のまま」と断る。
 */
export function localizeSelectItem(item: QuizItem): QuizItem {
  const en = SELECT_QUIZ_EN[item.id]
  if (!en) return item
  return {
    ...item,
    prompt: en.prompt ?? item.prompt,
    clues: en.clues ?? item.clues,
    options: en.options ?? item.options,
    explanation: en.explanation ?? item.explanation,
    alternative: en.alternative ?? item.alternative,
    alsoValidNote: en.alsoValidNote ?? item.alsoValidNote,
  }
}

export function localizeComplexityQuestion(
  question: ComplexityQuestion,
): ComplexityQuestion {
  const en = COMPLEXITY_QUIZ_EN[question.id]
  if (!en) return question
  return {
    ...question,
    premise: en.premise ?? question.premise,
    choices: en.choices ?? question.choices,
    explanation: en.explanation ?? question.explanation,
    opsExample: en.opsNote
      ? { ...question.opsExample, note: en.opsNote }
      : question.opsExample,
  }
}
