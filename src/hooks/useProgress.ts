import { useCallback, useEffect, useState } from 'react';

export const PROGRESS_STORAGE_KEY = 'algo-patterns:progress:v1';

export interface QuizAttempt {
  correct: number;
  total: number;
  at: string;
}

export interface ProgressState {
  seen: string[];
  quizzes: Record<string, QuizAttempt>;
}

export const EMPTY_PROGRESS: ProgressState = { seen: [], quizzes: {} };

export function readProgress(storage: Pick<Storage, 'getItem'>): ProgressState {
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      seen: Array.isArray(parsed.seen) ? parsed.seen.filter((id) => typeof id === 'string') : [],
      quizzes:
        parsed.quizzes && typeof parsed.quizzes === 'object'
          ? (parsed.quizzes as Record<string, QuizAttempt>)
          : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function writeProgress(storage: Pick<Storage, 'setItem'>, state: ProgressState) {
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 保存できなくてもセッション中は動く */
  }
}

/** 学習状態（読んだ教材・クイズの結果）を localStorage に保存する。 */
export function useProgress() {
  const [state, setState] = useState<ProgressState>(() => readProgress(window.localStorage));

  useEffect(() => {
    writeProgress(window.localStorage, state);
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

  const reset = useCallback(() => setState(EMPTY_PROGRESS), []);

  return { ...state, markSeen, recordQuiz, reset };
}
