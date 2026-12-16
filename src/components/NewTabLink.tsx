import type { AnchorHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { useLocale } from '../i18n/useLocale'
import { ExternalLink } from './icons'

type NewTabProps = { showIcon?: boolean }

/**
 * 参照先・解答側の補助リンク。押すと現在の学習位置が失われるため新しいタブで開く。
 * 一次導線（ナビゲーションや「次へ」「ここから読む」）には使わない。
 */
export function NewTabLink({
  children,
  showIcon = true,
  ...props
}: LinkProps & NewTabProps) {
  const { t } = useLocale()
  return (
    <Link {...props} target="_blank" rel="noreferrer">
      {children}
      {showIcon ? (
        <ExternalLink className="newtab-icon" size={12} aria-hidden="true" />
      ) : null}
      <span className="visually-hidden">{t('link.newTab')}</span>
    </Link>
  )
}

/** 書き出しファイルなど、ルーター外のリンクを新しいタブで開くときに使う。 */
export function NewTabAnchor({
  children,
  showIcon = true,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & NewTabProps) {
  const { t } = useLocale()
  return (
    <a {...props} target="_blank" rel="noreferrer">
      {children}
      {showIcon ? (
        <ExternalLink className="newtab-icon" size={12} aria-hidden="true" />
      ) : null}
      <span className="visually-hidden">{t('link.newTab')}</span>
    </a>
  )
}
