import { LESSONS } from '../src/lessons'
import { EN_LESSONS, EN_LESSON_IDS } from '../src/i18n/en/index.ts'
import { LESSON_EN } from '../src/i18n/lessons.en'
import { lessonCoverageGaps } from '../src/i18n/lesson-coverage'

const strict = process.argv.includes('--strict')
const MIN_TRANSLATED = 1
let incomplete = 0
let totalGaps = 0
let numericDrift: string[] = []
const perCategory = new Map<string, { done: number; total: number }>()

/** Digit groups inside a string. A translation must keep every one of them. */
function numbersIn(text: string): string[] {
  // 1 桁の数は英語で語になることが多いので、桁を持つ数だけを照合する。
  return (text.match(/\d+/g) ?? []).filter((n) => n.length >= 2)
}

/** The Japanese numbers must all appear in the English text. */
function missingNumbers(ja: string, en: string): string[] {
  const enNumbers = new Set(numbersIn(en))
  return numbersIn(ja).filter((n) => !enNumbers.has(n))
}

function pair(lessonId: string, field: string, ja: string | undefined, en: string | undefined) {
  if (!ja || !en) return
  const missing = missingNumbers(ja, en)
  if (missing.length > 0) numericDrift.push(`${lessonId} ${field}: ${missing.join(', ')}`)
}

function pairAll(lessonId: string, field: string, ja: string[] | undefined, en: string[] | undefined) {
  if (!ja) return
  for (let i = 0; i < ja.length; i += 1) pair(lessonId, `${field}[${i}]`, ja[i], en?.[i])
}

for (const lesson of LESSONS) {
  const stat = perCategory.get(lesson.category) ?? { done: 0, total: 0 }
  stat.total += 1
  const translation = LESSON_EN[lesson.id]
  if (translation) stat.done += 1
  perCategory.set(lesson.category, stat)
  if (!translation) continue
  const gaps = lessonCoverageGaps(lesson, translation)
  const complete = gaps.length === 0
  if (!complete && EN_LESSON_IDS.includes(lesson.id)) {
    incomplete += 1
    totalGaps += gaps.length
    console.log(`\n✗ ${lesson.id} (${gaps.length} gaps)`)
    for (const gap of gaps.slice(0, 4)) console.log(`  - ${gap.field}: ${gap.ja.slice(0, 60)}`)
  } else if (!complete) {
    totalGaps += gaps.length
  }

  if (!EN_LESSON_IDS.includes(lesson.id)) continue
  const t = translation
  pair(lesson.id, 'title', lesson.title, t.title)
  pair(lesson.id, 'summary', lesson.summary, t.summary)
  pair(lesson.id, 'problem', lesson.problem, t.problem)
  pair(lesson.id, 'inputSpec', lesson.inputSpec, t.inputSpec)
  pair(lesson.id, 'outputSpec', lesson.outputSpec, t.outputSpec)
  pair(lesson.id, 'insight', lesson.insight, t.insight)
  pair(lesson.id, 'complexityNote', lesson.complexity.note, t.complexityNote)
  if (lesson.bruteForce) {
    pair(lesson.id, 'bruteForceName', lesson.bruteForce.name, t.bruteForceName)
    pair(lesson.id, 'bruteForce', lesson.bruteForce.description, t.bruteForce)
  }
  pairAll(lesson.id, 'constraints', lesson.constraints, t.constraints)
  pairAll(lesson.id, 'applicability', lesson.applicability, t.applicability)
  pairAll(lesson.id, 'counterexamples', lesson.counterexamples, t.counterexamples)
  pairAll(lesson.id, 'pitfalls', lesson.pitfalls, t.pitfalls)
  pairAll(
    lesson.id,
    'presets',
    lesson.presets.map((p) => p.label),
    t.presets,
  )
  pairAll(
    lesson.id,
    'cases',
    lesson.cases.map((c) => c.label),
    t.cases,
  )

  const notes = new Set<string>()
  const inputs = [lesson.defaultInput, ...lesson.presets.map((p) => p.input), ...lesson.cases.map((c) => c.input)]
  for (const input of inputs) {
    for (const step of lesson.run(input).steps) {
      notes.add(step.note)
      if (step.detail) notes.add(step.detail)
    }
  }
  for (const ja of notes) {
    pair(lesson.id, 'step', ja, t.steps?.[ja])
    pair(lesson.id, 'detail', ja, t.details?.[ja])
  }
}

console.log('\nカテゴリ別の英語タイトル・要約カバレッジ:')
for (const [category, stat] of perCategory) {
  console.log(`  ${category.padEnd(20)} ${stat.done}/${stat.total}`)
}
const translated = EN_LESSON_IDS.length
console.log(`\n完全翻訳（全フィールド + 全ステップ）: ${translated} / ${LESSONS.length} 教材`)
console.log(`完全翻訳の不足: ${incomplete} 教材 / ${totalGaps} 文字列`)
console.log(`数値の不一致: ${numericDrift.length} 件`)
for (const drift of numericDrift.slice(0, 12)) console.log(`  ! ${drift}`)

if (strict && (incomplete > 0 || translated < MIN_TRANSLATED || numericDrift.length > 0)) {
  console.error('\n英語化の品質ゲートに失敗しました。')
  process.exit(1)
}



