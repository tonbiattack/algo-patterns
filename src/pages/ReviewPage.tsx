import { Link } from "react-router-dom";
import { useReview } from "../hooks/useReview";
import { getLesson } from "../lessons";
import { todayLabel } from "../data/review";
import "../styles/tools.css";

const QUIZ_ROUTES: Record<string, string> = {
  解法選択: "/quiz",
  ランダム出題: "/quiz/random",
  計算量: "/quiz/complexity",
  ステップ予測: "/quiz/steps",
  穴埋め: "/quiz/fill",
  バグ修正: "/quiz/bugs",
};

export function ReviewPage() {
  const { due, accuracy, mastery } = useReview();
  const total = accuracy.reduce((sum, row) => sum + row.attempts, 0);

  return (
    <div className="shell review">
      <header className="page-head">
        <p className="page-head__eyebrow">REVIEW</p>
        <h1>復習ダッシュボード</h1>
        <p className="page-head__lead">
          クイズの正誤から、間違えた問題は同じ日に、連続で正解した問題は 1・3・7・14・30
          日後に再出題します。保存はブラウザの中だけです。
        </p>
        <p className="page-head__meta">{todayLabel()} ・ 記録 {total} 問</p>
        <p className="review__history">
          <Link to="/history">学習履歴を保存・復元する</Link>
        </p>
      </header>

      <section className="review__today" aria-labelledby="review-today-heading">
        <h2 id="review-today-heading">今日の復習（{due.length} 件）</h2>
        {due.length === 0 ? (
          <p className="review__empty">
            今日の復習はありません。クイズを解くと、ここに再出題の予定が並びます。
          </p>
        ) : (
          <ul className="review__list">
            {due.map((card) => (
              <li key={card.questionId} className="review__item">
                <div>
                  <p className="review__category">{card.category}</p>
                  <p className="review__lesson">
                    {getLesson(card.lessonId) ? (
                      <Link to={`/lessons/${card.lessonId}`}>{getLesson(card.lessonId)?.title}</Link>
                    ) : (
                      card.lessonId
                    )}
                  </p>
                  <p className="review__meta">
                    連続正解 {card.streak} 回 ・ 正解 {card.correct} / {card.attempts} 回
                    {card.overdueDays > 0 && ` ・ ${card.overdueDays} 日超過`}
                  </p>
                </div>
                <div className="review__badges">
                  {card.streak === 0 && <span className="review__badge review__badge--weak">未習得</span>}
                  {card.variantChanged && (
                    <span className="review__badge review__badge--changed">入力が変わった</span>
                  )}
                  <Link className="btn btn--ghost review__go" to={QUIZ_ROUTES[card.category] ?? "/quiz"}>
                    解き直す
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="review__stats" aria-labelledby="review-stats-heading">
        <h2 id="review-stats-heading">習得状況</h2>
        <div className="review__mastery">
          <p>
            <strong>{mastery.mastered}</strong> / {mastery.total} 問を習得（連続 3 回正解）
          </p>
          <div className="review__bar" role="img" aria-label={`習得率 ${Math.round(mastery.rate * 100)}%`}>
            <span style={{ width: `${Math.round(mastery.rate * 100)}%` }} />
          </div>
        </div>
        {accuracy.length > 0 && (
          <table className="verify-table review__table">
            <caption className="sr-only">カテゴリ別の正答率</caption>
            <thead>
              <tr>
                <th scope="col">カテゴリ</th>
                <th scope="col">回答</th>
                <th scope="col">正解</th>
                <th scope="col">正答率</th>
              </tr>
            </thead>
            <tbody>
              {accuracy.map((row) => (
                <tr key={row.category}>
                  <th scope="row">{row.category}</th>
                  <td>{row.attempts}</td>
                  <td>{row.correct}</td>
                  <td>{Math.round(row.rate * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <nav className="review__links">
        <Link className="btn" to="/quiz">クイズ一覧へ</Link>
        <Link className="btn btn--ghost" to="/roadmap">学習の記録</Link>
      </nav>
    </div>
  );
}

