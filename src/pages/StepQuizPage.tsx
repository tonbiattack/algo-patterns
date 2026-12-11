import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CodePane } from '../components/CodePane';
import { getLesson } from '../lessons';
import { buildStepQuestions, STEP_KIND_LABEL, type StepQuestion } from '../data/step-quiz';
import { useReview } from '../hooks/useReview';

const KEYS = ['A', 'B', 'C', 'D'];

function readSeed(search: string): number {
  const value = Number(new URLSearchParams(search).get('seed'));
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 7;
}

export function StepQuizPage() {
  const location = useLocation();
  return <StepQuizSession key={readSeed(location.search)} seed={readSeed(location.search)} />;
}

function StepQuizSession({ seed }: { seed: number }) {
  const navigate = useNavigate();
  const [questions] = useState<StepQuestion[]>(() => buildStepQuestions(seed));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { record } = useReview();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const total = questions.length;
  const question = questions[index];
  const answered = picked !== null;
  const correct = answered && question ? picked === question.answer : false;

  useEffect(() => {
    if (!answered) return;
    const timer = window.setTimeout(() => document.querySelector<HTMLButtonElement>('.quiz-feedback .btn')?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [answered]);

  function choose(value: number) {
    if (answered) return;
    record({
      questionId: `steps:${question.id}`,
      lessonId: question.lessonId,
      category: "ステップ予測",
      correct: value === question.answer,
      variant: String(seed),
    });
    setPicked(value);
    setAnswers((prev) => [...prev, value === question.answer]);
  }

  function next() {
    if (index + 1 >= total) {
      setFinished(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setPicked(null);
  }

  function restart(nextSeed: number) {
    navigate(`/quiz/steps?seed=${nextSeed}`);
  }

  if (finished || !question) {
    const score = answers.filter(Boolean).length;
    return (
      <div className="shell">
        <div className="quiz">
          <div className="quiz-result">
            <p className="eyebrow">結果</p>
            <h1>
              {score} / {total} 問正解
            </h1>
            <p>{score === total ? '全問正解です。トレースの流れを完全に追えています。' : '誤答は、答え合わせで示したステップを教材でもう一度たどると定着します。'}</p>
            <div className="quiz-result__actions">
              <button type="button" className="btn" onClick={() => restart(seed)}>
                同じ seed でもう一度
              </button>
              <button type="button" className="btn" onClick={() => restart(seed + 1)}>
                別の問題（seed {seed + 1}）
              </button>
            </div>
            <nav className="quiz-result__links">
              <Link to="/lessons">図鑑へ</Link>
              <Link to="/quiz">解法選択クイズへ</Link>
              <Link to="/quiz/complexity">計算量クイズへ</Link>
              <Link to="/quiz/random">ランダム出題へ</Link>
            </nav>
          </div>
        </div>
      </div>
    );
  }

  const lesson = getLesson(question.lessonId);
  const step = lesson?.run(lesson.presets[0]?.input ?? lesson.defaultInput).steps[question.stepIndex];
  const revealLine = lesson
    ? lesson.run(lesson.presets[0]?.input ?? lesson.defaultInput).steps[question.revealStep]?.line
    : undefined;

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <p className="eyebrow">練習 · ステップ予測</p>
          <h1>次の一手を読む</h1>
          <div className="quiz-progress">
            <span>
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span className="quiz-bar" aria-hidden="true">
              <span style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }} />
            </span>
          </div>
        </header>

        <div className="quiz-card">
          <div className="complexity-badges">
            <span className="chip">{STEP_KIND_LABEL[question.kind]}</span>
            {lesson ? <span className="cell-note">{lesson.title}</span> : null}
          </div>

          {lesson ? <CodePane code={lesson.code} activeLine={step?.line} syncLessonId={lesson.id} /> : null}
          {step ? <p className="quiz-context">いまは {step.line} 行目: {step.note}</p> : null}

          <h2 className="quiz-prompt">{question.prompt}</h2>

          <ul className="quiz-options">
            {question.choices.map((choice, i) => {
              let state: 'correct' | 'wrong' | 'muted' | undefined;
              if (answered) {
                if (i === question.answer) state = 'correct';
                else if (i === picked) state = 'wrong';
                else state = 'muted';
              }
              return (
                <li key={choice}>
                  <button
                    type="button"
                    className="quiz-option"
                    data-state={state}
                    onClick={() => choose(i)}
                    aria-pressed={answered ? i === picked : undefined}
                    disabled={answered}
                  >
                    <span className="quiz-option__key">{KEYS[i]}</span>
                    <span className="mono">{choice}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {answered && (
            <div className="quiz-feedback" data-correct={correct}>
              <span className="quiz-feedback__verdict">
                {correct ? '正解' : '不正解'} — 答えは {KEYS[question.answer]}
              </span>
              <p>{question.explanation}</p>
              {lesson && revealLine ? (
                <p className="quiz-reveal">
                  次のステップは {revealLine} 行目です。
                  <Link to={`/lessons/${lesson.id}?step=${question.revealStep + 1}`}>このステップから教材で見る</Link>
                </p>
              ) : null}
              <div className="quiz-result__actions">
                <button type="button" className="btn" onClick={next}>
                  {index + 1 >= total ? '結果を見る' : '次の問題'} →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}




