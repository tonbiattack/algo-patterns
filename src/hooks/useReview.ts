import { useCallback, useMemo, useState } from "react";
import {
  categoryAccuracy,
  dueCards,
  emptyReviewStore,
  gradeAnswer,
  loadReviewStore,
  mastery,
  saveReviewStore,
  type ReviewAnswer,
  type ReviewStore,
} from "../data/review";

function initialStore(): ReviewStore {
  if (typeof window === "undefined") return emptyReviewStore();
  try {
    return loadReviewStore(window.localStorage);
  } catch {
    return emptyReviewStore();
  }
}

export function useReview() {
  const [store, setStore] = useState<ReviewStore>(initialStore);

  const record = useCallback((answer: ReviewAnswer) => {
    setStore((current) => {
      const next = gradeAnswer(current, answer);
      try {
        saveReviewStore(window.localStorage, next);
      } catch {
        // 保存できない環境でも、そのセッションの集計は続ける。
      }
      return next;
    });
  }, []);

  return useMemo(
    () => ({
      store,
      record,
      due: dueCards(store),
      accuracy: categoryAccuracy(store),
      mastery: mastery(store),
    }),
    [store, record]
  );
}

export type QuizCategory =
  | "解法選択"
  | "ランダム出題"
  | "計算量"
  | "ステップ予測"
  | "穴埋め"
  | "バグ修正";
