import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProgress } from '../hooks/useProgress'
import { ArrowRight } from '../components/icons'
import {
  COURSES,
  COURSE_DONE_STORAGE_KEY,
  courseProgress,
  formatCourseDone,
  nextRecommendation,
  parseCourseDone,
  type Chapter,
  type CourseDone,
} from '../data/course'
import { LESSONS } from '../lessons'

const LESSON_BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]))

function readDone(): CourseDone {
  try {
    return parseCourseDone(window.localStorage.getItem(COURSE_DONE_STORAGE_KEY))
  } catch {
    return {}
  }
}

function persist(done: CourseDone) {
  try {
    window.localStorage.setItem(COURSE_DONE_STORAGE_KEY, formatCourseDone(done))
  } catch {
    // 保存できなくても、その回の表示は動かす
  }
}

export function CoursePage() {
  const { seen } = useProgress()
  const [done, setDone] = useState<CourseDone>(readDone)
  const [courseId, setCourseId] = useState(COURSES[0].id)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const course = COURSES.find((item) => item.id === courseId) ?? COURSES[0]
  const doneChapters = useMemo(() => done[course.id] ?? [], [done, course.id])
  const progress = useMemo(
    () => courseProgress(course, doneChapters),
    [course, doneChapters],
  )
  const recommendation = useMemo(
    () => nextRecommendation(course, doneChapters, seen),
    [course, doneChapters, seen],
  )

  function toggleChapter(chapter: Chapter) {
    const current = new Set(doneChapters)
    if (current.has(chapter.id)) current.delete(chapter.id)
    else current.add(chapter.id)
    const next = { ...done, [course.id]: [...current] }
    setDone(next)
    persist(next)
  }

  return (
    <div className="shell">
      <header className="page-head">
        <p className="page-head__kicker">目的から選ぶ</p>
        <h1 className="page-head__title">学習コース</h1>
        <p className="page-head__lead">
          198 枚の図版を、目的別に 1 本の道に並べ直した。章ごとに「何ができるようになるか」を確かめながら、
          読んだ枚数と次の 1 枚を見る。
        </p>
      </header>

      <div className="course-tabs" role="tablist" aria-label="コース">
        {COURSES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === courseId}
            className="course-tab"
            onClick={() => setCourseId(item.id)}
          >
            <span className="course-tab__audience">{item.audience}</span>
            <span className="course-tab__title">{item.title}</span>
          </button>
        ))}
      </div>

      <section className="course-summary">
        <p className="course-summary__text">{course.summary}</p>
        <div className="course-progress">
          <div
            className="course-progress__bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
            aria-label="章の完了率"
          >
            <span style={{ width: `${progress.percent}%` }} />
          </div>
          <span className="course-progress__label">
            {progress.done} / {progress.total} 章（{progress.percent}%）
          </span>
        </div>
      </section>

      {recommendation && (
        <section className="course-next" aria-live="polite">
          <p className="course-next__kicker">次に読む</p>
          {recommendation.lessonId ? (
            <Link
              className="course-next__link"
              to={`/lessons/${recommendation.lessonId}`}
            >
              {LESSON_BY_ID.get(recommendation.lessonId)?.title ??
                recommendation.lessonId}
              <span className="course-next__chapter">
                {recommendation.chapter.title}
              </span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <p className="course-next__done">
              「{recommendation.chapter.title}」の教材はすべて読んだ。章を完了にして次へ進もう。
            </p>
          )}
        </section>
      )}

      <ol className="course-chapters">
        {course.chapters.map((chapter, index) => {
          const isDone = doneChapters.includes(chapter.id)
          const answer = answers[chapter.id]
          return (
            <li
              key={chapter.id}
              className={`course-chapter${isDone ? ' course-chapter--done' : ''}`}
            >
              <div className="course-chapter__head">
                <span className="course-chapter__no">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2 className="course-chapter__title">{chapter.title}</h2>
                  <p className="course-chapter__goal">{chapter.goal}</p>
                  <p className="course-chapter__pre">
                    前提: {chapter.prerequisites}
                  </p>
                </div>
                <button
                  type="button"
                  className="course-chapter__done"
                  aria-pressed={isDone}
                  onClick={() => toggleChapter(chapter)}
                >
                  {isDone ? '完了済み' : '章を完了にする'}
                </button>
              </div>

              <ul className="course-lessons">
                {chapter.lessonIds.map((lessonId) => {
                  const lesson = LESSON_BY_ID.get(lessonId)
                  const read = seen.includes(lessonId)
                  return (
                    <li key={lessonId}>
                      <Link className="course-lesson" to={`/lessons/${lessonId}`}>
                        <span className="course-lesson__title">
                          {lesson?.title ?? lessonId}
                        </span>
                        {read && (
                          <span className="course-lesson__read">読了</span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>

              <div className="course-check">
                <p className="course-check__q">
                  <span className="course-check__label">確認</span>
                  {chapter.checkpoint.question}
                </p>
                <div className="course-check__choices" role="radiogroup">
                  {chapter.checkpoint.choices.map((choice, choiceIndex) => (
                    <label
                      key={choice}
                      className={`course-check__choice${
                        answer === choiceIndex ? ' is-selected' : ''
                      }${
                        answer !== undefined &&
                        choiceIndex === chapter.checkpoint.answer
                          ? ' is-correct'
                          : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name={`check-${chapter.id}`}
                        checked={answer === choiceIndex}
                        onChange={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [chapter.id]: choiceIndex,
                          }))
                        }
                      />
                      {choice}
                    </label>
                  ))}
                </div>
                {answer !== undefined && (
                  <p
                    className={`course-check__result${
                      answer === chapter.checkpoint.answer
                        ? ' is-correct'
                        : ' is-wrong'
                    }`}
                  >
                    {answer === chapter.checkpoint.answer
                      ? '正解。'
                      : 'もう一度、章の教材を見直そう。'}
                    {chapter.checkpoint.explanation}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}


