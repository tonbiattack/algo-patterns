import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'algo-patterns:progress:v1';

export interface QuizAttempt {
  correct: number;
  total: number;
  at: string;
}

export interface ProgressState {
  seen: string[];
  quizzes: Record<string, QuizAttempt>;
}

const EMPTY: ProgressState = { seen: [], quizzes: {} };

function read(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      seen: Array.isArray(parsed.seen) ? parsed.seen.filter((id) => typeof id === 'string') : [],
      quizzes:
        parsed.quizzes && typeof parsed.quizzes === 'object'
          ? (parsed.quizzes as Record<string, QuizAttempt>)
          : {},
    };
  } catch {
    return EMPTY;
  }
}

function write(state: ProgressState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 保存できなくてもセッション中は動く */
  }
}

/** 学習状態（読んだ教材・クイズの結果）を localStorage に保存する。 */
export function useProgress() {
  const [state, setState] = useState<ProgressState>(read);

  useEffect(() => {
    write(state);
  }, [state]);

  const markSeen = useCallback((lessonId: string) => {
    setState((current) => {
      if (current.seen.includes(lessonId)) return current;
      return { ...current, seen: [...current.seen, lessonId] };
    });
  }, []);

  const recordQuiz = useCallback((quizId: string, correct: number, total: number) => {
    setState((current) => ({
      ...current,
      quizzes: {
        ...current.quizzes,
        [quizId]: { correct, total, at: new Date().toISOString() },
      },
    }));
  }, []);

  const reset = useCallback(() => setState(EMPTY), []);

  return { ...state, markSeen, recordQuiz, reset };
}
