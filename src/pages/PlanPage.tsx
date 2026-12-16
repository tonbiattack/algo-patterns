import { useCallback, useEffect, useState } from 'react'
import { NewTabLink } from '../components/NewTabLink'
import { Link } from 'react-router-dom'
import { LESSONS } from '../lessons'
import { LESSON_EN } from '../i18n/lessons.en'
import { useLocale } from '../i18n/useLocale'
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
  const { locale } = useLocale()
  const en = locale === 'en'
  const tt = (ja: string, enText: string) => (en ? enText : ja)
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
        <p className="page-head__kicker">{tt('無理のない目安', 'A realistic target')}</p>
        <h1 className="page-head__title">{tt('学習の目安と目標', 'Study time and goals')}</h1>
        <p className="page-head__lead">
          {tt('1 日にどれくらい読むかを決めておくと、続けるかどうかの判断ができる。目標は端末内にだけ保存し、', 'A daily target tells you whether to keep going. It is saved on this device only, and')}
          {tt('未達成を責める通知は出さない。', 'you never get a guilt-tripping notification.')}
        </p>
      </header>

      <section className="plan-settings" aria-labelledby="plan-settings-title">
        <h2 className="plan-settings__title" id="plan-settings-title">
          {tt('目標', 'Goal')}
        </h2>
        <div className="plan-fields">
          <label className="plan-field">
            <span className="plan-field__label">{tt('1 日の目安', 'Daily target')}</span>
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
                  {minutes === 0 ? tt('設定しない', 'Not set') : en ? `${minutes} min` : `${minutes} 分`}
                </option>
              ))}
            </select>
          </label>
          <label className="plan-field">
            <span className="plan-field__label">{tt('週に学ぶ日数', 'Study days per week')}</span>
            <select
              className="plan-field__select"
              value={plan.weeklyDays}
              onChange={(event) =>
                updatePlan({ ...plan, weeklyDays: Number(event.target.value) })
              }
            >
              {WEEKLY_OPTIONS.map((days) => (
                <option key={days} value={days}>
                  {days === 0 ? tt('設定しない', 'Not set') : en ? `${days} days` : `${days} 日`}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="plan-settings__note">
          {tt('目標なしでも使えます。時間は表示中のタブで操作があった分だけを記録し、放置した時間は含めません。', 'It works without a goal. Only time in the visible tab counts; idle time is excluded.')}
        </p>
      </section>

      <section className="plan-progress" aria-labelledby="plan-today-title">
        <div className="plan-progress__head">
          <h2 className="plan-progress__title" id="plan-today-title">
            {tt('今日', 'Today')}（{TODAY}）
          </h2>
          {plan.dailyMinutes > 0 && (
            <span className="plan-progress__goal">
              {en ? `Target ${plan.dailyMinutes} min` : `目標 ${plan.dailyMinutes} 分`}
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
              aria-label={tt('今日の学習時間', 'Study time today')}
            />
          </div>
        ) : null}
        <p className="plan-progress__time">
          <strong>{summary.todayMinutes}</strong>{tt(' 分', ' min')}
          {plan.dailyMinutes > 0 && (
            <span className="plan-progress__pct">
              {en ? ` (${summary.percent}% of target)` : `（目安の ${summary.percent}%）`}
            </span>
          )}
          <span className="plan-progress__hint">
            {tt('推定ではなく、この端末で測った時間です。', 'Measured on this device, not estimated.')}
          </span>
        </p>
      </section>

      <section className="plan-week" aria-labelledby="plan-week-title">
        <div className="plan-progress__head">
          <h2 className="plan-progress__title" id="plan-week-title">
            {tt('直近 7 日', 'Last 7 days')}
          </h2>
          {summary.weekCounts && (
            <span className="plan-progress__goal">
              {summary.activeDays} / {summary.weeklyGoal}{tt(' 日', ' days')}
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
              <span className="plan-day__minutes">{day.minutes}{tt('分', ' min')}</span>
            </li>
          ))}
        </ol>
        <p className="plan-settings__note">
          {tt('数字は目安です。読む速さも前提知識も人それぞれなので、達成できなくても記録は消しません。', 'These numbers are guides. Reading speed and background vary, so falling short never erases your record.')}
        </p>
        <button type="button" className="plan-reset" onClick={resetTime}>
          {tt('測定した時間を消す', 'Clear measured time')}
        </button>
      </section>

      <section className="plan-estimate" aria-labelledby="plan-estimate-title">
        <h2 className="plan-progress__title" id="plan-estimate-title">
          {tt('教材 1 枚の目安', 'Time per lesson')}
        </h2>
        <p className="plan-settings__note">
          {tt('難易度から計算した推定値です。実測タイマーとは別に表示しています。', 'Estimated from difficulty and shown separately from the measured timer.')}
        </p>
        <ul className="plan-estimate__list">
          {samples.map((lesson) => (
            <li key={lesson.id}>
              <NewTabLink className="plan-estimate__row" to={`/lessons/${lesson.id}`}>
                <span className="plan-estimate__plate">
                  {String(lesson.plate).padStart(3, '0')}
                </span>
                <span className="plan-estimate__title">{LESSON_EN[lesson.id]?.title ?? lesson.title}</span>
                <span className="plan-estimate__minutes">
                  {estimateLessonMinutes(lesson)}{tt(' 分', ' min')}
                </span>
              </NewTabLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="plan-links" aria-label={tt('関連するページ', 'Related pages')}>
        <Link to="/review">{tt('復習する', 'Review')}</Link>
        <Link to="/daily">{tt('今日のデイリー', "Today's daily")}</Link>
        <Link to="/export">{tt('学習データを書き出す', 'Export study data')}</Link>
        <Link to="/history">{tt('学習履歴', 'History')}</Link>
      </section>
    </div>
  )
}
