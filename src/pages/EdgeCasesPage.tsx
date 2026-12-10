import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  EDGE_CASES,
  EDGE_CASE_KIND_LABELS,
  type EdgeCaseKind,
} from '../data/edge-cases'
import { LESSON_BY_ID } from '../lessons'

const KINDS = Object.keys(EDGE_CASE_KIND_LABELS) as EdgeCaseKind[]

export function EdgeCasesPage() {
  const [kind, setKind] = useState<EdgeCaseKind | 'all'>('all')

  const visible = useMemo(
    () => (kind === 'all' ? EDGE_CASES : EDGE_CASES.filter((item) => item.kind === kind)),
    [kind],
  )

  return (
    <div className="shell">
      <header className="page-head">
        <h1>境界値と壊れた入力</h1>
        <p className="page-head__lead">
          通る例だけを試すと、空・1 件・答えなし・重複・上限・前提の崩れで落ちる。ここでは教材ごとに
          1 つずつ、その入力と「何を確かめるか」を並べる。まず自分で予想してから読み方を開く。
        </p>
        <p className="page-head__meta">
          {EDGE_CASES.length} 件 · {KINDS.length} 種類 · 入力は教材の入力欄に貼れる形
        </p>
      </header>

      <div className="edge-toolbar" role="group" aria-label="種類で絞る">
        <button
          type="button"
          className={`edge-chip${kind === 'all' ? ' is-active' : ''}`}
          aria-pressed={kind === 'all'}
          onClick={() => setKind('all')}
        >
          すべて（{EDGE_CASES.length}）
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
              {EDGE_CASE_KIND_LABELS[item]}（{count}）
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <p className="edge-note">この種類の事例はまだありません。</p>
      ) : (
        <div className="edge-list">
          {visible.map((item) => {
            const lesson = LESSON_BY_ID[item.lessonId]
            return (
              <article className="edge-card" key={item.id}>
                <div className="edge-card__head">
                  <div>
                    <p className="edge-card__kicker">
                      {EDGE_CASE_KIND_LABELS[item.kind]} · {lesson?.pattern ?? '教材'}
                    </p>
                    <h2 className="edge-card__title">{item.title}</h2>
                  </div>
                  {lesson ? (
                    <Link className="edge-card__badge" to={`/lessons/${lesson.id}`}>
                      {lesson.title}
                    </Link>
                  ) : null}
                </div>
                <div className="edge-card__body">
                  <p className="edge-kv">
                    <span className="edge-kv__k">入力</span>
                    <code className="edge-code">{item.input}</code>
                  </p>
                  <p className="edge-kv">
                    <span className="edge-kv__k">なぜ効く</span>
                    <span className="edge-kv__v">{item.why}</span>
                  </p>
                  <p className="edge-kv">
                    <span className="edge-kv__k">確かめること</span>
                    <span className="edge-kv__v">{item.expected}</span>
                  </p>
                  <p className="edge-learn">{item.learn}</p>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <section className="section section--prose" aria-labelledby="edge-note">
        <h2 className="section__title" id="edge-note">
          使い方
        </h2>
        <ul className="prose-list">
          <li>まず入力だけを見て、コードのどの行が最初に壊れるかを予想する。</li>
          <li>「確かめること」と照らしてから、教材の入力欄に貼って動かす。</li>
          <li>境界値は暗記ではなく、ループの初期値・終了条件・返し方の 3 点で確認する。</li>
          <li>入力が教材の形式と違うもの（クラス操作・負の辺など）は、文章で条件を示している。</li>
        </ul>
        <p>
          <Link to="/lessons">図鑑で教材を探す</Link> · <Link to="/quiz/bugs">バグ探しクイズへ</Link>
        </p>
      </section>
    </div>
  )
}

export default EdgeCasesPage
