import { useEffect, useRef } from 'react'
import { dateKey } from '../data/daily'
import {
  addStudySeconds,
  formatStudyTime,
  parseStudyTime,
  shouldCountTick,
  STUDY_TIME_KEY,
} from '../data/study-plan'

export const STUDY_UPDATE_EVENT = 'algo-study:update'

/**
 * 表示中で、かつ操作が続いている間だけ学習時間を 5 秒刻みで記録する。
 * 非表示タブ・放置（90 秒）・別タブは数えない。推定所要時間とは別物。
 */
export function useStudyTimer(enabled = true) {
  const lastActivity = useRef(0)

  useEffect(() => {
    if (!enabled) return
    lastActivity.current = Date.now()

    const markActivity = () => {
      lastActivity.current = Date.now()
    }
    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'keydown',
      'scroll',
      'touchstart',
    ]
    for (const event of events) {
      window.addEventListener(event, markActivity, { passive: true })
    }

    const timer = window.setInterval(() => {
      const now = Date.now()
      if (
        !shouldCountTick(
          now,
          lastActivity.current,
          document.visibilityState === 'visible',
        )
      ) {
        return
      }
      try {
        const store = parseStudyTime(window.localStorage.getItem(STUDY_TIME_KEY))
        const next = addStudySeconds(store, dateKey(), 5)
        window.localStorage.setItem(STUDY_TIME_KEY, formatStudyTime(next))
        window.dispatchEvent(new Event(STUDY_UPDATE_EVENT))
      } catch {
        /* 保存できなくても読書は続けられる */
      }
    }, 5000)

    return () => {
      for (const event of events) {
        window.removeEventListener(event, markActivity)
      }
      window.clearInterval(timer)
    }
  }, [enabled])
}

