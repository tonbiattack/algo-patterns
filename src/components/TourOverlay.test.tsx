import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { TourOverlay } from './TourOverlay'
import { TOUR_STORAGE_KEY, TOUR_STEPS } from '../lib/tour'

function LocationProbe() {
  const { pathname } = useLocation()
  return <span data-testid="path">{pathname}</span>
}

function renderTour(initial = '/') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="*" element={<LocationProbe />} />
      </Routes>
      <TourOverlay />
    </MemoryRouter>,
  )
}

describe('TourOverlay', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => window.localStorage.clear())

  it('starts on the home step and advances through the tour', async () => {
    renderTour()
    expect(screen.queryByRole('dialog')).toBeNull()
    window.dispatchEvent(new CustomEvent('algo-tour:start'))
    expect(await screen.findByRole('dialog')).toBeTruthy()
    expect(screen.getByText(TOUR_STEPS[0].title)).toBeTruthy()
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('active:0')

    fireEvent.click(screen.getByRole('button', { name: '次へ' }))
    await waitFor(() => expect(screen.getByText(TOUR_STEPS[1].title)).toBeTruthy())
    expect(screen.getByTestId('path').textContent).toBe('/lessons')
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('active:1')
  })

  it('skips and remembers that it was skipped', async () => {
    const view = renderTour()
    window.dispatchEvent(new CustomEvent('algo-tour:start'))
    await screen.findByRole('dialog')
    fireEvent.click(screen.getByRole('button', { name: 'あとで見る' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('skipped')
    view.unmount()

    renderTour()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('finishes from the last step', async () => {
    renderTour()
    window.localStorage.setItem(TOUR_STORAGE_KEY, `active:${TOUR_STEPS.length - 1}`)
    window.dispatchEvent(new CustomEvent('algo-tour:start'))
    await screen.findByRole('dialog')
    expect(screen.getByText(TOUR_STEPS[TOUR_STEPS.length - 1].title)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'はじめる' }))
    expect(window.localStorage.getItem(TOUR_STORAGE_KEY)).toBe('done')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
