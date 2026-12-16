import { useCallback, useEffect, useRef, useState } from 'react';

export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const;
export const SPEED_STORAGE_KEY = 'algo-atlas:speed';

function readStoredSpeed(): Speed {
  try {
    const value = Number(window.localStorage.getItem(SPEED_STORAGE_KEY));
    return (SPEEDS as readonly number[]).includes(value) ? (value as Speed) : 1;
  } catch {
    return 1;
  }
}
export type Speed = (typeof SPEEDS)[number];

interface PlayerOptions {
  /** 1 ステップあたりの基準時間（ミリ秒、等速時） */
  baseInterval?: number;
  /** 初回に自動再生しない（教材ページでは false） */
  autoPlay?: boolean;
  /** OS が視差効果を減らす設定なら自動再生しない */
  respectReducedMotion?: boolean;
  /** これが変わると先頭に戻る（入力の変更など） */
  resetKey?: string;
  /** 初期速度（指定時は保存値より優先） */
  initialSpeed?: Speed;
  /** 速度変更を localStorage に保存するか（スライドショーでは保存しない） */
  persistSpeed?: boolean;
}

/**
 * トレースの再生位置を管理する。
 * タイマーは 1 本だけ持ち、停止・巻き戻し・アンマウントで必ず破棄する。
 */
export function usePlayer(stepCount: number, options: PlayerOptions = {}) {
  const {
    baseInterval = 1100,
    autoPlay = false,
    respectReducedMotion = true,
    resetKey = '',
    initialSpeed,
    persistSpeed = true,
  } = options;
  const lastIndex = Math.max(0, stepCount - 1);

  const [index, setIndex] = useState(0);
  // 自動再生の可否は初期化時に 1 度だけ判定する（エフェクトで play を呼ばない）。
  const [playing, setPlaying] = useState(() => {
    if (!autoPlay || stepCount <= 1) return false;
    if (!respectReducedMotion) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [speed, setSpeedState] = useState<Speed>(() => initialSpeed ?? readStoredSpeed());
  const setSpeed = useCallback(
    (value: Speed) => {
      setSpeedState(value);
      if (!persistSpeed) return;
      try {
        window.localStorage.setItem(SPEED_STORAGE_KEY, String(value));
      } catch {
        // 保存できない環境ではその場の設定だけで動かす
      }
    },
    [persistSpeed],
  );
  const timer = useRef<number | null>(null);

  // ステップ数や入力が変わったら先頭に戻す。レンダー中の状態調整として扱う
  // （エフェクト内の setState は連鎖レンダーになるため避ける）。
  const syncKey = `${stepCount}|${resetKey}`;
  const [trackedKey, setTrackedKey] = useState(syncKey);
  if (trackedKey !== syncKey) {
    setTrackedKey(syncKey);
    setIndex(0);
    setPlaying(false);
  }

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    clearTimer();
    setPlaying(false);
  }, [clearTimer]);

  const seek = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(0, Math.round(next)), lastIndex);
      setIndex(clamped);
    },
    [lastIndex],
  );

  const play = useCallback(() => {
    if (stepCount <= 1) return;
    const reduced =
      respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    setIndex((current) => (current >= lastIndex ? 0 : current));
    setPlaying(true);
  }, [lastIndex, respectReducedMotion, stepCount]);

  const toggle = useCallback(() => {
    if (playing) pause();
    else play();
  }, [pause, play, playing]);

  const next = useCallback(() => {
    pause();
    setIndex((current) => Math.min(current + 1, lastIndex));
  }, [lastIndex, pause]);

  const prev = useCallback(() => {
    pause();
    setIndex((current) => Math.max(current - 1, 0));
  }, [pause]);

  const reset = useCallback(() => {
    pause();
    setIndex(0);
  }, [pause]);

  // 再生ループ
  useEffect(() => {
    if (!playing) return;
    if (index >= lastIndex) {
      // 末尾に到達したら停止する（タイマー経由にしてエフェクト内 setState を避ける）
      timer.current = window.setTimeout(() => setPlaying(false), 0);
      return clearTimer;
    }
    const delay = baseInterval / speed;
    timer.current = window.setTimeout(() => {
      setIndex((current) => Math.min(current + 1, lastIndex));
    }, delay);
    return clearTimer;
  }, [playing, index, lastIndex, speed, baseInterval, clearTimer]);

  // アンマウント時に必ずタイマーを破棄する
  useEffect(() => clearTimer, [clearTimer]);

  return {
    index,
    lastIndex,
    playing,
    speed,
    setSpeed,
    play,
    pause,
    toggle,
    next,
    prev,
    reset,
    seek,
    atStart: index === 0,
    atEnd: index === lastIndex,
  };
}
