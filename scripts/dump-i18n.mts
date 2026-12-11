import { mkdirSync, writeFileSync } from 'node:fs'
import { LESSONS } from '../src/lessons'

const ids = process.argv.slice(2)
if (ids.length === 0) {
  console.error('usage: vite-node scripts/dump-i18n.mts <lesson-id...>')
  process.exit(1)
}

mkdirSync('tmp/i18n', { recursive: true })

for (const id of ids) {
  const lesson = LESSONS.find((l) => l.id === id)
  if (!lesson) {
    console.error(`unknown lesson: ${id}`)
    process.exit(1)
  }

  const notes = new Set<string>()
  const details = new Set<string>()
  const inputs = [lesson.defaultInput, ...lesson.presets.map((p) => p.input), ...lesson.cases.map((c) => c.input)]
  for (const input of inputs) {
    for (const step of lesson.run(input).steps) {
      if (step.note) notes.add(step.note)
      if (step.detail) details.add(step.detail)
    }
  }

  const dump = {
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    pattern: lesson.pattern,
    problem: lesson.problem,
    inputSpec: lesson.inputSpec,
    outputSpec: lesson.outputSpec,
    constraints: lesson.constraints,
    applicability: lesson.applicability,
    counterexamples: lesson.counterexamples,
    insight: lesson.insight,
    pitfalls: lesson.pitfalls,
    tags: lesson.tags,
    presets: lesson.presets.map((p) => p.label),
    cases: lesson.cases.map((c) => c.label),
    complexityNote: lesson.complexity.note ?? '',
    bruteForceName: lesson.bruteForce?.name ?? '',
    bruteForce: lesson.bruteForce?.description ?? '',
    steps: [...notes],
    details: [...details],
  }
  writeFileSync(`tmp/i18n/${id}.json`, JSON.stringify(dump, null, 2), 'utf8')
  console.log(`${id}: ${notes.size} steps, ${details.size} details`)
}

