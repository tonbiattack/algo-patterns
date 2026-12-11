import { mkdirSync, writeFileSync } from 'node:fs'
import { LESSONS } from '../src/lessons'

mkdirSync('tmp/i18n', { recursive: true })

const rows: { id: string; steps: number; details: number; chars: number }[] = []

for (const lesson of LESSONS) {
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
  writeFileSync(`tmp/i18n/${lesson.id}.json`, JSON.stringify(dump, null, 2), 'utf8')
  const chars = JSON.stringify(dump).length
  rows.push({ id: lesson.id, steps: notes.size, details: details.size, chars })
}

rows.sort((a, b) => a.chars - b.chars)
writeFileSync('tmp/i18n/summary.json', JSON.stringify(rows, null, 2), 'utf8')
console.log(`dumped ${rows.length} lessons`)
console.log(rows.slice(0, 10).map((r) => `${r.id}: ${r.steps} steps, ${r.chars} chars`).join('\n'))
