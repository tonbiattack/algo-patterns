import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { NewTabAnchor, NewTabLink } from './NewTabLink'

describe('NewTabLink', () => {
  it('内部リンクを新しいタブで開き、スクリーンリーダーに伝える', () => {
    render(
      <MemoryRouter>
        <NewTabLink to="/lessons/two-sum">2 数の和</NewTabLink>
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: /2 数の和/ })
    expect(link).toHaveAttribute('href', '/lessons/two-sum')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
    expect(link).toHaveTextContent('（新しいタブで開きます）')
  })

  it('書き出しファイルのリンクも新しいタブで開く', () => {
    render(<NewTabAnchor href="./export/index.json">index.json</NewTabAnchor>)
    const link = screen.getByRole('link', { name: /index\.json/ })
    expect(link).toHaveAttribute('href', './export/index.json')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
  })
})
