import { useMemo, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink'
import { LESSON_BY_ID } from '../lessons';
import {
  QUESTIONS,
  contradictions,
  diagnose,
  type Answers,
  type ConditionKey,
} from '../data/diagnose';
import { useLocale } from '../i18n/useLocale';
import { LESSON_EN } from '../i18n/lessons.en';
import { EXAMPLE_EN, OPTION_EN, QUESTION_EN, RULE_EN } from '../i18n/diagnose-en';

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
  const { locale } = useLocale();
  const en = locale === 'en';

  const update = (key: ConditionKey, value: string) => {
    setAnswers((current) => ({ ...current, [key]: value === '' ? undefined : value }));
  };

  const candidates = useMemo(() => diagnose(answers, en), [answers, en]);
  const notes = useMemo(() => contradictions(answers, en), [answers, en]);
  const answeredCount = Object.values(answers).filter((value) => value !== undefined).length;

  const usable = candidates.filter((candidate) => !candidate.excluded && candidate.score > 0);
  const nearMisses = candidates.filter((candidate) => candidate.excluded);

  return (
    <div className="shell">
      <header className="page-head">
        <h1>{en ? 'Narrow down the solution' : '解法を絞り込む'}</h1>
        <p className="page-head__lead">
          {en
            ? 'Pick the conditions of the problem and the page lists techniques that may apply, with the reason, the premise and a counterexample. The verdict is a guide, not the single correct answer. When a condition is missing it says “unconfirmed”.'
            : '問題の条件を選ぶと、使えそうな手法と、その理由・前提・反例を並べます。判定は目安で、唯一の正解を出すものではありません。条件が足りなければ「未確認」と表示します。'}
        </p>
        <p className="page-head__meta">
          {en
            ? `Answered ${answeredCount} / ${QUESTIONS.length} · candidates ordered by confidence`
            : `回答 ${answeredCount} / ${QUESTIONS.length} 項目 · 候補は確度の高い順`}
        </p>
      </header>

      <section className="section" aria-labelledby="diagnose-form-heading">
        <div className="section__head">
          <h2 className="section__title" id="diagnose-form-heading">
            {en ? 'Choose the conditions' : '条件を選ぶ'}
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setAnswers({})}
            disabled={answeredCount === 0}
          >
            {en ? 'Clear all answers' : 'すべて「わからない」に戻す'}
          </button>
        </div>

        <div className="diagnose-presets">
          <span className="diagnose-presets__label">{en ? 'Try an example:' : '例で試す:'}</span>
          {EXAMPLES.map((example, index) => (
            <button
              key={example.label}
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setAnswers(example.answers)}
            >
              {en ? EXAMPLE_EN[index] : example.label}
            </button>
          ))}
        </div>

        <div className="diagnose-grid">
          {QUESTIONS.map((question) => {
            const label = en ? QUESTION_EN[question.key].label : question.label;
            const hint = en ? QUESTION_EN[question.key].hint : question.hint;
            return (
              <label key={question.key} className="diagnose-field">
                <span className="diagnose-field__label">{label}</span>
                <select
                  value={answers[question.key] ?? ''}
                  onChange={(event) => update(question.key, event.target.value)}
                  aria-describedby={`hint-${question.key}`}
                  aria-label={label}
                >
                  <option value="">{en ? 'Not sure' : 'わからない'}</option>
                  {question.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {en ? (OPTION_EN[question.key]?.[option.value] ?? option.label) : option.label}
                    </option>
                  ))}
                </select>
                <span className="diagnose-field__hint" id={`hint-${question.key}`}>
                  {hint}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {notes.length > 0 && (
        <section className="section" aria-labelledby="diagnose-notes-heading">
          <h2 className="section__title" id="diagnose-notes-heading">
            {en ? 'Combinations that need care' : '注意が必要な組み合わせ'}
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
            {en ? `Candidates (${usable.length})` : `候補（${usable.length}）`}
          </h2>
        </div>
        {usable.length === 0 ? (
          <p className="diagnose-empty">
            {en
              ? 'No candidates yet. Choosing at least the shape, the goal and the size is enough to get some.'
              : 'まだ候補を絞れません。データの形・求めるもの・入力の大きさの 3 つだけでも選ぶと、候補が出ます。'}
          </p>
        ) : (
          <ol className="diagnose-results">
            {usable.map((candidate) => {
              const lesson = LESSON_BY_ID[candidate.rule.lessonId];
              const ruleEn = en ? RULE_EN[candidate.rule.id] : undefined;
              const technique = ruleEn?.technique ?? candidate.rule.technique;
              return (
                <li className="diagnose-card" key={candidate.rule.id}>
                  <div className="diagnose-card__head">
                    <h3>{technique}</h3>
                    <span
                      className="diagnose-card__score"
                      aria-label={en ? `Confidence ${Math.round(candidate.score * 100)}%` : `確からしさ ${Math.round(candidate.score * 100)}%`}
                    >
                      {Math.round(candidate.score * 100)}%
                    </span>
                  </div>
                  <p className="diagnose-card__reason">{ruleEn?.reason ?? candidate.rule.reason}</p>
                  <dl className="diagnose-card__facts">
                    <div>
                      <dt>{en ? 'When it applies' : '使える条件'}</dt>
                      <dd>{ruleEn?.when ?? candidate.rule.when}</dd>
                    </div>
                    <div>
                      <dt>{en ? 'Typical complexity' : '計算量の目安'}</dt>
                      <dd>{candidate.rule.complexity}</dd>
                    </div>
                  </dl>
                  {candidate.matched.length > 0 && (
                    <p className="diagnose-card__matched">
                      {en ? 'Matched conditions: ' : '一致した条件: '}
                      {candidate.matched.join(' / ')}
                    </p>
                  )}
                  {candidate.unknown.length > 0 && (
                    <p className="diagnose-card__unknown">
                      {en ? 'Unconfirmed: ' : '未確認: '}
                      {candidate.unknown.join(' / ')}
                      {en ? ' — if it does not hold, the candidate is dropped.' : ' — これが成り立たないと候補から外れます。'}
                    </p>
                  )}
                  {(ruleEn?.counterexample ?? candidate.rule.counterexample) && (
                    <p className="diagnose-card__counter">
                      {en ? 'Counterexample / caveat: ' : '反例・注意: '}
                      {ruleEn?.counterexample ?? candidate.rule.counterexample}
                    </p>
                  )}
                  {lesson ? (
                    <NewTabLink className="diagnose-card__link" to={`/lessons/${lesson.id}`}>
                      {en ? `Open the lesson: ${String(lesson.plate).padStart(3, '0')} ` : `教材を開く: ${String(lesson.plate).padStart(3, '0')} `}
                      {en ? (LESSON_EN[lesson.id]?.title ?? lesson.title) : lesson.title}
                    </NewTabLink>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}

        {nearMisses.length > 0 && (
          <details className="diagnose-excluded">
            <summary>
              {en ? `Techniques excluded by a condition (${nearMisses.length})` : `条件が合わず外れた手法（${nearMisses.length}）`}
            </summary>
            <ul>
              {nearMisses.map((candidate) => {
                const ruleEn = en ? RULE_EN[candidate.rule.id] : undefined;
                return (
                  <li key={candidate.rule.id}>
                    <b>{ruleEn?.technique ?? candidate.rule.technique}</b>: {candidate.excludedReason}{' '}
                    {candidate.rule.counterexample ? `— ${ruleEn?.counterexample ?? candidate.rule.counterexample}` : ''}
                  </li>
                );
              })}
            </ul>
          </details>
        )}
      </section>

      <section className="section section--prose" aria-labelledby="diagnose-caveat-heading">
        <h2 className="section__title" id="diagnose-caveat-heading">
          {en ? 'Limits of this check' : 'この診断の限界'}
        </h2>
        <ul className="prose-list">
          {en ? (
            <>
              <li>
                Thresholds such as “above 100,000 elements means O(n log n)” vary with language, runtime and
                constant factors. They are hints here, not guarantees.
              </li>
              <li>
                When conditions contradict (for example sorted, contiguous and negative at once) the page warns but
                does not remove candidates automatically.
              </li>
              <li>
                A problem usually has several valid solutions. The confidence score is how well the conditions fit,
                not which solution is better.
              </li>
            </>
          ) : (
            <>
              <li>
                「入力 10 万以上なら O(n log n)」のような境界は、言語・実行環境・定数項で変わります。ここでは目安として扱い、保証はしません。
              </li>
              <li>
                条件が矛盾しているとき（例: 整列済みなのに連続区間で負の数を含む）は、注意を表示しますが、候補を自動で消しません。
              </li>
              <li>
                同じ問題に複数の妥当な解法があるのが普通です。確度は「条件にどれだけ合うか」であって、優劣ではありません。
              </li>
            </>
          )}
        </ul>
      </section>
    </div>
  );
}
