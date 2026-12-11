import { DIFFICULTY_ORDER, type Difficulty } from '../engine/lesson'
import { dateKey, previousDateKey } from './daily'

export const STUDY_PLAN_KEY = 'algo-atlas:study-plan'
export const STUDY_TIME_KEY = 'algo-atlas:study-time'

/** 0 は「目標なし」。罰則や未達成の通知はしない。 */
export type StudyPlan = {
  dailyMinutes: number
  weeklyDays: number
}

export const NO_PLAN: StudyPlan = { dailyMinutes: 0, weeklyDays: 0 }

export const DAILY_OPTIONS = [0, 5, 10, 15, 30, 45, 60] as const
export const WEEKLY_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7] as const

/** 1 日の記録は 6 時間で頭打ちにする（放置や付け忘れで膨らませない）。 */
export const MAX_SECONDS_PER_DAY = 6 * 60 * 60

/** 操作が止まってから、学習時間として数えないまでの猶予。 */
export const IDLE_TIMEOUT_MS = 90_000

export function parsePlan(raw: string | null): StudyPlan {
  if (!raw) return NO_PLAN
  try {
    const value = JSON.parse(raw) as Partial<StudyPlan>
    const dailyMinutes = Number(value.dailyMinutes)
    const weeklyDays = Number(value.weeklyDays)
    return {
      dailyMinutes: DAILY_OPTIONS.includes(dailyMinutes as never)
        ? dailyMinutes
        : 0,
      weeklyDays: WEEKLY_OPTIONS.includes(weeklyDays as never) ? weeklyDays : 0,
    }
  } catch {
    return NO_PLAN
  }
}

export function formatPlan(plan: StudyPlan): string {
  return JSON.stringify(plan)
}

/**
 * 教材 1 枚の推定所要時間（分）。難易度から決める目安で、
 * 読む速さや前提知識では変わる。実測とは別物として扱う。
 */
export function estimateLessonMinutes(lesson: { difficulty: Difficulty }): number {
  const level = DIFFICULTY_ORDER.indexOf(lesson.difficulty) + 1
  return Math.min(20, 4 + Math.max(1, level) * 2)
}

export type StudyTimeStore = {
  /** 日付キー（ローカル時間）→ 学習した秒数 */
  days: Record<string, number>
}

export const EMPTY_STUDY_TIME: StudyTimeStore = { days: {} }

export function parseStudyTime(raw: string | null): StudyTimeStore {
  if (!raw) return EMPTY_STUDY_TIME
  try {
    const value = JSON.parse(raw) as { days?: unknown }
    if (!value || typeof value !== 'object' || !value.days) {
      return EMPTY_STUDY_TIME
    }
    const days: Record<string, number> = {}
    for (const [key, seconds] of Object.entries(
      value.days as Record<string, unknown>,
    )) {
      if (typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0) {
        days[key] = Math.min(MAX_SECONDS_PER_DAY, Math.round(seconds))
      }
    }
    return { days }
  } catch {
    return EMPTY_STUDY_TIME
  }
}

export function formatStudyTime(store: StudyTimeStore): string {
  return JSON.stringify(store)
}

export function addStudySeconds(
  store: StudyTimeStore,
  key: string,
  seconds: number,
): StudyTimeStore {
  if (!Number.isFinite(seconds) || seconds <= 0) return store
  const current = store.days[key] ?? 0
  return {
    days: {
      ...store.days,
      [key]: Math.min(MAX_SECONDS_PER_DAY, Math.round(current + seconds)),
    },
  }
}

export function minutesOn(store: StudyTimeStore, key: string): number {
  return Math.round((store.days[key] ?? 0) / 60)
}

/**
 * 5 秒ごとの記録で、その 5 秒を学習時間に数えてよいか。
 * 非表示タブと、最後の操作から猶予を過ぎた時間は数えない。
 */
export function shouldCountTick(
  now: number,
  lastActivity: number,
  visible: boolean,
  tickMs = 5000,
): boolean {
  if (!visible) return false
  return now - lastActivity <= IDLE_TIMEOUT_MS + tickMs
}

export type DaySummary = {
  key: string
  label: string
  minutes: number
  /** その日の目標（分）。0 は目標なし。 */
  goal: number
  active: boolean
}

/** 日付キーの曜日（0=日）。Date を使わず、描画中でも純粋に計算する。 */
export function weekdayIndex(key: string): number {
  const [year, month, day] = key.split('-').map(Number)
  const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]
  const y = month < 3 ? year - 1 : year
  return (
    (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) +
      offsets[month - 1] +
      day) %
    7
  )
}

export function lastSevenDays(
  store: StudyTimeStore,
  plan: StudyPlan,
  today: string = dateKey(),
): DaySummary[] {
  const labels = ['日', '月', '火', '水', '木', '金', '土']
  const days: DaySummary[] = []
  let key = today
  for (let index = 0; index < 7; index += 1) {
    const minutes = minutesOn(store, key)
    days.push({
      key,
      label: labels[weekdayIndex(key)],
      minutes,
      goal: plan.dailyMinutes,
      active: plan.dailyMinutes > 0 && minutes >= plan.dailyMinutes,
    })
    key = previousDateKey(key)
  }
  return days
}

export type StudySummary = {
  todayMinutes: number
  goalMinutes: number
  percent: number
  activeDays: number
  weeklyGoal: number
  weekCounts: boolean
}

export function studySummary(
  store: StudyTimeStore,
  plan: StudyPlan,
  today: string = dateKey(),
): StudySummary {
  const days = lastSevenDays(store, plan, today)
  const todayMinutes = minutesOn(store, today)
  const goalMinutes = plan.dailyMinutes
  return {
    todayMinutes,
    goalMinutes,
    percent:
      goalMinutes === 0
        ? 0
        : Math.min(100, Math.round((todayMinutes / goalMinutes) * 100)),
    activeDays: days.filter((day) => day.active).length,
    weeklyGoal: plan.weeklyDays,
    weekCounts: plan.weeklyDays > 0,
  }
}
