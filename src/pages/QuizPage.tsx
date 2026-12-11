import { useState } from "react";
import { useLocale } from "../i18n/useLocale";
import { Link } from "react-router-dom";
import { QUIZ } from "../data/quiz";
import { getLesson } from "../lessons";
import { useProgress } from "../hooks/useProgress";
import { useReview } from "../hooks/useReview";
import { ArrowRight, ChevronLeft } from "../components/icons";
import { RichText } from "../components/RichText";

const KEYS = ["A", "B", "C", "D"];

function scoreOf(answers: (number | null)[]) {
  return QUIZ.reduce(
    (total, quiz, i) => total + (answers[i] === quiz.answer ? 1 : 0),
    0,
  );
}

export function QuizPage() {
  const { locale, t } = useLocale();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    QUIZ.map(() => null),
  );
  const [finished, setFinished] = useState(false);
  const { recordQuiz } = useProgress();
  const { record } = useReview();

  const item = QUIZ[index];
  const picked = answers[index];
  const answered = picked !== null;
  const correct = picked === item.answer;

  const choose = (choice: number) => {
    if (answered) return;
    record({
      questionId: `selection:${item.id}`,
      lessonId: item.lessonId,
      category: "解法選択",
      correct: choice === item.answer,
      variant: item.id,
    });
    setAnswers((current) =>
      current.map((value, i) => (i === index ? choice : value)),
    );
  };

  const advance = () => {
    if (index < QUIZ.length - 1) {
      setIndex(index + 1);
      return;
    }
    recordQuiz("pattern-selection", scoreOf(answers), QUIZ.length);
    setFinished(true);
  };

  const skip = () => {
    if (index < QUIZ.length - 1) {
      setIndex(index + 1);
      return;
    }
    recordQuiz("pattern-selection", scoreOf(answers), QUIZ.length);
    setFinished(true);
  };

  const restart = () => {
    setAnswers(QUIZ.map(() => null));
    setIndex(0);
    setFinished(false);
  };

  if (finished) {
    const score = scoreOf(answers);
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <h1>結果</h1>
          </header>
          <div className="quiz-result">
            <p className="quiz-result__score">
              {score} <small>/ {QUIZ.length} 問正解</small>
            </p>
            <p className="quiz-context">
              {score === QUIZ.length
                ? "全問正解。次は、それぞれの型が「どんな制約で破れるか」を図版で確かめると、判断が安定する。"
                : "間違えた問題は、正解の理由だけでなく「なぜ他の型ではだめか」まで説明できると、初見の問題でも選べるようになる。"}
            </p>
            <ul className="quiz-review">
              {QUIZ.map((quiz, i) => {
                const ok = answers[i] === quiz.answer;
                const lesson = getLesson(quiz.lessonId);
                return (
                  <li key={quiz.id}>
                    <span className="quiz-review__mark" data-ok={ok}>
                      {ok ? "○" : "×"}
                    </span>
                    <span>
                      {lesson ? (
                        <Link to={`/lessons/${lesson.id}`}>{lesson.title}</Link>
                      ) : (
                        quiz.prompt.slice(0, 40) + "…"
                      )}
                      {" — "}
                      正解は「{quiz.options[quiz.answer]}」
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="quiz-actions">
              <button type="button" className="btn" onClick={restart}>
                もう一度解く
              </button>
              <Link className="btn btn--ghost" to="/lessons">
                図鑑で確認する <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/random">
                条件から選ぶランダム出題 <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/complexity">
                コードから計算量を読む <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/steps">
                ステップを予測する <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/fill">
                コードの要所を埋める <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/counterexample">
                前提が崩れる入力を探す <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/bugs">
                バグを直す <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <nav className="breadcrumbs" style={{ marginTop: "2rem" }}>
            <Link to="/lessons">
              <ChevronLeft size={13} style={{ verticalAlign: "-2px" }} />{" "}
              図鑑の一覧へ
            </Link>
          </nav>
        </div>
      </div>
    );
  }

  const lesson = getLesson(item.lessonId);

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <h1>{t("quiz.title")}</h1>
                    <p className="page-head__lead">{t("quiz.lead")}</p>
          {locale === "en" ? <p className="i18n-notice">{t("quiz.notice")}</p> : null}
          <div className="quiz-progress">
            <span>
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(QUIZ.length).padStart(2, "0")}
            </span>
            <span className="quiz-bar" aria-hidden="true">
              <span
                style={{
                  width: `${((index + (answered ? 1 : 0)) / QUIZ.length) * 100}%`,
                }}
              />
            </span>
          </div>
        </header>

        <div className="quiz-card">
          <h2 className="quiz-prompt">{item.prompt}</h2>
          <div className="quiz-context">
            手がかり:{" "}
            {item.clues.map((clue, i) => (
              <span key={clue}>
                {i > 0 ? " / " : ""}
                <span className="mono">{clue}</span>
              </span>
            ))}
          </div>

          <ul className="quiz-options">
            {item.options.map((option, i) => {
              let state: "correct" | "wrong" | "muted" | undefined;
              if (answered) {
                if (i === item.answer) state = "correct";
                else if (i === picked) state = "wrong";
                else state = "muted";
              }
              return (
                <li key={option}>
                  <button
                    type="button"
                    className="quiz-option"
                    data-state={state}
                    onClick={() => choose(i)}
                    aria-pressed={answered ? i === picked : undefined}
                    disabled={answered}
                  >
                    <span className="quiz-option__key">{KEYS[i]}</span>
                    <span>{option}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {answered ? (
            <div className="quiz-feedback" data-correct={correct}>
              <span className="quiz-feedback__verdict">
                {correct ? "正解" : "不正解"} — 正解は {KEYS[item.answer]}
              </span>
              <p>
                <RichText text={item.explanation} />
              </p>
              {item.alternative ? (
                <p>
                  <strong>別解の条件:</strong>{" "}
                  <RichText text={item.alternative} />
                </p>
              ) : null}
              {lesson ? (
                <p>
                  図版: <Link to={`/lessons/${lesson.id}`}>{lesson.title}</Link>
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="quiz-actions">
            {answered ? (
              <button type="button" className="btn" onClick={advance}>
                {index < QUIZ.length - 1 ? "次の問題" : "結果を見る"}{" "}
                <ArrowRight size={14} />
              </button>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={skip}>
                この問題を飛ばす
              </button>
            )}
          </div>
        </div>

        <nav className="breadcrumbs" style={{ marginTop: "2rem" }}>
          <Link to="/lessons">
            <ChevronLeft size={13} style={{ verticalAlign: "-2px" }} />{" "}
            図鑑の一覧へ
          </Link>
        </nav>
      </div>
    </div>
  );
}
