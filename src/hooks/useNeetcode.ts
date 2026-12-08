import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'algo-patterns:neetcode:v1';

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** NeetCode 150 のうち「解いた」と印を付けた問題を localStorage に保存する。 */
export function useNeetcodeProgress() {
  const [done, setDone] = useState<string[]>(read);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      /* 保存できなくてもセッション中は動く */
    }
  }, [done]);

  const toggle = useCallback((problemId: string) => {
    setDone((current) =>
      current.includes(problemId)
        ? current.filter((id) => id !== problemId)
        : [...current, problemId],
    );
  }, []);

  const reset = useCallback(() => setDone([]), []);

  return { done, toggle, reset };
}
