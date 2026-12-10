import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, Rewind } from '../components/icons';
import { getLesson } from '../lessons';
import { useProgress } from '../hooks/useProgress';
import { useReview } from '../hooks/useReview';
import {
  COMPLEXITY_KIND_LABEL,
  COMPLEXITY_LABEL,
  COMPLEXITY_QUIZ,
  formatOps,
  type ComplexityQuestion,
} from '../data/complexity-quiz';

const KEYS = ['A', 'B', 'C', 'D'];

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ComplexityQuizPage() {
  const { recordQuiz } = useProgress();
  const [order, setOrder] = useState<ComplexityQuestion[]>(() => COMPLEXITY_QUIZ);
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
        lessonId: question.lessonId ?? "",
        category: "計算量",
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
    setOrder(shuffleOrder ? shuffle(COMPLEXITY_QUIZ) : COMPLEXITY_QUIZ);
    setIndex(0);
    setPicked(null);
    setAnswers([]);
    setFinished(false);
  };

  if (finished) {
    const score = answers.filter(Boolean).length;
    return (
      <div className="shell">
        <div className="quiz">
          <header className="page-head">
            <p className="eyebrow">練習 · 計算量</p>
            <h1>結果</h1>
            <p className="page-head__meta">{total} 問</p>
          </header>
          <div className="quiz-result">
            <p className="quiz-result__score">
              {score} <small>/ {total} 問正解</small>
            </p>
            <p className="quiz-context">
              {score === total
                ? '全問正解。次は、同じコードで「入力が 10 倍になったら操作回数は何倍か」を口に出して確かめると、O 記法が体に入る。'
                : '間違えた問題は、ループの回数とデータ構造の操作コストを数えてみる。最悪・平均・償却のどれを問われているかも確認する。'}
            </p>
            <ul className="quiz-review">
              {order.map((item, i) => (
                <li key={item.id}>
                  <span className="quiz-review__mark" data-ok={answers[i]}>
                    {answers[i] ? '○' : '×'}
                  </span>
                  <span>
                    {COMPLEXITY_KIND_LABEL[item.kind]} — 正解は「{item.choices[item.answer]}」
                  </span>
                </li>
              ))}
            </ul>
            <div className="quiz-actions">
              <button type="button" className="btn" onClick={() => restart(false)}>
                <Rewind size={14} /> もう一度（同じ順）
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => restart(true)}>
                シャッフルしてもう一度
              </button>
              <Link className="btn btn--ghost" to="/complexity">
                計算量の曲線を見る <ArrowRight size={14} />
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
          <h1>問題がありません</h1>
          <Link className="btn" to="/complexity">
            計算量ページへ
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
          <p className="eyebrow">練習 · 計算量</p>
          <h1>コードから計算量を読む</h1>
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
            <span className="chip">{COMPLEXITY_KIND_LABEL[question.kind]}</span>
            <span className="cell-note">{COMPLEXITY_LABEL[question.caseType]}</span>
          </div>

          <pre className="qcode" aria-label="対象のコード" role="region" tabIndex={0}>
            <code>
              {question.code.split('\n').map((line, i) => (
                <span key={`${line}-${i}`} className="qcode__line">
                  <span className="qcode__no">{String(i + 1).padStart(2, ' ')}</span>
                  <span>{line}</span>
                </span>
              ))}
            </code>
          </pre>

          <h2 className="quiz-prompt">{COMPLEXITY_KIND_LABEL[question.kind]}は？</h2>
          <p className="quiz-context">前提: {question.premise}</p>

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
                {correct ? '正解' : '不正解'} — 最適解は {KEYS[question.answer]}
              </span>
              <p>{question.explanation}</p>
              <p className="complexity-ops">
                操作回数の例: n = {question.opsExample.n.toLocaleString('ja-JP')} のとき {ops} 回
                <span className="cell-note">（{question.opsExample.note}）</span>
              </p>
              {lesson ? (
                <p>
                  図版: <Link to={`/lessons/${lesson.id}`}>{lesson.title}</Link>
                </p>
              ) : null}
              <p>
                <Link to="/complexity">計算量の曲線で増え方を比べる</Link>
                {question.compareId ? (
                  <>
                    {' / '}
                    <Link to={`/compare/${question.compareId}`}>比較ページを開く</Link>
                  </>
                ) : null}
              </p>
            </div>
          )}

          <div className="quiz-actions">
            {answered ? (
              <button type="button" className="btn" onClick={advance}>
                {index < total - 1 ? '次の問題' : '結果を見る'} <ArrowRight size={14} />
              </button>
            ) : (
              <span className="cell-note">1〜4 キーで選べます</span>
            )}
          </div>
        </div>

        <nav className="breadcrumbs" style={{ marginTop: '2rem' }}>
          <Link to="/quiz">
            <ChevronLeft size={13} style={{ verticalAlign: '-2px' }} /> クイズへ戻る
          </Link>
        </nav>
      </div>
    </div>
  );
}



