import { useEffect, useRef } from 'react';
import { useLocale } from '../i18n/useLocale';

const SHORTCUTS: { keys: string; ja: string; en: string }[] = [
  { keys: '← / →', ja: '1 ステップ戻る / 進む', en: 'Step back / forward' },
  { keys: 'Space', ja: '再生 / 一時停止', en: 'Play / pause' },
  { keys: 'Home / End', ja: '最初 / 最後のステップへ', en: 'First / last step' },
  { keys: '?', ja: 'この一覧を開く', en: 'Open this list' },
  { keys: 'Esc', ja: '一覧を閉じる', en: 'Close this list' },
];

/**
 * キーボード操作の一覧。`?` キーか、ヘッダーのボタンで開く。
 * 入力欄にフォーカスがあるときは横取りしない（文字入力の邪魔をしない）。
 */
export function ShortcutHelp() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { locale } = useLocale();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === '?') {
        event.preventDefault();
        if (!dialogRef.current?.open) dialogRef.current?.showModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        className="theme-toggle shortcut-toggle"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={locale === 'en' ? 'Open keyboard shortcuts' : 'キーボード操作の一覧を開く'}
        title={locale === 'en' ? 'Keyboard shortcuts (?)' : 'キーボード操作（?）'}
      >
        ?
      </button>

      <dialog
        ref={dialogRef}
        className="shortcuts"
        aria-labelledby="shortcuts-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="shortcuts__head">
          <h2 id="shortcuts-title">{locale === 'en' ? 'Move with the keyboard' : 'キーボードで動かす'}</h2>
          <p>{locale === 'en' ? 'On lesson pages, the arrow keys move one step at a time.' : '教材ページでは、矢印キーで 1 手ずつ進められます。'}</p>
        </div>
        <dl className="shortcuts__list">
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut.keys} className="shortcuts__row">
              <dt>
                {shortcut.keys.split(' / ').map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
              </dt>
              <dd>{locale === 'en' ? shortcut.en : shortcut.ja}</dd>
            </div>
          ))}
        </dl>
        <form method="dialog" className="shortcuts__actions">
          <button type="submit" className="btn btn--sm">
            {locale === 'en' ? 'Close' : '閉じる'}
          </button>
        </form>
      </dialog>
    </>
  );
}
