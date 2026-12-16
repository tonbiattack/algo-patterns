import { useArrowKeys } from "../hooks/useArrowKeys";
import { NewTabLink } from '../components/NewTabLink'
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CodePane } from '../components/CodePane';
import { getLesson } from '../lessons';
import { buildStepQuestions, STEP_KIND_LABEL, type StepQuestion, type StepQuestionKind } from '../data/step-quiz';
import { useReview } from '../hooks/useReview';
import { useLocale } from '../i18n/useLocale';
import { LESSON_EN } from '../i18n/lessons.en';

const KEYS = ['A', 'B', 'C', 'D'];

const KIND_LABEL_EN: Record<StepQuestionKind, string> = {
  'next-line': 'Next line',
  'var-change': 'Variable change',
  'final-output': 'Final output',
  'step-count': 'Step count',
};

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
  const { locale, t } = useLocale();
  const [questions] = useState<StepQuestion[]>(() => buildStepQuestions(seed, locale));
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
      category: 'ステップ予測',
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

  useArrowKeys({ next: answered ? next : undefined });
  function restart(nextSeed: number) {
    navigate(`/quiz/steps?seed=${nextSeed}`);
  }

  function lessonTitle(id: string, fallback: string) {
    return (locale === 'en' ? LESSON_EN[id]?.title : undefined) ?? fallback;
  }

  function note(id: string, raw: string) {
    return (locale === 'en' ? LESSON_EN[id]?.steps?.[raw] : undefined) ?? raw;
  }

  if (finished || !question) {
    const score = answers.filter(Boolean).length;
    return (
      <div className="shell">
        <div className="quiz">
          <div className="quiz-result">
            <p className="eyebrow">{t('quiz.result')}</p>
            <h1>
              {score} / {total} {t('quiz.scoreSuffix')}
            </h1>
            <p>{score === total ? t('steps.perfect') : t('steps.imperfect')}</p>
            <div className="quiz-result__actions">
              <button type="button" className="btn" onClick={() => restart(seed)}>
                {t('steps.sameSeed')}
              </button>
              <button type="button" className="btn" onClick={() => restart(seed + 1)}>
                {t('steps.anotherSeed')}（seed {seed + 1}）
              </button>
            </div>
            <nav className="quiz-result__links">
              <Link to="/lessons">{t('quiz.seeAtlas')}</Link>
              <Link to="/quiz">{t('quiz.title')}</Link>
              <Link to="/quiz/complexity">{t('quiz.linkComplexity')}</Link>
              <Link to="/quiz/random">{t('quiz.linkRandom')}</Link>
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
  const kindLabel = locale === 'en' ? KIND_LABEL_EN[question.kind] : STEP_KIND_LABEL[question.kind];

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <p className="eyebrow">{t('steps.eyebrow')}</p>
          <h1>{t('steps.title')}</h1>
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
            <span className="chip">{kindLabel}</span>
            {lesson ? <span className="cell-note">{lessonTitle(lesson.id, lesson.title)}</span> : null}
          </div>

          {lesson ? <CodePane code={lesson.code} activeLine={step?.line} syncLessonId={lesson.id} /> : null}
          {step ? (
            <p className="quiz-context">
              {t('steps.context')} {step.line} {t('steps.lineSuffix')} {note(lesson?.id ?? '', step.note)}
            </p>
          ) : null}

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
                {correct ? t('quiz.correct') : t('quiz.wrong')} {t('quiz.answerIs')} {KEYS[question.answer]}
              </span>
              <p>{question.explanation}</p>
              {lesson && revealLine ? (
                <p className="quiz-reveal">
                  {t('steps.revealPrefix')} {revealLine} {t('steps.revealSuffix')}
                  <NewTabLink to={`/lessons/${lesson.id}?step=${question.revealStep + 1}`}>{t('steps.openLesson')}</NewTabLink>
                </p>
              ) : null}
              <div className="quiz-result__actions">
                <button type="button" className="btn" onClick={next}>
                  {index + 1 >= total ? t('quiz.seeResult') : t('quiz.next')} →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
