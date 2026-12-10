import { describe, expect, it } from 'vitest'
import {
  TOUR_STEPS,
  clampStep,
  readTour,
  tourPosition,
  TOUR_STORAGE_KEY,
} from './tour'

describe('tour', () => {
  it('has valid steps', () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(4)
    expect(new Set(TOUR_STEPS.map((step) => step.id)).size).toBe(TOUR_STEPS.length)
    for (const step of TOUR_STEPS) {
      expect(step.title.length).toBeGreaterThan(0)
      expect(step.body.length).toBeGreaterThan(20)
      expect(step.target.startsWith('.')).toBe(true)
      if (step.route) expect(step.route.startsWith('/')).toBe(true)
    }
    expect(TOUR_STORAGE_KEY).toBe('algo-atlas:tour')
  })

  it('parses saved status', () => {
    expect(readTour(null)).toBe('idle')
    expect(readTour('done')).toBe('done')
    expect(readTour('skipped')).toBe('skipped')
    expect(readTour('active:3')).toBe('active')
    expect(readTour('unknown')).toBe('idle')
  })

  it('restores the saved step and clamps it', () => {
    expect(tourPosition(null)).toBe(0)
    expect(tourPosition('active:2')).toBe(2)
    expect(tourPosition('active:999')).toBe(TOUR_STEPS.length - 1)
    expect(tourPosition('active:-1')).toBe(0)
    expect(tourPosition('active:x')).toBe(0)
    expect(clampStep(-3)).toBe(0)
    expect(clampStep(99)).toBe(TOUR_STEPS.length - 1)
  })
})
