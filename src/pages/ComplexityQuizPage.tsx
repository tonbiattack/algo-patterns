import { useArrowKeys } from "../hooks/useArrowKeys";
import { NewTabLink } from '../components/NewTabLink'
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, Rewind } from '../components/icons';
import { getLesson } from '../lessons';
import { useProgress } from '../hooks/useProgress';
import { useReview } from '../hooks/useReview';
import { useLocale } from '../i18n/useLocale';
import { LESSON_EN } from '../i18n/lessons.en';
import { localizeComplexityQuestion } from '../i18n/quiz/localize';
import {
  COMPLEXITY_QUIZ,
  formatOps,
  type ComplexityCase,
  type ComplexityKind,
  type ComplexityQuestion,
} from '../data/complexity-quiz';

const KEYS = ['A', 'B', 'C', 'D'];

const KIND_KEY: Record<ComplexityKind, 'complexity.kind.time' | 'complexity.kind.space'> = {
  time: 'complexity.kind.time',
  space: 'complexity.kind.space',
};

const CASE_KEY: Record<
  ComplexityCase,
  | 'complexity.case.worst'
  | 'complexity.case.average'
  | 'complexity.case.amortized'
  | 'complexity.case.best'
> = {
  worst: 'complexity.case.worst',
  average: 'complexity.case.average',
  amortized: 'complexity.case.amortized',
  best: 'complexity.case.best',
};

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ComplexityQuizPage() {
  const { locale, t } = useLocale();
  const questions =
    locale === 'en'
      ? COMPLEXITY_QUIZ.map(localizeComplexityQuestion)
      : COMPLEXITY_QUIZ;
  const { recordQuiz } = useProgress();
  const [order, setOrder] = useState<ComplexityQuestion[]>(() => questions);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { record } = useReview();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const question = order[index];
  const answered = picked !== null;
  const correct = answered && picked === question?.answer;

  const total = order.length;

  const choose = (choice: number) => {
    if (answered) return;
    if (question) {
      record({
        questionId: `complexity:${question.id}`,
        lessonId: question.lessonId ?? '',
        category: '計算量',
        correct: choice === question.answer,
        variant: question.id,
      });
    }
    setPicked(choice);
    setAnswers((current) => [...current, choice === question.answer]);
  };

  const advance = () => {
    if (index < total - 1) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    recordQuiz('complexity-prediction', answers.filter(Boolean).length, total);
    setFinished(true);
  };

  useArrowKeys({ next: answered ? advance : undefined });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (finished || !question) return;
      if (event.key >= '1' && event.key <= '4') {
        const choice = Number(event.key) - 1;
        if (choice < question.choices.length) choose(choice);
      } else if (event.key === 'Enter' && answered) {
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, answered, finished, picked, index, answers]);

  const restart = (shuffleOrder: boolean) => {
    setOrder(shuffleOrder ? shuffle(questions) : questions);
    setIndex(0);
    setPicked(null);
    setAnswers([]);
    setFinished(false);
  };

  const titleOf = (id: string, fallback: string) => {
    const lesson = getLesson(id);
    if (!lesson) return fallback;
    return locale === 'en' ? (LESSON_EN[id]?.title ?? lesson.title) : lesson.title;
  };

  if (finished) {
    const score = answers.filter(Boolean).length;
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <p className="eyebrow">{t('complexity.eyebrow')}</p>
            <h1>{t('complexity.result')}</h1>
            <p className="page-head__meta">
              {total} {t('complexity.questionCount')}
            </p>
          </header>
          <div className="quiz-result">
            <p className="quiz-result__score">
              {score}{' '}
              <small>
                / {total} {t('quiz.scoreSuffix')}
              </small>
            </p>
            <p className="quiz-context">
              {score === total ? t('complexity.perfect') : t('complexity.imperfect')}
            </p>
            <ul className="quiz-review">
              {order.map((item, i) => (
                <li key={item.id}>
                  <span className="quiz-review__mark" data-ok={answers[i]}>
                    {answers[i] ? '○' : '×'}
                  </span>
                  <span>
                    {t(KIND_KEY[item.kind])} {t('quiz.answerIs')}{' '}
                    {t('quiz.answerPrefix')}
                    {item.choices[item.answer]}
                    {t('quiz.answerSuffix')}
                  </span>
                </li>
              ))}
            </ul>
            <div className="quiz-actions">
              <button type="button" className="btn" onClick={() => restart(false)}>
                <Rewind size={14} /> {t('complexity.retrySame')}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => restart(true)}>
                {t('complexity.retryShuffle')}
              </button>
              <Link className="btn btn--ghost" to="/complexity">
                {t('complexity.seeCurve')} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="shell">
        <div className="quiz">
          <h1>{t('complexity.none')}</h1>
          <Link className="btn" to="/complexity">
            {t('complexity.goComplexity')}
          </Link>
        </div>
      </div>
    );
  }

  const lesson = question.lessonId ? getLesson(question.lessonId) : undefined;
  const ops = formatOps(question, question.opsExample.n);

  return (
    <div className="shell">
      <div className="quiz">
        <header className="page-head">
          <p className="eyebrow">{t('complexity.eyebrow')}</p>
          <h1>{t('complexity.title')}</h1>
          {locale === 'en' ? <p className="i18n-notice">{t('quiz.notice')}</p> : null}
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
            <span className="chip">{t(KIND_KEY[question.kind])}</span>
            <span className="cell-note">{t(CASE_KEY[question.caseType])}</span>
          </div>

          <pre className="qcode" aria-label={t('complexity.title')} role="region" tabIndex={0}>
            <code>
              {question.code.split('\n').map((line, i) => (
                <span key={`${line}-${i}`} className="qcode__line">
                  <span className="qcode__no">{String(i + 1).padStart(2, ' ')}</span>
                  <span>{line}</span>
                </span>
              ))}
            </code>
          </pre>

          <h2 className="quiz-prompt">
            {t(KIND_KEY[question.kind])}
            {t('complexity.questionSuffix')}
          </h2>
          <p className="quiz-context">
            {t('complexity.premise')} {question.premise}
          </p>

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
                {correct ? t('quiz.correct') : t('quiz.wrong')}{' '}
                {t('complexity.answerIs')} {KEYS[question.answer]}
              </span>
              <p>{question.explanation}</p>
              <p className="complexity-ops">
                {t('complexity.opsPrefix')}{' '}
                {question.opsExample.n.toLocaleString(locale === 'en' ? 'en-US' : 'ja-JP')}{' '}
                {t('complexity.opsConnector')} {ops} {t('complexity.opsUnit')}
                <span className="cell-note">（{question.opsExample.note}）</span>
              </p>
              {lesson ? (
                <p>
                  {t('complexity.figure')}{' '}
                  <NewTabLink to={`/lessons/${lesson.id}`}>
                    {titleOf(lesson.id, lesson.title)}
                  </NewTabLink>
                </p>
              ) : null}
              <p>
                <NewTabLink to="/complexity">{t('complexity.curvesLink')}</NewTabLink>
                {question.compareId ? (
                  <>
                    {' / '}
                    <NewTabLink to={`/compare/${question.compareId}`}>
                      {t('complexity.compareLink')}
                    </NewTabLink>
                  </>
                ) : null}
              </p>
            </div>
          )}

          <div className="quiz-actions">
            {answered ? (
              <button type="button" className="btn" onClick={advance}>
                {index < total - 1 ? t('quiz.next') : t('quiz.seeResult')}{' '}
                <ArrowRight size={14} />
              </button>
            ) : (
              <span className="cell-note">{t('complexity.keyHint')}</span>
            )}
          </div>
        </div>

        <nav className="breadcrumbs" style={{ marginTop: '2rem' }}>
          <Link to="/quiz">
            <ChevronLeft size={13} style={{ verticalAlign: '-2px' }} />{' '}
            {t('complexity.backQuiz')}
          </Link>
        </nav>
      </div>
    </div>
  );
}
