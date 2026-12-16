import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink'
import { Link, useSearchParams } from 'react-router-dom';
import { useLocale } from '../i18n/useLocale';
import type { TranslationKey } from '../i18n';
import { useProgress } from '../hooks/useProgress';
import { useReview } from '../hooks/useReview';
import { getLesson } from '../lessons';
import { LESSON_EN } from '../i18n/lessons.en';
import { RichText } from '../components/RichText';
import { ArrowRight, ChevronLeft } from '../components/icons';
import {
  GAME_RULES,
  buildGameDeck,
  buildGameQuestions,
  loadGameStore,
  multiplierFor,
  rankForScore,
  recordGameResult,
  saveGameStore,
  scoreForAnswer,
  timeLimitFor,
  type GameQuestion,
  type GameStore,
} from '../data/game';
import { parseSeed } from '../data/random-quiz';
import '../styles/game.css';

const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

const RANK_KEYS: readonly TranslationKey[] = [
  'game.rank0',
  'game.rank1',
  'game.rank2',
  'game.rank3',
  'game.rank4',
];

/** タイマーの刻み。表示も判定もこの間隔で進む。 */
const TICK_MS = 100;

interface Feedback {
  correct: boolean;
  timeUp: boolean;
  points: number;
  combo: number;
  multiplier: number;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function QuizGamePage() {
  const { locale, t } = useLocale();
  const en = locale === 'en';
  const [searchParams] = useSearchParams();
  const seedParam = searchParams.get('seed');
  const seed = parseSeed(seedParam);
  const questions = useMemo(() => buildGameQuestions(en), [en]);
  const { recordQuiz } = useProgress();
  const { record } = useReview();

  const [store, setStore] = useState<GameStore>(() => {
    try {
      return loadGameStore(window.localStorage);
    } catch {
      return { version: 1, highScore: 0, bestCombo: 0, plays: 0 };
    }
  });

  const [phase, setPhase] = useState<'idle' | 'playing' | 'result'>('idle');
  const [deck, setDeck] = useState<GameQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState<number>(GAME_RULES.lives);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const submittedRef = useRef(false);
  const submitRef = useRef<(choice: number | null) => void>(() => {});

  const question = phase === 'playing' ? deck[index] : undefined;
  const limitMs = timeLimitFor(correctCount);
  const finishedByLives = lives <= 0;
  const progressRatio = limitMs > 0 ? Math.max(0, Math.min(1, timeLeftMs / limitMs)) : 0;

  const start = useCallback(() => {
    const nextDeck = buildGameDeck(questions, seed ?? undefined);
    submittedRef.current = false;
    setDeck(nextDeck);
    setIndex(0);
    setLives(GAME_RULES.lives);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setAnswered(null);
    setFeedback(null);
    setTimeLeftMs(timeLimitFor(0));
    setIsNewRecord(false);
    setPhase('playing');
  }, [questions, seed]);

  const finish = useCallback(() => {
    setPhase('result');
    const nextStore = recordGameResult(store, { score, bestCombo });
    setIsNewRecord(score > store.highScore && score > 0);
    try {
      saveGameStore(window.localStorage, nextStore);
    } catch {
      /* 保存できない環境でも、そのセッションの結果は表示する */
    }
    setStore(nextStore);
    if (answeredCount > 0) recordQuiz('quiz-game', correctCount, answeredCount);
  }, [store, score, bestCombo, correctCount, answeredCount, recordQuiz]);

  const submitAnswer = useCallback(
    (choice: number | null) => {
      if (phase !== 'playing' || !question || submittedRef.current) return;
      if (answered !== null) return;
      submittedRef.current = true;
      const correct = choice !== null && question.answers.includes(choice);
      const comboAfter = correct ? combo + 1 : 0;
      const timeUp = choice === null;
      const remaining = Math.max(0, timeLeftMs);
      const points = correct ? scoreForAnswer(true, remaining, limitMs, comboAfter) : 0;
      const nextLives = correct ? lives : lives - 1;

      setAnswered(choice === null ? -1 : choice);
      setFeedback({
        correct,
        timeUp,
        points,
        combo: comboAfter,
        multiplier: correct ? multiplierFor(comboAfter) : 1,
      });
      setAnsweredCount((count) => count + 1);
      record({
        questionId: question.id,
        lessonId: question.lessonId ?? '',
        category: question.id.startsWith('complexity:') ? '計算量' : '解法選択',
        correct,
        variant: question.id.split(':')[1] ?? question.id,
      });
      if (correct) {
        setScore((value) => value + points);
        setCombo(comboAfter);
        setBestCombo((value) => Math.max(value, comboAfter));
        setCorrectCount((count) => count + 1);
      } else {
        setCombo(0);
        setLives(nextLives);
      }
    },
    [phase, question, answered, combo, timeLeftMs, limitMs, lives, record],
  );

  const advance = useCallback(() => {
    if (!question || answered === null) return;
    if (lives <= 0) {
      finish();
      return;
    }
    if (index + 1 >= deck.length) {
      setDeck(buildGameDeck(questions));
      setIndex(0);
    } else {
      setIndex(index + 1);
    }
    submittedRef.current = false;
    setAnswered(null);
    setFeedback(null);
    setTimeLeftMs(timeLimitFor(correctCount));
  }, [question, answered, lives, finish, correctCount, index, deck.length, questions]);

  /** 制限時間のカウントダウン。回答したら止まる。時間切れは不正解と同じ扱い。 */
  useEffect(() => {
    if (phase !== 'playing' || answered !== null || !question) return;
    const limit = timeLimitFor(correctCount);
    let remaining = limit;
    const timer = window.setInterval(() => {
      remaining = Math.max(0, remaining - TICK_MS);
      setTimeLeftMs(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        submitRef.current(null);
      }
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [phase, answered, question, correctCount]);

  useEffect(() => {
    submitRef.current = submitAnswer;
  }, [submitAnswer]);

  /** キーボード操作。1〜4・A〜D で回答、Enter で次へ、Esc でやめる。 */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (phase === 'idle') {
        if (event.key === 'Enter') {
          event.preventDefault();
          start();
        }
        return;
      }
      if (phase === 'result') return;
      if (answered === null && question) {
        let choice = -1;
        if (event.key >= '1' && event.key <= '9') choice = Number(event.key) - 1;
        const letter = event.key.toUpperCase();
        const letterIndex = KEYS.indexOf(letter);
        if (letterIndex >= 0) choice = letterIndex;
        if (choice >= 0 && choice < question.options.length) {
          event.preventDefault();
          submitAnswer(choice);
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          finish();
        }
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        advance();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, answered, question, start, submitAnswer, advance, finish]);

  const lesson = question?.lessonId ? getLesson(question.lessonId) : undefined;
  const lessonTitle = lesson
    ? en
      ? (LESSON_EN[lesson.id]?.title ?? lesson.title)
      : lesson.title
    : undefined;

  const highScore = store.highScore;
  const rank = rankForScore(score);

  if (phase === 'idle') {
    return (
      <div className="shell">
        <div className="quiz game">
          <header className="page-head">
            <p className="eyebrow">{t('game.eyebrow')}</p>
            <h1>{t('game.title')}</h1>
            <p className="page-head__lead">{t('game.lead')}</p>
            {en ? <p className="i18n-notice">{t('game.notice')}</p> : null}
          </header>
          <section className="game-rules" aria-label={t('game.title')}>
            <ul>
              <li>{t('game.ruleLives')}</li>
              <li>{t('game.ruleTime')}</li>
              <li>{t('game.ruleCombo')}</li>
            </ul>
          </section>
          <div className="game-record">
            {store.plays > 0 ? (
              <>
                <span className="game-stat">
                  {t('game.highScore')}
                  <b>{highScore}</b>
                </span>
                <span className="game-stat">
                  {t('game.bestCombo')}
                  <b>×{store.bestCombo}</b>
                </span>
                <span className="game-stat">
                  {t('game.answered')}
                  <b>{store.plays}</b>
                </span>
              </>
            ) : null}
          </div>
          <div className="quiz-actions">
            <button type="button" className="btn" onClick={start}>
              {t('game.start')} <ArrowRight size={14} />
            </button>
          </div>
          <p className="game-keyhint">{t('game.keyHint')}</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' || !question) {
    return (
      <div className="shell">
        <div className="quiz game">
          <header className="page-head">
            <p className="eyebrow">{t('game.eyebrow')}</p>
            <h1>{t('game.resultTitle')}</h1>
          </header>
          <div className="quiz-result game-result">
            <p className="quiz-result__score">
              {score} <small>{t('game.pointUnit')}</small>
            </p>
            {isNewRecord ? (
              <p className="game-record-badge">{t('game.newRecord')}</p>
            ) : null}
            <dl className="game-summary">
              <div>
                <dt>{t('game.rank')}</dt>
                <dd>{t(RANK_KEYS[rank] ?? 'game.rank0')}</dd>
              </div>
              <div>
                <dt>{t('game.correctCount')}</dt>
                <dd>
                  {correctCount} / {answeredCount}
                </dd>
              </div>
              <div>
                <dt>{t('game.bestCombo')}</dt>
                <dd>×{bestCombo}</dd>
              </div>
              <div>
                <dt>{t('game.highScoreValue')}</dt>
                <dd>{store.highScore}</dd>
              </div>
            </dl>
            <div className="quiz-actions">
              <button type="button" className="btn" onClick={start}>
                {t('game.retry')}
              </button>
              <Link className="btn btn--ghost" to="/quiz">
                {t('game.backQuiz')} <ArrowRight size={14} />
              </Link>
              <Link className="btn btn--ghost" to="/lessons">
                {t('game.seeAtlas')} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <nav className="breadcrumbs" style={{ marginTop: '2rem' }}>
            <Link to="/lessons">
              <ChevronLeft size={13} style={{ verticalAlign: '-2px' }} />{' '}
              {t('quiz.backAtlas')}
            </Link>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <div className="quiz game">
        <header className="game-hud" aria-live="off">
          <div className="game-hud__item">
            <span className="game-hud__label">{t('game.score')}</span>
            <b className="game-hud__value" key={score}>
              {score}
            </b>
          </div>
          <div className="game-hud__item">
            <span className="game-hud__label">{t('game.combo')}</span>
            <b className="game-hud__value" data-hot={combo >= 2 ? 'true' : undefined}>
              ×{combo}
            </b>
          </div>
          <div className="game-hud__item">
            <span className="game-hud__label">{t('game.lives')}</span>
            <b className="game-hud__value game-hud__lives" aria-label={`${t('game.lives')}: ${lives}`}>
              {'●'.repeat(Math.max(0, lives))}
              {'○'.repeat(Math.max(0, GAME_RULES.lives - Math.max(0, lives)))}
            </b>
          </div>
          <div className="game-hud__item game-hud__time">
            <span className="game-hud__label">
              {t('game.timeLeft')} {(timeLeftMs / 1000).toFixed(1)}s
            </span>
            <span className="quiz-bar game-timebar" aria-hidden="true">
              <span
                data-low={progressRatio <= 0.3 ? 'true' : undefined}
                style={{ width: `${progressRatio * 100}%` }}
              />
            </span>
          </div>
        </header>

        <div className="quiz-card">
          <p className="game-meta">
            {question.meta} · {String(index + 1).padStart(2, '0')}
          </p>
          <h2 className="quiz-prompt">{question.prompt}</h2>
          {question.clues ? (
            <div className="quiz-context">
              {t('game.clues')}{' '}
              {question.clues.map((clue, i) => (
                <span key={clue}>
                  {i > 0 ? ' / ' : ''}
                  <span className="mono">{clue}</span>
                </span>
              ))}
            </div>
          ) : null}
          {question.code ? (
            <pre className="qcode" role="region" aria-label={t('game.question')} tabIndex={0}>
              <code>
                {question.code.split('\n').map((line, i) => (
                  <span key={`${line}-${i}`} className="qcode__line">
                    <span className="qcode__no">{String(i + 1).padStart(2, ' ')}</span>
                    <span>{line}</span>
                  </span>
                ))}
              </code>
            </pre>
          ) : null}

          <ul className="quiz-options">
            {question.options.map((option, i) => {
              let state: 'correct' | 'wrong' | 'muted' | undefined;
              if (answered !== null) {
                if (question.answers.includes(i)) state = 'correct';
                else if (i === answered) state = 'wrong';
                else state = 'muted';
              }
              return (
                <li key={option}>
                  <button
                    type="button"
                    className="quiz-option"
                    data-state={state}
                    onClick={() => submitAnswer(i)}
                    aria-pressed={answered !== null ? i === answered : undefined}
                    disabled={answered !== null}
                  >
                    <span className="quiz-option__key">{KEYS[i]}</span>
                    <span>{option}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {feedback ? (
            <div className="quiz-feedback" data-correct={feedback.correct} aria-live="polite">
              <span className="quiz-feedback__verdict">
                {feedback.correct
                  ? `${t('game.correct')} +${feedback.points} ${t('game.pointUnit')}`
                  : feedback.timeUp
                    ? t('game.timeUp')
                    : t('game.wrong')}
                {!feedback.correct
                  ? ` — ${t('game.correctAnswer')} ${question.answers
                      .map((answer) => KEYS[answer])
                      .join(' / ')}`
                  : ` — ×${feedback.multiplier.toFixed(2)}`}
              </span>
              <p>
                <RichText text={question.explanation} />
              </p>
              {question.alternative ? (
                <p>
                  <strong>{t('quiz.alternative')}</strong>{' '}
                  <RichText text={question.alternative} />
                </p>
              ) : null}
              {lesson ? (
                <p>
                  {t('quiz.figure')}{' '}
                  <NewTabLink to={`/lessons/${lesson.id}`}>{lessonTitle}</NewTabLink>
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="quiz-actions">
            {answered !== null ? (
              <button type="button" className="btn" onClick={advance}>
                {finishedByLives ? t('game.seeResult') : t('game.next')}{' '}
                <ArrowRight size={14} />
              </button>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={finish}>
                {t('game.quit')}
              </button>
            )}
          </div>
        </div>

        <p className="game-keyhint">{t('game.keyHint')}</p>

        <nav className="breadcrumbs" style={{ marginTop: '2rem' }}>
          <Link to="/lessons">
            <ChevronLeft size={13} style={{ verticalAlign: '-2px' }} />{' '}
            {t('quiz.backAtlas')}
          </Link>
        </nav>
      </div>
    </div>
  );
}
