import { Link } from 'react-router-dom';
import { CATEGORIES, CATEGORY_MAP, type CategoryId, type Lesson } from '../engine/lesson';
import { LESSONS } from '../lessons';
import { useProgress } from '../hooks/useProgress';
import { ArrowRight } from '../components/icons';

const ADVICE: Record<CategoryId, string> = {
  'array-string':
    'まずは添字の動きに慣れる。ポインタが「どこを指しているか」を口に出しながら進めると、境界のズレが見つけやすい。',
  'search-stack':
    '探索は「何を単調とみなすか」がすべて。区間・ヒープは、比較の順序を変えるだけで同じ形になる。',
  'graph-tree':
    '訪問済み・待ち行列・親の 3 つを紙に書きながら進む。再帰は「戻ってきたとき何を返すか」を先に決める。',
  'dp-backtracking':
    '全探索で選択の木を描いてから、同じ状態を表に畳む。いきなり DP から入らず、まず枝を全部見る。',
  bit: 'ビットは集合の別表記。XOR は「偶数回で消える」、マスクは「部分集合の列挙」と結びつける。',
  math: '余りと素数は、範囲を絞って反復する型。0 除算・オーバーフロー・負数の剰余の境界を先に確認する。',
};

export function RoadmapPage() {
  const { seen, reset } = useProgress();
  const totalDone = LESSONS.filter((lesson) => seen.includes(lesson.id)).length;
  const next: Lesson | undefined = LESSONS.find((lesson) => !seen.includes(lesson.id)) ?? LESSONS[0];

  const clearProgress = () => {
    if (window.confirm('読了の記録とクイズの成績を、このブラウザから消しますか？')) reset();
  };

  return (
    <div className="shell">
      <header className="page-head">
        <h1>どこから開くか</h1>
        <p className="page-head__lead">
          図鑑は辞書なので、どこからでも開ける。ただし初めてなら、走査の型から構造の型へ進む順が無理がない。
          各段階で「使える条件」と「破れる条件」を 1 つずつ言えるようになったら次へ進む。
        </p>
        <p className="page-head__meta">
          読了 <b>{totalDone}</b> / {LESSONS.length} 図版
        </p>
        <p className="roadmap-reset">
          <button type="button" className="btn btn--ghost btn--sm" onClick={clearProgress}>
            学習の記録をリセット
          </button>
        </p>
      </header>

      <div className="roadmap">
        {CATEGORIES.map((category, stageIndex) => {
          const lessons = LESSONS.filter((lesson) => lesson.category === category.id);
          const done = lessons.filter((lesson) => seen.includes(lesson.id)).length;
          const percent = lessons.length === 0 ? 0 : Math.round((done / lessons.length) * 100);

          return (
            <section className="phase" key={category.id} aria-labelledby={`phase-${category.id}`}>
              <div>
                <p className="phase__index">
                  PHASE {String(stageIndex + 1).padStart(2, '0')} · {lessons.length} 枚
                </p>
                <h2 id={`phase-${category.id}`}>{category.label}</h2>
                <p className="phase__desc">
                  {category.description} {ADVICE[category.id]}
                </p>
                <p className="phase__progress">
                  {done} / {lessons.length} 読了
                </p>
                <div className="meter" aria-hidden="true">
                  <span style={{ width: `${percent}%` }} />
                </div>
              </div>

              <div className="phase__list">
                {lessons.length > 0 ? (
                  lessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      className="phase-item"
                      to={`/lessons/${lesson.id}`}
                      data-done={seen.includes(lesson.id)}
                    >
                      <span className="phase-item__check" aria-hidden="true">
                        ✓
                      </span>
                      <span className="phase-item__plate">
                        {String(lesson.plate).padStart(3, '0')}
                      </span>
                      <span className="phase-item__title">{lesson.title}</span>
                      <span className="phase-item__plate">{lesson.pattern}</span>
                    </Link>
                  ))
                ) : (
                  <p className="phase__desc">この段階の図版は準備中。先に前の段階を進めてほしい。</p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {next ? (
        <div className="next">
          <div>
            <span className="next__label">Next plate</span>
            <strong>{next.title}</strong>
            <span className="phase__progress">
              {CATEGORY_MAP.get(next.category)?.label} · {String(next.plate).padStart(3, '0')}
            </span>
          </div>
          <Link className="btn" to={`/lessons/${next.id}`}>
            開く <ArrowRight size={15} />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
