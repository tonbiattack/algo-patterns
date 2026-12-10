import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LESSON_BY_ID } from '../lessons';
import {
  QUESTIONS,
  contradictions,
  diagnose,
  type Answers,
  type ConditionKey,
} from '../data/diagnose';

const EXAMPLES: { label: string; answers: Answers }[] = [
  {
    label: '整列済み配列で、和が target になる組を探す',
    answers: { structure: 'array', sorted: 'yes', goal: 'exist', size: 'medium', negative: 'yes' },
  },
  {
    label: 'グリッドの最短手数を求める（障害物あり）',
    answers: { structure: 'grid', weighted: 'no', goal: 'path', size: 'medium' },
  },
  {
    label: '負の数を含む配列で、和が k になる連続区間を数える',
    answers: { structure: 'array', contiguous: 'yes', negative: 'yes', goal: 'count', size: 'large' },
  },
  {
    label: '20 要素の集合から、すべての部分集合を列挙する',
    answers: { structure: 'array', size: 'tiny', goal: 'enumerate' },
  },
];

export function DiagnosePage() {
  const [answers, setAnswers] = useState<Answers>({});

  const update = (key: ConditionKey, value: string) => {
    setAnswers((current) => ({ ...current, [key]: value === '' ? undefined : value }));
  };

  const candidates = useMemo(() => diagnose(answers), [answers]);
  const notes = useMemo(() => contradictions(answers), [answers]);
  const answeredCount = Object.values(answers).filter((value) => value !== undefined).length;

  const usable = candidates.filter((candidate) => !candidate.excluded && candidate.score > 0);
  const nearMisses = candidates.filter((candidate) => candidate.excluded);

  return (
    <div className="shell">
      <header className="page-head">
        <h1>解法を絞り込む</h1>
        <p className="page-head__lead">
          問題の条件を選ぶと、使えそうな手法と、その理由・前提・反例を並べます。判定は目安で、
          唯一の正解を出すものではありません。条件が足りなければ「未確認」と表示します。
        </p>
        <p className="page-head__meta">
          回答 {answeredCount} / {QUESTIONS.length} 項目 · 候補は確度の高い順
        </p>
      </header>

      <section className="section" aria-labelledby="diagnose-form-heading">
        <div className="section__head">
          <h2 className="section__title" id="diagnose-form-heading">
            条件を選ぶ
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setAnswers({})}
            disabled={answeredCount === 0}
          >
            すべて「わからない」に戻す
          </button>
        </div>

        <div className="diagnose-presets">
          <span className="diagnose-presets__label">例で試す:</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setAnswers(example.answers)}
            >
              {example.label}
            </button>
          ))}
        </div>

        <div className="diagnose-grid">
          {QUESTIONS.map((question) => (
            <label key={question.key} className="diagnose-field">
              <span className="diagnose-field__label">{question.label}</span>
              <select
                value={answers[question.key] ?? ''}
                onChange={(event) => update(question.key, event.target.value)}
                aria-describedby={`hint-${question.key}`}
                aria-label={question.label}
              >
                <option value="">わからない</option>
                {question.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="diagnose-field__hint" id={`hint-${question.key}`}>
                {question.hint}
              </span>
            </label>
          ))}
        </div>
      </section>

      {notes.length > 0 && (
        <section className="section" aria-labelledby="diagnose-notes-heading">
          <h2 className="section__title" id="diagnose-notes-heading">
            注意が必要な組み合わせ
          </h2>
          <ul className="diagnose-notes">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="section" aria-labelledby="diagnose-result-heading">
        <div className="section__head">
          <h2 className="section__title" id="diagnose-result-heading">
            候補（{usable.length}）
          </h2>
        </div>
        {usable.length === 0 ? (
          <p className="diagnose-empty">
            まだ候補を絞れません。データの形・求めるもの・入力の大きさの 3 つだけでも選ぶと、候補が出ます。
          </p>
        ) : (
          <ol className="diagnose-results">
            {usable.map((candidate) => {
              const lesson = LESSON_BY_ID[candidate.rule.lessonId];
              return (
                <li className="diagnose-card" key={candidate.rule.id}>
                  <div className="diagnose-card__head">
                    <h3>{candidate.rule.technique}</h3>
                    <span className="diagnose-card__score" aria-label={`確からしさ ${Math.round(candidate.score * 100)}%`}>
                      {Math.round(candidate.score * 100)}%
                    </span>
                  </div>
                  <p className="diagnose-card__reason">{candidate.rule.reason}</p>
                  <dl className="diagnose-card__facts">
                    <div>
                      <dt>使える条件</dt>
                      <dd>{candidate.rule.when}</dd>
                    </div>
                    <div>
                      <dt>計算量の目安</dt>
                      <dd>{candidate.rule.complexity}</dd>
                    </div>
                  </dl>
                  {candidate.matched.length > 0 && (
                    <p className="diagnose-card__matched">
                      一致した条件: {candidate.matched.join(' / ')}
                    </p>
                  )}
                  {candidate.unknown.length > 0 && (
                    <p className="diagnose-card__unknown">
                      未確認: {candidate.unknown.join(' / ')} — これが成り立たないと候補から外れます。
                    </p>
                  )}
                  {candidate.rule.counterexample && (
                    <p className="diagnose-card__counter">反例・注意: {candidate.rule.counterexample}</p>
                  )}
                  {lesson ? (
                    <Link className="diagnose-card__link" to={`/lessons/${lesson.id}`}>
                      教材を開く: {String(lesson.plate).padStart(3, '0')} {lesson.title}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}

        {nearMisses.length > 0 && (
          <details className="diagnose-excluded">
            <summary>条件が合わず外れた手法（{nearMisses.length}）</summary>
            <ul>
              {nearMisses.map((candidate) => (
                <li key={candidate.rule.id}>
                  <b>{candidate.rule.technique}</b>: {candidate.excludedReason}{' '}
                  {candidate.rule.counterexample ? `— ${candidate.rule.counterexample}` : ''}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className="section section--prose" aria-labelledby="diagnose-caveat-heading">
        <h2 className="section__title" id="diagnose-caveat-heading">
          この診断の限界
        </h2>
        <ul className="prose-list">
          <li>
            「入力 10 万以上なら O(n log n)」のような境界は、言語・実行環境・定数項で変わります。ここでは目安として扱い、保証はしません。
          </li>
          <li>
            条件が矛盾しているとき（例: 整列済みなのに連続区間で負の数を含む）は、注意を表示しますが、候補を自動で消しません。
          </li>
          <li>
            同じ問題に複数の妥当な解法があるのが普通です。確度は「条件にどれだけ合うか」であって、優劣ではありません。
          </li>
        </ul>
      </section>
    </div>
  );
}
