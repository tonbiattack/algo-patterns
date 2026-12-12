import { readFileSync } from 'node:fs'
import { LESSONS } from '../src/lessons'
import { EN_LESSON_IDS } from '../src/i18n/en/index.ts'

/**
 * ドキュメントの数値・方針が実データとずれていないかを検査する。
 * 片方だけ更新して CI が通る、という状態を作らないためのゲート。
 */
const docs = {
  'README.md': readFileSync('README.md', 'utf8'),
  'README.en.md': readFileSync('README.en.md', 'utf8'),
  'docs/i18n-plan.md': readFileSync('docs/i18n-plan.md', 'utf8'),
}

const problems: string[] = []

const total = LESSONS.length
const byCategory = new Map<string, number>()
for (const lesson of LESSONS) byCategory.set(lesson.category, (byCategory.get(lesson.category) ?? 0) + 1)

const CATEGORY_JA: Record<string, string> = {
  'array-string': '配列・文字列',
  'search-stack': '探索・区間',
  'graph-tree': 'グラフ・木',
  'dp-backtracking': '全探索・DP',
  bit: 'ビット演算',
  math: '数学・数論',
}

// 1. カテゴリ表の枚数
for (const [id, ja] of Object.entries(CATEGORY_JA)) {
  const expected = byCategory.get(id) ?? 0
  const row = new RegExp(`^\\| ${ja} \\| (\\d+) \\|`, 'm').exec(docs['README.md'])
  if (!row) {
    problems.push(`README.md にカテゴリ「${ja}」の行がない`)
    continue
  }
  const documented = Number(row[1])
  if (documented !== expected) problems.push(`README.md「${ja}」の枚数が ${documented}（実データは ${expected}）`)
}

// 2. 全教材の数を書いているか
if (!docs['README.md'].includes(`全 ${total} 教材`)) problems.push(`README.md に「全 ${total} 教材」がない`)
if (!docs['README.md'].includes(`全 ${total} 図版`)) problems.push(`README.md に「全 ${total} 図版」がない`)
if (!docs['docs/i18n-plan.md'].includes(`${total}`)) problems.push(`docs/i18n-plan.md に教材数 ${total} がない`)

// 3. 英語化の現状と矛盾する古い記述
const stale = [
  ['README.md', '代表 8 教材'],
  ['README.md', '残り 190 教材'],
  ['README.md', '一部のみ英語'],
  ['README.en.md', 'Japanese-language learning site'],
  ['docs/i18n-plan.md', '残り 190 教材'],
]
for (const [file, phrase] of stale) {
  if (docs[file].includes(phrase)) problems.push(`${file} に古い記述「${phrase}」が残っている`)
}

// 4. 翻訳の網羅とゲートの記載
if (EN_LESSON_IDS.length !== total) {
  problems.push(`英語データが ${EN_LESSON_IDS.length} 件（教材は ${total} 件）`)
}
for (const phrase of ['i18n:coverage', 'i18n:register']) {
  if (!docs['docs/i18n-plan.md'].includes(phrase)) problems.push(`docs/i18n-plan.md に「${phrase}」がない`)
}


// 5. CI が同じゲートを実行し、失敗時にデプロイしないこと
const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')
for (const script of ['i18n:register', 'i18n:coverage', 'line-map:check', 'docs:check', 'stats:check', 'seo:check', 'export:check', 'test:exec']) {
  if (!workflow.includes(script)) problems.push(`CI が ${script} を実行していない`)
}
if (!workflow.includes('needs: [check, e2e]')) problems.push('デプロイが check と e2e に依存していない')

if (problems.length > 0) {
  console.error('ドキュメントと実データがずれています:')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}

console.log(`ドキュメント同期 OK（教材 ${total} / カテゴリ ${byCategory.size} / 英語 ${EN_LESSON_IDS.length}）`)

