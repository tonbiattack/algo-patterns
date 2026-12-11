import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  TOUR_STEPS,
  TOUR_STORAGE_KEY,
  clampStep,
  readTour,
  tourPosition,
} from '../lib/tour'
import { useLocale } from '../i18n/useLocale'

type Box = { x: number; y: number; w: number; h: number }

export function TourOverlay() {
  const navigate = useNavigate()
  const { locale } = useLocale();
  const location = useLocation()
  const [status, setStatus] = useState<'idle' | 'active' | 'done' | 'skipped'>(() =>
    typeof window === 'undefined'
      ? 'idle'
      : readTour(window.localStorage.getItem(TOUR_STORAGE_KEY)),
  )
  const [index, setIndex] = useState(() =>
    typeof window === 'undefined'
      ? 0
      : tourPosition(window.localStorage.getItem(TOUR_STORAGE_KEY)),
  )
  const [box, setBox] = useState<Box | null>(null)
  const targetRef = useRef<HTMLElement | null>(null)

  const step = TOUR_STEPS[index]

  const persist = useCallback((value: string) => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, value)
    } catch {
      /* 保存できなくてもツアーは続けられる */
    }
  }, [])

  const start = useCallback(() => {
    const saved = tourPosition(window.localStorage.getItem(TOUR_STORAGE_KEY))
    persist('active:' + saved)
    setIndex(saved)
    setStatus('active')
  }, [persist])

  useEffect(() => {
    const onStart = () => start()
    window.addEventListener('algo-tour:start', onStart)
    return () => window.removeEventListener('algo-tour:start', onStart)
  }, [start])

  useEffect(() => {
    if (status !== 'active') return
    const route = step.route
    if (route && location.pathname !== route) navigate(route)
  }, [status, step.route, location.pathname, navigate])

  useEffect(() => {
    if (status !== 'active') return
    let cancelled = false
    const previous = targetRef.current
    if (previous) previous.classList.remove('tour-target')

    const find = () => {
      if (cancelled) return
      const element = step.centered
        ? null
        : (document.querySelector(step.target) as HTMLElement | null)
      targetRef.current = element
      if (element) {
        element.classList.add('tour-target')
        const rect = element.getBoundingClientRect()
        setBox({ x: rect.x, y: rect.y, w: rect.width, h: rect.height })
      } else {
        setBox(null)
      }
    }
    find()
    const timer = window.setTimeout(find, 350)
    const onResize = () => find()
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onResize, true)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onResize, true)
      if (targetRef.current) targetRef.current.classList.remove('tour-target')
    }
  }, [status, index, step])

  if (status !== 'active') return null

  const finish = () => {
    persist('done')
    setStatus('done')
  }
  const skip = () => {
    persist('skipped')
    setStatus('skipped')
  }
  const go = (next: number) => {
    const value = clampStep(next)
    persist(`active:${value}`)
    setIndex(value)
  }

  return (
    <div className="tour" role="dialog" aria-modal="false" aria-labelledby="tour-title">
      <div className="tour__card" data-centered={step.centered ? 'true' : 'false'}>
        <p className="tour__step">
          {index + 1} / {TOUR_STEPS.length}
        </p>
        <h2 className="tour__title" id="tour-title">
          {step.title}
        </h2>
        <p className="tour__body">{step.body}</p>
        <div className="tour__actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={skip}>
            {locale === 'en' ? 'Later' : 'あとで見る'}
          </button>
          <span className="tour__gap" />
          {index > 0 && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => go(index - 1)}>
              {locale === 'en' ? 'Back' : '戻る'}
            </button>
          )}
          {index < TOUR_STEPS.length - 1 ? (
            <button type="button" className="btn btn--sm" onClick={() => go(index + 1)}>
              {locale === 'en' ? 'Next' : '次へ'}
            </button>
          ) : (
            <button type="button" className="btn btn--sm" onClick={finish}>
              {locale === 'en' ? 'Start' : 'はじめる'}
            </button>
          )}
        </div>
      </div>
      {box && !step.centered && (
        <div
          className="tour__ring"
          aria-hidden="true"
          style={{
            transform: `translate(${box.x - 6}px, ${box.y - 6}px)`,
            width: box.w + 12,
            height: box.h + 12,
          }}
        />
      )}
    </div>
  )
}
