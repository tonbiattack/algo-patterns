import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LESSONS } from '../lessons'
import { dateKey } from '../data/daily'
import {
  DAILY_OPTIONS,
  estimateLessonMinutes,
  formatPlan,
  lastSevenDays,
  NO_PLAN,
  parsePlan,
  parseStudyTime,
  STUDY_PLAN_KEY,
  STUDY_TIME_KEY,
  studySummary,
  WEEKLY_OPTIONS,
  type StudyPlan,
  type StudyTimeStore,
} from '../data/study-plan'
import { STUDY_UPDATE_EVENT } from '../hooks/useStudyTimer'

const SAMPLE_IDS = ['two-sum', 'implicit-bst', 'dijkstra', 'knapsack']
/** 画面を開いた時点の日付。日付が変わったら再読み込みで更新する。 */
const TODAY = dateKey()

function readState(): { plan: StudyPlan; time: StudyTimeStore } {
  try {
    return {
      plan: parsePlan(window.localStorage.getItem(STUDY_PLAN_KEY)),
      time: parseStudyTime(window.localStorage.getItem(STUDY_TIME_KEY)),
    }
  } catch {
    return { plan: NO_PLAN, time: { days: {} } }
  }
}

export function PlanPage() {
  const [{ plan, time }, setState] = useState(readState)
  const summary = studySummary(time, plan, TODAY)
  const week = lastSevenDays(time, plan, TODAY)

  const refresh = useCallback(() => {
    setState(readState())
  }, [])

  useEffect(() => {
    window.addEventListener(STUDY_UPDATE_EVENT, refresh)
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener(STUDY_UPDATE_EVENT, refresh)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  function updatePlan(next: StudyPlan) {
    try {
      window.localStorage.setItem(STUDY_PLAN_KEY, formatPlan(next))
    } catch {
      /* 保存できなくても表示は変える */
    }
    setState((current) => ({ ...current, plan: next }))
  }

  function resetTime() {
    try {
      window.localStorage.removeItem(STUDY_TIME_KEY)
    } catch {
      /* noop */
    }
    setState((current) => ({ ...current, time: { days: {} } }))
  }

  const samples = LESSONS.filter((lesson) => SAMPLE_IDS.includes(lesson.id))

  return (
    <div className="shell">
      <header className="page-head">
        <p className="page-head__kicker">無理のない目安</p>
        <h1 className="page-head__title">学習の目安と目標</h1>
        <p className="page-head__lead">
          1 日にどれくらい読むかを決めておくと、続けるかどうかの判断ができる。目標は端末内にだけ保存し、
          未達成を責める通知は出さない。
        </p>
      </header>

      <section className="plan-settings" aria-labelledby="plan-settings-title">
        <h2 className="plan-settings__title" id="plan-settings-title">
          目標
        </h2>
        <div className="plan-fields">
          <label className="plan-field">
            <span className="plan-field__label">1 日の目安</span>
            <select
              className="plan-field__select"
              value={plan.dailyMinutes}
              onChange={(event) =>
                updatePlan({
                  ...plan,
                  dailyMinutes: Number(event.target.value),
                })
              }
            >
              {DAILY_OPTIONS.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes === 0 ? '設定しない' : `${minutes} 分`}
                </option>
              ))}
            </select>
          </label>
          <label className="plan-field">
            <span className="plan-field__label">週に学ぶ日数</span>
            <select
              className="plan-field__select"
              value={plan.weeklyDays}
              onChange={(event) =>
                updatePlan({ ...plan, weeklyDays: Number(event.target.value) })
              }
            >
              {WEEKLY_OPTIONS.map((days) => (
                <option key={days} value={days}>
                  {days === 0 ? '設定しない' : `${days} 日`}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="plan-settings__note">
          目標なしでも使えます。時間は表示中のタブで操作があった分だけを記録し、放置した時間は含めません。
        </p>
      </section>

      <section className="plan-progress" aria-labelledby="plan-today-title">
        <div className="plan-progress__head">
          <h2 className="plan-progress__title" id="plan-today-title">
            今日（{TODAY}）
          </h2>
          {plan.dailyMinutes > 0 && (
            <span className="plan-progress__goal">
              目標 {plan.dailyMinutes} 分
            </span>
          )}
        </div>
        {plan.dailyMinutes > 0 ? (
          <div className="plan-bar">
            <span
              className="plan-bar__fill"
              style={{ width: `${summary.percent}%` }}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={summary.percent}
              aria-label="今日の学習時間"
            />
          </div>
        ) : null}
        <p className="plan-progress__time">
          <strong>{summary.todayMinutes}</strong> 分
          {plan.dailyMinutes > 0 && (
            <span className="plan-progress__pct">
              （目安の {summary.percent}%）
            </span>
          )}
          <span className="plan-progress__hint">
            推定ではなく、この端末で測った時間です。
          </span>
        </p>
      </section>

      <section className="plan-week" aria-labelledby="plan-week-title">
        <div className="plan-progress__head">
          <h2 className="plan-progress__title" id="plan-week-title">
            直近 7 日
          </h2>
          {summary.weekCounts && (
            <span className="plan-progress__goal">
              {summary.activeDays} / {summary.weeklyGoal} 日
            </span>
          )}
        </div>
        <ol className="plan-days">
          {week.map((day) => (
            <li
              key={day.key}
              className={`plan-day${day.active ? ' plan-day--active' : ''}`}
            >
              <span className="plan-day__label">{day.label}</span>
              <span className="plan-day__bar" aria-hidden="true">
                <span
                  className="plan-day__fill"
                  style={{
                    height: `${Math.min(
                      100,
                      plan.dailyMinutes > 0
                        ? (day.minutes / plan.dailyMinutes) * 100
                        : 0,
                    )}%`,
                  }}
                />
              </span>
              <span className="plan-day__minutes">{day.minutes}分</span>
            </li>
          ))}
        </ol>
        <p className="plan-settings__note">
          数字は目安です。読む速さも前提知識も人それぞれなので、達成できなくても記録は消しません。
        </p>
        <button type="button" className="plan-reset" onClick={resetTime}>
          測定した時間を消す
        </button>
      </section>

      <section className="plan-estimate" aria-labelledby="plan-estimate-title">
        <h2 className="plan-progress__title" id="plan-estimate-title">
          教材 1 枚の目安
        </h2>
        <p className="plan-settings__note">
          難易度から計算した推定値です。実測タイマーとは別に表示しています。
        </p>
        <ul className="plan-estimate__list">
          {samples.map((lesson) => (
            <li key={lesson.id}>
              <Link className="plan-estimate__row" to={`/lessons/${lesson.id}`}>
                <span className="plan-estimate__plate">
                  {String(lesson.plate).padStart(3, '0')}
                </span>
                <span className="plan-estimate__title">{lesson.title}</span>
                <span className="plan-estimate__minutes">
                  {estimateLessonMinutes(lesson)} 分
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="plan-links" aria-label="関連するページ">
        <Link to="/review">復習する</Link>
        <Link to="/daily">今日のデイリー</Link>
        <Link to="/export">学習データを書き出す</Link>
        <Link to="/history">学習履歴</Link>
      </section>
    </div>
  )
}
