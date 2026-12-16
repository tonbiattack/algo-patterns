import { useMemo, useState } from "react";
import { NewTabLink } from "../components/NewTabLink"

import { RichText } from "../components/RichText";
import { useLocale } from "../i18n/useLocale";
import { localizeSelectItem } from "../i18n/quiz/localize";
import {
  buildDailyQuestions,
  currentStreak,
  dateKey,
  loadDailyStore,
  recentDays,
  saveDailyStore,
  updateDaily,
  type DailyStore,
} from "../data/daily";

export function DailyPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const today = dateKey();
  const questions = useMemo(() => buildDailyQuestions(today).map((item) =>
      en ? { ...item, ...localizeSelectItem(item) } : item,
    ), [today, en]);
  const [store, setStore] = useState<DailyStore>(() => loadDailyStore(window.localStorage));
  const [answers, setAnswers] = useState<Record<number, number | null>>({});

  const answered = questions.filter((question) => answers[question.slot] !== undefined).length;
  const correct = questions.filter((question) => answers[question.slot] === question.answer).length;
  const record = store.days[today];
  const done = record?.completed ?? false;
  const streak = currentStreak(store, today);
  const history = recentDays(store, today, 7);

  function choose(slot: number, option: number) {
    if (answers[slot] !== undefined) return;
    const nextAnswers = { ...answers, [slot]: option };
    setAnswers(nextAnswers);
    const answeredCount = questions.filter((question) => nextAnswers[question.slot] !== undefined).length;
    if (answeredCount === questions.length) {
      const nextCorrect = questions.filter((question) => nextAnswers[question.slot] === question.answer).length;
      const nextStore = updateDaily(store, today, { correct: nextCorrect, total: questions.length });
      setStore(nextStore);
      try {
        saveDailyStore(window.localStorage, nextStore);
      } catch {
        // 保存できなくても、そのセッションの結果は表示する
      }
    }
  }

  return (
    <div className="shell daily">
      <header className="page-head">
        <span className="badge">{en ? "Daily" : "毎日"}</span>
        <h1>{en ? "Daily challenge" : "デイリーチャレンジ"}</h1>
        <p className="page-head__lead">
          {en ? "Three questions for " + today + ". The set is derived from the date and the lesson version, so opening it on the same day gives the same questions." : today + " の " + questions.length + " 問。日付と教材の版から決まるので、同じ日に開けば同じ問題が出ます。"}
          {en ? "Skipping a day does not remove records. There is no penalty for missing one." : "解かなくても記録は減りません。未達成でも罰則はありません。"}
        </p>
        <div className="daily__summary">
          <span className="daily__streak">{en ? streak + "-day streak" : "連続 " + streak + " 日"}</span>
          <span className="daily__progress">
            {record ? (en ? record.correct + " / " + record.total + " correct" : record.correct + " / " + record.total + " 問正解") : (en ? "Not started (0 / " + questions.length + ")" : "未受験（0 / " + questions.length + "）")}
          </span>
        </div>
      </header>

      {done ? (
        <p className="daily__done" role="status">
          {en ? "All " + questions.length + " questions done today. Streak: " + streak + " days." : "今日の " + questions.length + " 問を達成しました。連続 " + streak + " 日。"}
        </p>
      ) : null}

      <section aria-labelledby="daily-questions">
        <h2 id="daily-questions" className="section-label">
          今日の問題
        </h2>
        <ol className="daily__list">
          {questions.map((question) => {
            const answer = answers[question.slot];
            const revealed = answer !== undefined;
            const isCorrect = answer === question.answer;
            return (
              <li key={question.id} className="daily__item">
                <p className="daily__prompt">{question.prompt}</p>
                <ul className="daily__clues">
                  {question.clues.map((clue) => (
                    <li key={clue} className="tag">
                      {clue}
                    </li>
                  ))}
                </ul>
                <ul className="quiz-options">
                  {question.options.map((option, index) => {
                    const state = !revealed
                      ? undefined
                      : index === question.answer
                        ? "correct"
                        : index === answer
                          ? "wrong"
                          : "muted";
                    return (
                      <li key={option}>
                        <button
                          type="button"
                          className="quiz-option"
                          data-state={state}
                          onClick={() => choose(question.slot, index)}
                          aria-pressed={answer === index}
                          disabled={revealed}
                        >
                          <span className="quiz-option__key" aria-hidden="true">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <span>{option}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {revealed ? (
                  <div className="quiz-feedback" data-correct={isCorrect}>
                    <span className="quiz-feedback__verdict">
                      {isCorrect ? (en ? "Correct" : "正解") : en ? "Incorrect — the answer is “" + question.options[question.answer] + "”" : "不正解 — 正解は「" + question.options[question.answer] + "」"}
                    </span>
                    <p>
                      <RichText text={question.explanation} />
                    </p>
                    <div className="quiz-feedback__meta">
                      <NewTabLink to={"/lessons/" + question.lessonId}>{en ? "Read the lesson" : "教材を読む"}</NewTabLink>
                      {!isCorrect && question.alternative ? <span>{question.alternative}</span> : null}
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        {answered === questions.length && !done ? (
          <p className="daily__note" role="status">
            {correct === questions.length
              ? (en ? "Done again today." : "今日も達成です。")
              : (en ? "No penalty. You can try again tomorrow." : "未達成でも罰則はありません。明日また挑戦できます。")}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="daily-history">
        <h2 id="daily-history" className="section-label">
          {en ? "Recent history" : "直近の履歴"}
        </h2>
        <ul className="daily__history">
          {history.map((row) => (
            <li key={row.key} className={row.key === today ? "is-today" : ""}>
              <span>{row.key}</span>
              <span>
                {row.record
                  ? row.record.completed
                    ? "達成"
                    : `${row.record.correct} / ${row.record.total}`
                  : "未受験"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
