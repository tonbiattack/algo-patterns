import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  NC_CATEGORIES,
  NC_DIFFICULTY_LABEL,
  NC_PROBLEMS,
  type NCDifficulty,
} from '../data/neetcode';
import { useNeetcodeProgress } from '../hooks/useNeetcode';
import { ArrowRight, ChevronRight } from '../components/icons';
import { useLocale } from '../i18n/useLocale';
import { NC_DIFFICULTY_EN } from '../i18n/categories';

type DifficultyFilter = NCDifficulty | 'all';

const FILTERS: { id: DifficultyFilter; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'Easy', label: 'easy' },
  { id: 'Medium', label: 'medium' },
  { id: 'Hard', label: 'hard' },
];

export function NeetcodePage() {
  const { locale } = useLocale();
  const en = locale === 'en';
  const { done, toggle, reset } = useNeetcodeProgress();
  const [filter, setFilter] = useState<DifficultyFilter>('all');

  const doneSet = useMemo(() => new Set(done), [done]);
  const available = NC_PROBLEMS.filter((problem) => problem.lessonId).length;
  const next = NC_PROBLEMS.find((problem) => problem.lessonId && !doneSet.has(problem.id));

  const resetProgress = () => {
    if (window.confirm(en ? 'Reset the NeetCode done marks stored in this browser?' : 'NeetCode の「解いた」の記録を、このブラウザから消しますか？')) reset();
  };

  return (
    <div className="shell">
      <header className="page-head">
        <h1>{en ? 'Work through NeetCode 150 in order' : 'NeetCode 150 の順に解く'}</h1>
        <p className="page-head__lead">
          {en ? 'The same order as the NeetCode roadmap. Open a row to watch the pattern move,' : 'NeetCode のロードマップと同じ並びで、各問題の考え方を図で確かめる。行を開くと、その型の動きを'}
          {en ? 'one step at a time, from arrays to bit operations.' : '1 ステップずつ実行できる。順番に進めば、配列からビット演算まで一通りなぞれる。'}
        </p>
        <div className="nc-summary">
          <div className="nc-summary__meter" aria-hidden="true">
            <span style={{ width: `${(done.length / NC_PROBLEMS.length) * 100}%` }} />
          </div>
          <p className="page-head__meta">
            {en ? 'Done ' : '解いた '}<b>{done.length}</b> / {NC_PROBLEMS.length}{en ? ' problems · runnable plates ' : ' 問 · 実行できる図版'}{' '}
            <b>{available}</b> / {NC_PROBLEMS.length}{en ? ' problems' : ' 問'}
          </p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={resetProgress}>
            {en ? 'Reset history' : '記録をリセット'}
          </button>
        </div>
      </header>

      {next ? (
        <div className="next nc-next">
          <div>
            <span className="next__label">Next problem</span>
            <strong>
              #{String(NC_PROBLEMS.indexOf(next) + 1).padStart(3, '0')} {next.title}
            </strong>
            <span className="phase__progress">
              {next.ja} · {NC_DIFFICULTY_LABEL[next.difficulty]}
            </span>
          </div>
          <Link className="btn" to={`/lessons/${next.lessonId}`}>
            {en ? 'Start ' : '実行する '}<ArrowRight size={15} />
          </Link>
        </div>
      ) : null}

      <div className="nc-filter" role="group" aria-label={en ? "Filter by difficulty" : "難易度で絞る"}>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.id === 'all' ? (en ? 'All' : 'すべて') : (en ? NC_DIFFICULTY_EN[item.id] : NC_DIFFICULTY_LABEL[item.id])}
          </button>
        ))}
      </div>

      <div className="nc-list">
        {NC_CATEGORIES.map((category, categoryIndex) => {
          const problems = NC_PROBLEMS.filter(
            (problem) => problem.category === category.id && (filter === 'all' || problem.difficulty === filter),
          );
          if (problems.length === 0) return null;
          const categoryTotal = NC_PROBLEMS.filter((problem) => problem.category === category.id).length;
          const categoryDone = done.filter((id) => {
            const problem = NC_PROBLEMS.find((item) => item.id === id);
            return problem?.category === category.id;
          }).length;

          return (
            <section className="nc-section" key={category.id} aria-labelledby={`nc-${category.id}`}>
              <header className="nc-section__head">
                <p className="phase__index">
                  STEP {String(categoryIndex + 1).padStart(2, '0')} · {categoryTotal}{en ? ' problems' : ' 問'}
                </p>
                <h2 id={`nc-${category.id}`}>{category.label}</h2>
                {!en && <p className="phase__desc">{category.ja}</p>}
                <p className="phase__progress">
                  {categoryDone} / {categoryTotal}{en ? ' done' : ' 解いた'}
                </p>
                <div className="meter" aria-hidden="true">
                  <span style={{ width: `${(categoryDone / categoryTotal) * 100}%` }} />
                </div>
              </header>

              <ol className="nc-rows">
                {problems.map((problem) => {
                  const order = NC_PROBLEMS.indexOf(problem) + 1;
                  const isDone = doneSet.has(problem.id);
                  return (
                    <li key={problem.id} className="nc-row" data-done={isDone}>
                      <button
                        type="button"
                        className="nc-row__check"
                        aria-label={en ? `${problem.title}: mark as ${isDone ? 'not done' : 'done'}` : `${problem.title} を解いた印を${isDone ? '外す' : '付ける'}`}
                        aria-pressed={isDone}
                        onClick={() => toggle(problem.id)}
                      >
                        ✓
                      </button>
                      <span className="nc-row__order">{String(order).padStart(3, '0')}</span>
                      <span className="nc-row__titles">
                        <span className="nc-row__en">{problem.title}</span>
                        {!en && <span className="nc-row__ja">{problem.ja}</span>}
                      </span>
                      <span className="nc-row__diff" data-diff={problem.difficulty}>
                        {NC_DIFFICULTY_LABEL[problem.difficulty]}
                      </span>
                      {problem.lessonId ? (
                        <Link className="nc-row__link" to={`/lessons/${problem.lessonId}`}>
                          {en ? 'Open ' : '実行 '}<ChevronRight size={14} />
                        </Link>
                      ) : (
                        <span className="nc-row__soon">{en ? 'Soon' : '準備中'}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

