import { useEffect, useMemo, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink'
import { Link, useSearchParams } from 'react-router-dom';
import { getLesson } from '../lessons';
import { CATEGORIES, type CategoryId, type Difficulty } from '../engine/lesson';
import { useProgress } from '../hooks/useProgress';
import { useReview } from '../hooks/useReview';
import { useLocale } from '../i18n/useLocale';
import { localizeSelectItem } from '../i18n/quiz/localize';
import { LESSON_EN } from '../i18n/lessons.en';
import { QUIZ } from '../data/quiz';
import { ArrowRight, ChevronLeft, Rewind } from '../components/icons';
import { RichText } from '../components/RichText';
import {
  appendRandomHistory,
  buildRound,
  isCorrect,
  parseSeed,
  readRandomHistory,
  type RandomHistoryEntry,
  type RandomQuizFilters,
} from '../data/random-quiz';

const KEYS = ['A', 'B', 'C', 'D'];
const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  basic: '基本',
  intermediate: '標準',
  advanced: '発展',
};

function randomSeed() {
  return Math.floor(Math.random() * 1_000_000_000);
}

export function RandomQuizPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const quizItems = useMemo(
    () => (locale === "en" ? QUIZ.map(localizeSelectItem) : QUIZ),
    [locale],
  );
  const [params, setParams] = useSearchParams();
  const seed = parseSeed(params.get('seed'));
  const { record } = useReview();
  const category = (params.get('category') as CategoryId | null) ?? 'all';
  const difficulty = (params.get('difficulty') as Difficulty | null) ?? 'all';
  const onlyUnread = params.get('unread') === '1';
  const { seen, recordQuiz } = useProgress();

  const filters: RandomQuizFilters = {
    category: CATEGORIES.some((item) => item.id === category) ? category : 'all',
    difficulty: difficulty === 'basic' || difficulty === 'intermediate' || difficulty === 'advanced' ? difficulty : 'all',
    onlyUnread,
  };

  const questions = useMemo(
    () => (seed === null ? [] : buildRound(filters, seed, seen, quizItems)),
    // filters は毎回新しいオブジェクトなので、プリミティブに落として依存にする
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed, filters.category, filters.difficulty, filters.onlyUnread, seen, quizItems],
  );

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<RandomHistoryEntry[]>(() => readRandomHistory());
  const [seedDraft, setSeedDraft] = useState(String(seed ?? randomSeed()));
  const [draft, setDraft] = useState<RandomQuizFilters>({
    category: filters.category,
    difficulty: filters.difficulty,
    onlyUnread: filters.onlyUnread,
  });

  const start = (nextSeed: number, nextFilters: RandomQuizFilters = filters) => {
    setIndex(0);
    setPicked(null);
    setAnswers([]);
    setFinished(false);
    const next = new URLSearchParams();
    next.set('seed', String(nextSeed));
    if (nextFilters.category !== 'all') next.set('category', nextFilters.category);
    if (nextFilters.difficulty !== 'all') next.set('difficulty', nextFilters.difficulty);
    if (nextFilters.onlyUnread) next.set('unread', '1');
    setParams(next, { replace: true });
    setSeedDraft(String(nextSeed));
  };

  const question = questions[index];
  const answered = picked !== null;
  const correct = question && answered ? isCorrect(question, picked) : false;

  const choose = (choice: number) => {
    if (answered || !question) return;
    record({
      questionId: `random:${question.id}`,
      lessonId: question.item.lessonId,
      category: "ランダム出題",
      correct: isCorrect(question, choice),
      variant: String(seed),
    });
    setPicked(choice);
    setAnswers((current) => [...current, isCorrect(question, choice)]);
  };

  const advance = () => {
    if (!question) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    const score = answers.filter(Boolean).length;
    recordQuiz('random-selection', score, questions.length);
    setHistory(
      appendRandomHistory({
        seed: seed ?? 0,
        correct: score,
        total: questions.length,
        at: new Date().toISOString(),
        filters,
      }),
    );
    setFinished(true);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (finished || !question) return;
      if (event.key >= '1' && event.key <= '4') {
        const choice = Number(event.key) - 1;
        if (choice < question.options.length) choose(choice);
      } else if (event.key === 'Enter' && answered) {
        advance();
      } else if (event.key === 'ArrowRight' && answered) {
        advance();
      } else if (event.key === 'ArrowLeft' && index > 0) {
        setIndex((prev) => Math.max(0, prev - 1));
        setPicked(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // choose/advance は毎レンダーで作り直されるが、question と answered で十分
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, answered, finished, picked, index, answers]);

  if (seed === null) {
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <p className="eyebrow">{en ? "Practice · Random" : "練習 · ランダム"}</p>
            <h1>{en ? "Pick the pattern from the constraints" : "条件から解き方を選ぶ"}</h1>
            <p className="page-head__lead">
              {en
                ? "Only the statement and constraints are shown; pick the pattern. Lesson names stay hidden until you answer. The same seed reproduces the same order and options."
                : "問題文と制約だけを見せて、使う型を選ぶ。教材名は正解するまで伏せる。同じ seed を渡せば、同じ順序・同じ選択肢で再現できる。"}
            </p>
          </header>

          <form
            className="quiz-card"
            onSubmit={(event) => {
              event.preventDefault();
              start(parseSeed(seedDraft) ?? randomSeed(), draft);
            }}
          >
            <div className="random-filters">
              <label>
                {en ? "Category" : "カテゴリ"}
                <select
                  value={draft.category}
                  onChange={(event) =>
                    setDraft({ ...draft, category: event.target.value as CategoryId | 'all' })
                  }
                >
                  <option value="all">{en ? "All" : "すべて"}</option>
                  {CATEGORIES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {en ? item.latin : item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {en ? "Difficulty" : "難易度"}
                <select
                  value={draft.difficulty}
                  onChange={(event) =>
                    setDraft({ ...draft, difficulty: event.target.value as Difficulty | 'all' })
                  }
                >
                  <option value="all">{en ? "All" : "すべて"}</option>
                  {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((value) => (
                    <option key={value} value={value}>
                      {DIFFICULTY_LABEL[value]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="random-check">
                <input
                  type="checkbox"
                  checked={draft.onlyUnread}
                  onChange={(event) => setDraft({ ...draft, onlyUnread: event.target.checked })}
                />
                {en ? "Unread lessons only" : "未読の教材だけ"}
              </label>
            </div>

            <div className="random-seed">
              <label htmlFor="random-seed-input">{en ? "seed (same number, same set)" : "seed（同じ数字なら同じ出題）"}</label>
              <input
                id="random-seed-input"
                inputMode="numeric"
                value={seedDraft}
                onChange={(event) => setSeedDraft(event.target.value.replace(/[^0-9]/g, ''))}
              />
            </div>

            <div className="quiz-actions">
              <button type="submit" className="btn" disabled={buildRound(draft, 0, seen, quizItems).length === 0}>
                {en ? "Start" : "出題する"} <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  const next = randomSeed();
                  setSeedDraft(String(next));
                }}
              >
                {en ? "Draw a new seed" : "seed を引き直す"}
              </button>
            </div>
            {buildRound(draft, 0, seen, quizItems).length === 0 && (
              <p className="quiz-context">
                {en ? "No questions match these filters. Loosen the category or turn off unread-only." : "この条件に合う問題がありません。カテゴリか「未読のみ」を外してください。"}
              </p>
            )}
          </form>

          {history.length > 0 && (
            <section className="section" aria-labelledby="random-history">
              <h2 className="section__title" id="random-history">
                {en ? "Recent attempts" : "最近の挑戦"}
              </h2>
              <ul className="random-history">
                {history.map((entry) => (
                  <li key={`${entry.seed}-${entry.at}`}>
                    <span className="mono">seed {entry.seed}</span>
                    <span>
                      {entry.correct} / {entry.total} {en ? "correct" : "問"}
                    </span>
                    <span className="cell-note">
                      {new Date(entry.at).toLocaleString(en ? "en-US" : "ja-JP")}
                    </span>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => start(entry.seed, entry.filters)}
                    >
                      {en ? "Retry the same set" : "同じ出題で再挑戦"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <h1>{en ? "No questions match" : "条件に合う問題がありません"}</h1>
            <p className="page-head__lead">{en ? "Loosen the category, difficulty, or unread filter." : "カテゴリ・難易度・未読の条件をゆるめてください。"}</p>
          </header>
          <Link className="btn" to="/quiz/random">
            {en ? "Change the filters" : "条件を選び直す"}
          </Link>
        </div>
      </div>
    );
  }

  if (finished) {
    const score = answers.filter(Boolean).length;
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <p className="eyebrow">練習 · ランダム</p>
            <h1>{en ? "Results" : "結果"}</h1>
            <p className="page-head__meta">
              seed <span className="mono">{seed ?? 0}</span> · {questions.length} {en ? "questions" : "問"}
            </p>
          </header>
          <div className="quiz-result">
            <p className="quiz-result__score">
              {score} <small>/ {questions.length} {en ? "correct" : "問正解"}</small>
            </p>
            <p className="quiz-context">
              {score === questions.length
                ? (en
                    ? "Perfect. Next, retry the same seed and explain the reason for each choice."
                    : "全問正解。次は、同じ seed で選択肢の順を変えずに解き直し、理由まで言えるか確かめるとよい。")
                : (en
                    ? "For each miss, explain the condition under which your pick fails; that is how you choose on unseen problems."
                    : "間違えた問題は、選んだ型が成立しない条件まで説明できると、初見の問題でも選べるようになる。")}
            </p>
            <ul className="quiz-review">
              {questions.map((round, i) => {
                const lesson = getLesson(round.item.lessonId);
                return (
                  <li key={round.id}>
                    <span className="quiz-review__mark" data-ok={answers[i]}>
                      {answers[i] ? '○' : '×'}
                    </span>
                    <span>
                      {lesson ? (
                        <NewTabLink to={`/lessons/${lesson.id}`}>{LESSON_EN[lesson.id]?.title ?? lesson.title}</NewTabLink>
                      ) : (
                        round.item.id
                      )}
                      {en ? " — best: " : " — "}
                      {en ? "" : "最適解は「"}
                      {round.options[round.answer]}
                      {en ? "" : "」"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="quiz-actions">
              <button type="button" className="btn" onClick={() => start(seed ?? 0)}>
                <Rewind size={14} /> {en ? "Same seed again" : "同じ seed でもう一度"}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  const next = randomSeed();
                  start(next);
                }}
              >
                {en ? "New seed" : "新しい seed で出題"}
              </button>
              <Link className="btn btn--ghost" to="/quiz">
                {en ? "All pattern questions" : "解法選択の全問へ"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const lesson = getLesson(question.item.lessonId);

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <p className="eyebrow">練習 · ランダム</p>
          <h1>条件から解き方を選ぶ</h1>
          <div className="quiz-progress">
            <span>
              {String(index + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
            </span>
            <span className="quiz-bar" aria-hidden="true">
              <span style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
            </span>
          </div>
        </header>

        <div className="quiz-card">
          <h2 className="quiz-prompt">{question.item.prompt}</h2>
          <div className="quiz-context">
            {en ? "Clues:" : "手がかり:"}{' '}
            {question.item.clues.map((clue, i) => (
              <span key={clue}>
                {i > 0 ? ' / ' : ''}
                <span className="mono">{clue}</span>
              </span>
            ))}
          </div>

          <ul className="quiz-options">
            {question.options.map((option, i) => {
              let state: 'correct' | 'wrong' | 'muted' | undefined;
              if (answered) {
                if (i === question.answer) state = 'correct';
                else if (question.alsoValid.includes(i)) state = 'correct';
                else if (i === picked) state = 'wrong';
                else state = 'muted';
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

          {answered && (
            <div className="quiz-feedback" data-correct={correct}>
              <span className="quiz-feedback__verdict">
                {correct ? (en ? "Correct" : "正解") : en ? "Not quite" : "不正解"} — {en ? "best answer" : "最適解は"} {KEYS[question.answer]}
              </span>
              {picked !== question.answer && question.alsoValid.includes(picked) && question.item.alsoValidNote && (
                <p>
                  <strong>{en ? "Alternative:" : "別解:"}</strong> <RichText text={question.item.alsoValidNote} />
                </p>
              )}
              <p>
                <RichText text={question.item.explanation} />
              </p>
              {question.item.alternative ? (
                <p>
                  <strong>{en ? "Alternative conditions:" : "別解の条件:"}</strong> <RichText text={question.item.alternative} />
                </p>
              ) : null}
              {lesson ? (
                <p>
                  {en ? "Lesson: " : "図版: "}<NewTabLink to={`/lessons/${lesson.id}`}>{LESSON_EN[lesson.id]?.title ?? lesson.title}</NewTabLink>
                </p>
              ) : null}
            </div>
          )}

          <div className="quiz-actions">
            {answered ? (
              <button type="button" className="btn" onClick={advance}>
                {index < questions.length - 1 ? (en ? "Next question" : "次の問題") : en ? "See results" : "結果を見る"} <ArrowRight size={14} />
              </button>
            ) : (
              <span className="cell-note">{en ? "Press 1–4 to choose" : "1〜4 キーで選べます"}</span>
            )}
          </div>
        </div>

        <nav className="breadcrumbs" style={{ marginTop: '2rem' }}>
          <Link to="/quiz">
            <ChevronLeft size={13} style={{ verticalAlign: '-2px' }} /> {en ? "Back to quizzes" : "クイズへ戻る"}
          </Link>
        </nav>
      </div>
    </div>
  );
}



