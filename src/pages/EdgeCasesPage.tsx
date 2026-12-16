import { useMemo, useState } from 'react'
import { NewTabLink } from '../components/NewTabLink'
import { Link } from 'react-router-dom'
import {
  EDGE_CASES,
  EDGE_CASE_KIND_LABELS,
  type EdgeCaseKind,
} from '../data/edge-cases'
import { LESSON_BY_ID } from '../lessons'
import { useLocale } from '../i18n/useLocale'
import { EDGE_CASES_EN, EDGE_KINDS_EN } from '../i18n/quiz/edge-en'
import { LESSON_EN } from '../i18n/lessons.en'
import { patternText } from '../i18n/patterns';

const KINDS = Object.keys(EDGE_CASE_KIND_LABELS) as EdgeCaseKind[]

export function EdgeCasesPage() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [kind, setKind] = useState<EdgeCaseKind | 'all'>('all')

  const visible = useMemo(
    () => (kind === 'all' ? EDGE_CASES : EDGE_CASES.filter((item) => item.kind === kind)),
    [kind],
  )
  const kindLabel = (value: EdgeCaseKind) => (en ? EDGE_KINDS_EN[value] ?? value : EDGE_CASE_KIND_LABELS[value])

  return (
    <div className="shell">
      <header className="page-head">
        <h1>{en ? 'Edge cases and broken input' : '境界値と壊れた入力'}</h1>
        <p className="page-head__lead">
          {en
            ? 'Testing only the happy path hides failures at empty input, a single item, no answer, duplicates, the upper bound, or a broken assumption. Each lesson gets one such input and what to check. Guess first, then read the explanation.'
            : '通る例だけを試すと、空・1 件・答えなし・重複・上限・前提の崩れで落ちる。ここでは教材ごとに 1 つずつ、その入力と「何を確かめるか」を並べる。まず自分で予想してから読み方を開く。'}
        </p>
        <p className="page-head__meta">
          {en
            ? `${EDGE_CASES.length} items · ${KINDS.length} kinds · inputs paste straight into the lesson input`
            : `${EDGE_CASES.length} 件 · ${KINDS.length} 種類 · 入力は教材の入力欄に貼れる形`}
        </p>
      </header>

      <div className="edge-toolbar" role="group" aria-label={en ? 'Filter by kind' : '種類で絞る'}>
        <button
          type="button"
          className={`edge-chip${kind === 'all' ? ' is-active' : ''}`}
          aria-pressed={kind === 'all'}
          onClick={() => setKind('all')}
        >
          {en ? `All (${EDGE_CASES.length})` : `すべて（${EDGE_CASES.length}）`}
        </button>
        {KINDS.map((item) => {
          const count = EDGE_CASES.filter((entry) => entry.kind === item).length
          return (
            <button
              key={item}
              type="button"
              className={`edge-chip${kind === item ? ' is-active' : ''}`}
              aria-pressed={kind === item}
              onClick={() => setKind(item)}
            >
              {kindLabel(item)} ({count})
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <p className="edge-note">{en ? 'No cases of this kind yet.' : 'この種類の事例はまだありません。'}</p>
      ) : (
        <div className="edge-list">
          {visible.map((item) => {
            const lesson = LESSON_BY_ID[item.lessonId]
            const text = en ? EDGE_CASES_EN[item.id] : undefined
            return (
              <article className="edge-card" key={item.id}>
                <div className="edge-card__head">
                  <div>
                    <p className="edge-card__kicker">
                      {kindLabel(item.kind)} · {patternText((en ? LESSON_EN[item.lessonId]?.pattern : undefined) ?? lesson?.pattern ?? (en ? 'lesson' : '教材'), Boolean(en))}
                    </p>
                    <h2 className="edge-card__title">{text?.title ?? item.title}</h2>
                  </div>
                  {lesson ? (
                    <NewTabLink className="edge-card__badge" to={`/lessons/${lesson.id}`}>
                      {en ? LESSON_EN[lesson.id]?.title ?? lesson.title : lesson.title}
                    </NewTabLink>
                  ) : null}
                </div>
                <div className="edge-card__body">
                  <p className="edge-kv">
                    <span className="edge-kv__k">{en ? 'Input' : '入力'}</span>
                    <code className="edge-code">{item.input}</code>
                  </p>
                  <p className="edge-kv">
                    <span className="edge-kv__k">{en ? 'Why it bites' : 'なぜ効く'}</span>
                    <span className="edge-kv__v">{text?.why ?? item.why}</span>
                  </p>
                  <p className="edge-kv">
                    <span className="edge-kv__k">{en ? 'What to check' : '確かめること'}</span>
                    <span className="edge-kv__v">{text?.expected ?? item.expected}</span>
                  </p>
                  <p className="edge-learn">{text?.learn ?? item.learn}</p>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <section className="section section--prose" aria-labelledby="edge-note">
        <h2 className="section__title" id="edge-note">
          {en ? 'How to use this' : '使い方'}
        </h2>
        <ul className="prose-list">
          {en ? (
            <>
              <li>Read the input first and predict which line breaks.</li>
              <li>Compare with "what to check", then paste it into the lesson input and run.</li>
              <li>Check boundaries through the loop start, the stop condition, and what is returned.</li>
              <li>Inputs that do not fit the lesson format (class operations, negative edges) state their condition in prose.</li>
            </>
          ) : (
            <>
              <li>まず入力だけを見て、コードのどの行が最初に壊れるかを予想する。</li>
              <li>「確かめること」と照らしてから、教材の入力欄に貼って動かす。</li>
              <li>境界値は暗記ではなく、ループの初期値・終了条件・返し方の 3 点で確認する。</li>
              <li>入力が教材の形式と違うもの（クラス操作・負の辺など）は、文章で条件を示している。</li>
            </>
          )}
        </ul>
        <p>
          <Link to="/lessons">{en ? 'Find lessons in the atlas' : '図鑑で教材を探す'}</Link> ·{' '}
          <Link to="/quiz/bugs">{en ? 'Bug-fixing quiz' : 'バグ探しクイズへ'}</Link>
        </p>
      </section>
    </div>
  )
}

export default EdgeCasesPage
