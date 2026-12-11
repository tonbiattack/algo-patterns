import { describe, expect, it } from 'vitest'
import {
  addStudySeconds,
  estimateLessonMinutes,
  formatPlan,
  formatStudyTime,
  IDLE_TIMEOUT_MS,
  lastSevenDays,
  MAX_SECONDS_PER_DAY,
  minutesOn,
  NO_PLAN,
  parsePlan,
  parseStudyTime,
  shouldCountTick,
  studySummary,
  type StudyPlan,
} from './study-plan'

const plan: StudyPlan = { dailyMinutes: 10, weeklyDays: 4 }

describe('study plan', () => {
  it('壊れた設定・範囲外は目標なしとして扱う', () => {
    expect(parsePlan(null)).toEqual(NO_PLAN)
    expect(parsePlan('{')).toEqual(NO_PLAN)
    expect(parsePlan(JSON.stringify({ dailyMinutes: 7, weeklyDays: 9 }))).toEqual(
      NO_PLAN,
    )
  })

  it('設定を保存して読み直せる', () => {
    const raw = formatPlan(plan)
    expect(parsePlan(raw)).toEqual(plan)
  })

  it('教材の推定所要時間は難易度で決まり、20 分を超えない', () => {
    expect(estimateLessonMinutes({ difficulty: 'basic' })).toBe(6)
    expect(estimateLessonMinutes({ difficulty: 'advanced' })).toBe(10)
    expect(estimateLessonMinutes({ difficulty: 'intermediate' })).toBe(8)
  })
})

describe('study time', () => {
  it('同じ日へ加算し、1 日 6 時間で頭打ちにする', () => {
    let store = addStudySeconds({ days: {} }, '2026-12-11', 300)
    store = addStudySeconds(store, '2026-12-11', 300)
    expect(minutesOn(store, '2026-12-11')).toBe(10)
    store = addStudySeconds(store, '2026-12-13', MAX_SECONDS_PER_DAY * 2)
    expect(store.days['2026-12-13']).toBe(MAX_SECONDS_PER_DAY)
  })

  it('壊れた保存値は空として扱う', () => {
    expect(parseStudyTime('null')).toEqual({ days: {} })
    expect(parseStudyTime(JSON.stringify({ days: { a: -5, b: 'x' } }))).toEqual({
      days: {},
    })
    const round = parseStudyTime(formatStudyTime({ days: { '2026-12-11': 60 } }))
    expect(round.days).toEqual({ '2026-12-11': 60 })
  })

  it('非表示タブと放置時間は数えない', () => {
    const now = 1_000_000
    expect(shouldCountTick(now, now - IDLE_TIMEOUT_MS - 6000, true)).toBe(false)
    expect(shouldCountTick(now, now - IDLE_TIMEOUT_MS + 1000, true)).toBe(true)
    expect(shouldCountTick(now, now, false)).toBe(false)
  })

  it('日付境界をまたいでも直近 7 日を並べる', () => {
    const store = addStudySeconds({ days: {} }, '2026-12-01', 600)
    const days = lastSevenDays(store, plan, '2026-12-02')
    expect(days).toHaveLength(7)
    expect(days[0].key).toBe('2026-12-02')
    expect(days[1].key).toBe('2026-12-01')
    expect(days[1].minutes).toBe(10)
    expect(days[1].active).toBe(true)
    expect(days[0].active).toBe(false)
  })

  it('今日の進捗は 100% で止まる', () => {
    const store = addStudySeconds({ days: {} }, '2026-12-11', 1200)
    expect(studySummary(store, plan, '2026-12-11').percent).toBe(100)
    expect(studySummary(store, NO_PLAN, '2026-12-11').percent).toBe(0)
  })

  it('週の達成日数を数える', () => {
    let store = { days: {} }
    for (const key of ['2026-12-08', '2026-12-09', '2026-12-11']) {
      store = addStudySeconds(store, key, 600)
    }
    const summary = studySummary(store, plan, '2026-12-11')
    expect(summary.activeDays).toBe(3)
    expect(summary.weekCounts).toBe(true)
  })
})
