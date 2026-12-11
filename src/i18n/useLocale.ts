import { useSyncExternalStore } from 'react'
import { LOCALE_EVENT, readLocale, t, writeLocale, type Locale, type TranslationKey } from './index'

function subscribe(callback: () => void): () => void {
  window.addEventListener(LOCALE_EVENT, callback)
  return () => window.removeEventListener(LOCALE_EVENT, callback)
}

/** 現在の言語と、翻訳関数を返す。 */
export function useLocale(): {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: TranslationKey) => string
} {
  const locale = useSyncExternalStore(subscribe, readLocale, () => 'ja' as Locale)
  return { locale, setLocale: writeLocale, t: (key) => t(locale, key) }
}
