import { useEffect } from 'react'

interface ArrowHandlers {
  next?: () => void
  prev?: () => void
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

/** クイズのお題を ←→ で移動する。入力欄と修飾キー付きは無効。 */
export function useArrowKeys({ next, prev }: ArrowHandlers) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return
      if (event.key === 'ArrowRight' && next) {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft' && prev) {
        event.preventDefault()
        prev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])
}
