import { useState } from "react";
import { NewTabLink } from "../components/NewTabLink"
import { useLocale } from "../i18n/useLocale";
import { Link } from "react-router-dom";
import { QUIZ, type QuizItem } from "../data/quiz";

import { localizeSelectItem } from "../i18n/quiz/localize";
import { LESSON_EN } from "../i18n/lessons.en";
import { getLesson } from "../lessons";
import { useProgress } from "../hooks/useProgress";
import { useReview } from "../hooks/useReview";
import { ArrowRight, ChevronLeft } from "../components/icons";
import { RichText } from "../components/RichText";

const KEYS = ["A", "B", "C", "D"];

function scoreOf(items: QuizItem[], answers: (number | null)[]) {
  return items.reduce(
    (total, quiz, i) => total + (answers[i] === quiz.answer ? 1 : 0),
    0,
  );
}

export function QuizPage() {
  const { locale, t } = useLocale();
  const items = locale === "en" ? QUIZ.map(localizeSelectItem) : QUIZ;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    items.map(() => null),
  );
  const [finished, setFinished] = useState(false);
  const { recordQuiz } = useProgress();
  const { record } = useReview();

  const item = items[index];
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
    if (index < items.length - 1) {
      setIndex(index + 1);
      return;
    }
    recordQuiz("pattern-selection", scoreOf(items, answers), items.length);
    setFinished(true);
  };

  const skip = () => {
    if (index < items.length - 1) {
      setIndex(index + 1);
      return;
    }
    recordQuiz("pattern-selection", scoreOf(items, answers), items.length);
    setFinished(true);
  };

  const restart = () => {
    setAnswers(items.map(() => null));
    setIndex(0);
    setFinished(false);
  };

  const titleOf = (id: string, fallback: string) => {
    const lesson = getLesson(id);
    if (!lesson) return fallback;
    return locale === "en" ? (LESSON_EN[id]?.title ?? lesson.title) : lesson.title;
  };

  if (finished) {
    const score = scoreOf(items, answers);
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <h1>{t("quiz.result")}</h1>
          </header>
          <div className="quiz-result">
            <p className="quiz-result__score">
              {score} <small>/ {items.length} {t("quiz.scoreSuffix")}</small>
            </p>
            <p className="quiz-context">
              {score === items.length ? t("quiz.perfect") : t("quiz.imperfect")}
            </p>
            <ul className="quiz-review">
              {items.map((quiz, i) => {
                const ok = answers[i] === quiz.answer;
                const lesson = getLesson(quiz.lessonId);
                return (
                  <li key={quiz.id}>
                    <span className="quiz-review__mark" data-ok={ok}>
                      {ok ? "○" : "×"}
                    </span>
                    <span>
                      {lesson ? (
                        <NewTabLink to={`/lessons/${lesson.id}`}>
                          {titleOf(lesson.id, lesson.title)}
                        </NewTabLink>
                      ) : (
                        quiz.prompt.slice(0, 40) + "…"
                      )}
                      {" — "}
                      {t("quiz.answerPrefix")}
                      {quiz.options[quiz.answer]}
                      {t("quiz.answerSuffix")}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="quiz-actions">
              <button type="button" className="btn" onClick={restart}>
                {t("quiz.retry")}
              </button>
              <Link className="btn btn--ghost" to="/lessons">
                {t("quiz.seeAtlas")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/random">
                {t("quiz.linkRandom")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/generated">
                {t("quiz.linkGenerated")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/complexity">
                {t("quiz.linkComplexity")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/steps">
                {t("quiz.linkSteps")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/fill">
                {t("quiz.linkFill")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/counterexample">
                {t("quiz.linkCounter")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/bugs">
                {t("quiz.linkBugs")} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/quiz/game">
                {t("game.playLink")} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <nav className="breadcrumbs" style={{ marginTop: "2rem" }}>
            <Link to="/lessons">
              <ChevronLeft size={13} style={{ verticalAlign: "-2px" }} />{" "}
              {t("quiz.backAtlas")}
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
              {String(items.length).padStart(2, "0")}
            </span>
            <span className="quiz-bar" aria-hidden="true">
              <span
                style={{
                  width: `${((index + (answered ? 1 : 0)) / items.length) * 100}%`,
                }}
              />
            </span>
          </div>
        </header>

        <div className="quiz-card">
          <h2 className="quiz-prompt">{item.prompt}</h2>
          <div className="quiz-context">
            {t("quiz.clues")}{" "}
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
                {correct ? t("quiz.correct") : t("quiz.wrong")}
                {t("quiz.answerIs")} {KEYS[item.answer]}
              </span>
              <p>
                <RichText text={item.explanation} />
              </p>
              {item.alternative ? (
                <p>
                  <strong>{t("quiz.alternative")}</strong>{" "}
                  <RichText text={item.alternative} />
                </p>
              ) : null}
              {lesson ? (
                <p>
                  {t("quiz.figure")}{" "}
                  <NewTabLink to={`/lessons/${lesson.id}`}>
                    {titleOf(lesson.id, lesson.title)}
                  </NewTabLink>
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="quiz-actions">
            {answered ? (
              <button type="button" className="btn" onClick={advance}>
                {index < items.length - 1
                  ? t("quiz.next")
                  : t("quiz.seeResult")}{" "}
                <ArrowRight size={14} />
              </button>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={skip}>
                {t("quiz.skip")}
              </button>
            )}
          </div>
        </div>

        <nav className="breadcrumbs" style={{ marginTop: "2rem" }}>
          <Link to="/lessons">
            <ChevronLeft size={13} style={{ verticalAlign: "-2px" }} />{" "}
            {t("quiz.backAtlas")}
          </Link>
        </nav>
      </div>
    </div>
  );
}


