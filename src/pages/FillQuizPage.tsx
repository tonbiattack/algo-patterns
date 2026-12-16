import { useArrowKeys } from "../hooks/useArrowKeys";
import { NewTabLink } from '../components/NewTabLink'
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { buildFillQuestions, LANGUAGE_LABEL, type FillQuestion } from '../data/fill-quiz';
import { useReview } from '../hooks/useReview';
import { useLocale } from '../i18n/useLocale';
import { LESSON_EN } from '../i18n/lessons.en';
import { patternText } from '../i18n/patterns';

const KEYS = ['A', 'B', 'C', 'D'];

function readSeed(search: string): number {
  const value = Number(new URLSearchParams(search).get('seed'));
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 5;
}

export function FillQuizPage() {
  const location = useLocation();
  return <FillQuizSession key={readSeed(location.search)} seed={readSeed(location.search)} />;
}

function FillQuizSession({ seed }: { seed: number }) {
  const navigate = useNavigate();
  const { locale } = useLocale();
  const en = locale === 'en';
  const [questions] = useState<FillQuestion[]>(() => buildFillQuestions(seed, locale));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { record } = useReview();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const total = questions.length;
  const question = questions[index];
  const answered = picked !== null;
  const correct = answered && question ? question.correct.includes(picked) : false;

  useEffect(() => {
    if (!answered) return;
    const timer = window.setTimeout(() => document.querySelector<HTMLButtonElement>('.quiz-feedback .btn')?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [answered]);

  function choose(value: number) {
    if (answered) return;
    record({
      questionId: `fill:${question.id}`,
      lessonId: question.lessonId,
      category: "穴埋め",
      correct: question.correct.includes(value),
      variant: String(seed),
    });
    setPicked(value);
    setAnswers((prev) => [...prev, question.correct.includes(value)]);
  }

  useArrowKeys({ next: answered ? next : undefined });
  function next() {
    if (index + 1 >= total) {
      setFinished(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setPicked(null);
  }

  if (finished || !question) {
    const score = answers.filter(Boolean).length;
    return (
      <div className="shell">
        <div className="quiz">
          <div className="quiz-result">
            <p className="eyebrow">{en ? 'Results' : '結果'}</p>
            <h1>
              {score} / {total} {en ? 'correct' : '問正解'}
            </h1>
            <p>{en ? 'Equivalent forms (such as swapping the sides of a comparison) also count as correct.' : '等価な書き方（比較の左右を入れ替えた形など）も正解として扱っています。'}</p>
            <div className="quiz-result__actions">
              <button type="button" className="btn" onClick={() => navigate(`/quiz/fill?seed=${seed}`)}>
                {en ? 'Same seed again' : '同じ seed でもう一度'}
              </button>
              <button type="button" className="btn" onClick={() => navigate(`/quiz/fill?seed=${seed + 1}`)}>
                {en ? 'Another set' : '別の問題'}（seed {seed + 1}）
              </button>
            </div>
            <nav className="quiz-result__links">
              <Link to="/quiz">{en ? 'Pattern quiz' : '解法選択クイズへ'}</Link>
              <Link to="/quiz/steps">{en ? 'Step prediction' : 'ステップ予測へ'}</Link>
              <Link to="/quiz/complexity">{en ? 'Complexity quiz' : '計算量クイズへ'}</Link>
              <Link to="/lessons">{en ? 'Atlas' : '図鑑へ'}</Link>
            </nav>
          </div>
        </div>
      </div>
    );
  }

  const lines = question.code.split('\n');

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <p className="eyebrow">{en ? 'Practice · Fill in' : '練習 · 穴埋め'}</p>
          <h1>{en ? 'Fill in the key line' : 'コードの要所を埋める'}</h1>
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
            <span className="chip">{LANGUAGE_LABEL[question.language]}</span>
            <span className="cell-note">{en ? LESSON_EN[question.lessonId]?.title ?? question.lessonTitle : question.lessonTitle}</span>
            <span className="cell-note">{patternText(LESSON_EN[question.lessonId]?.pattern ?? question.pattern, Boolean(en))}</span>
          </div>

          <pre className="qcode" aria-label={en ? 'Code with a blank' : '空欄のあるコード'} role="region" tabIndex={0}>
            <code>
              {lines.map((line, i) => (
                <span key={`${i}-${line}`} className="qcode__line" data-blank={i + 1 === question.blankLine ? 'true' : undefined}>
                  <span className="qcode__no">{String(i + 1).padStart(2, ' ')}</span>
                  <span>{i + 1 === question.blankLine ? '▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁' : line}</span>
                </span>
              ))}
            </code>
          </pre>

          <h2 className="quiz-prompt">{question.prompt}</h2>

          <ul className="quiz-options">
            {question.choices.map((choice, i) => {
              const isCorrect = question.correct.includes(i);
              let state: 'correct' | 'wrong' | 'muted' | undefined;
              if (answered) {
                if (isCorrect) state = 'correct';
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
                {correct ? (en ? 'Correct' : '正解') : en ? 'Not quite' : '不正解'} — {en ? 'the answer is' : '正解は'} {question.correct.map((i) => KEYS[i]).join(' / ')}
              </span>
              <p>{question.explanation}</p>
              <p>
                <NewTabLink to={`/lessons/${question.lessonId}?step=${question.stepIndex + 1}`}>{en ? 'Open this line in the lesson' : 'この行が出るステップから教材で見る'}</NewTabLink>
              </p>
              <div className="quiz-result__actions">
                <button type="button" className="btn" onClick={next}>
                  {index + 1 >= total ? (en ? 'See results' : '結果を見る') : en ? 'Next question' : '次の問題'} →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
