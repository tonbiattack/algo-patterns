import { LESSONS } from '../src/lessons'
import { EN_LESSONS } from '../src/i18n/en/index.ts'

/**
 * 英訳の構造監査。意味の正しさは人が見るしかないが、
 * 「訳が入っていない」「数が食い違う」「配列がずれている」は機械で検出する。
 */
const problems: string[] = []
const KANA = /[ぁ-んァ-ヶ一-龠]/

function digits(text: string | undefined): string {
  return (text?.match(/\d+/g) ?? []).filter((n) => n.length >= 2).sort().join(',')
}

let checkedSteps = 0
let checkedFields = 0

for (const lesson of LESSONS) {
  const t = EN_LESSONS[lesson.id as keyof typeof EN_LESSONS]
  if (!t) {
    problems.push(`${lesson.id}: 英訳がない`)
    continue
  }
  for (const [field, ja, en] of [
    ['title', lesson.title, t.title],
    ['summary', lesson.summary, t.summary],
    ['problem', lesson.problem, t.problem],
    ['insight', lesson.insight, t.insight],
  ] as const) {
    checkedFields += 1
    if (!en?.trim()) problems.push(`${lesson.id}: ${field} が空`)
    else if (KANA.test(en)) problems.push(`${lesson.id}: ${field} に日本語が残る`)
    else if (digits(ja) !== digits(en)) problems.push(`${lesson.id}: ${field} の数値が原文と違う`)
  }

  for (const [field, jaArr, enArr] of [
    ['constraints', lesson.constraints, t.constraints],
    ['applicability', lesson.applicability, t.applicability],
    ['counterexamples', lesson.counterexamples, t.counterexamples],
    ['pitfalls', lesson.pitfalls, t.pitfalls],
  ] as const) {
    checkedFields += 1
    if (!enArr || enArr.length !== jaArr.length) {
      problems.push(`${lesson.id}: ${field} の数が違う（${jaArr.length} → ${enArr?.length ?? 0}）`)
      continue
    }
    for (const [i, en] of enArr.entries()) {
      if (!en.trim()) problems.push(`${lesson.id}: ${field}[${i}] が空`)
      else if (KANA.test(en)) problems.push(`${lesson.id}: ${field}[${i}] に日本語が残る`)
    }
  }

  const notes = new Set<string>()
  for (const input of [lesson.defaultInput, ...lesson.presets.map((p) => p.input), ...lesson.cases.map((c) => c.input)]) {
    for (const step of lesson.run(input).steps) notes.add(step.note)
  }
  for (const ja of notes) {
    checkedSteps += 1
    const en = t.steps?.[ja]
    if (!en?.trim()) problems.push(`${lesson.id}: ステップ「${ja.slice(0, 30)}」の訳がない`)
    else if (KANA.test(en)) problems.push(`${lesson.id}: ステップ「${ja.slice(0, 30)}」に日本語が残る`)
  }
}

if (problems.length > 0) {
  console.error(`英訳の構造監査で ${problems.length} 件の問題:`)
  for (const problem of problems.slice(0, 40)) console.error(`  - ${problem}`)
  process.exit(1)
}

console.log(`英訳の構造監査 OK（${LESSONS.length} 教材 / ${checkedFields} 項目 / ${checkedSteps} ステップ）`)
