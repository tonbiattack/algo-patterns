import { useEffect, useRef } from 'react';

const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: '← / →', action: '1 ステップ戻る / 進む' },
  { keys: 'Space', action: '再生 / 一時停止' },
  { keys: 'Home / End', action: '最初 / 最後のステップへ' },
  { keys: '?', action: 'この一覧を開く' },
  { keys: 'Esc', action: '一覧を閉じる' },
];

/**
 * キーボード操作の一覧。`?` キーか、ヘッダーのボタンで開く。
 * 入力欄にフォーカスがあるときは横取りしない（文字入力の邪魔をしない）。
 */
export function ShortcutHelp() {
  const dialogRef = useRef<HTMLDialogElement>(null);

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
        aria-label="キーボード操作の一覧を開く"
        title="キーボード操作（?）"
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
          <h2 id="shortcuts-title">キーボードで動かす</h2>
          <p>教材ページでは、矢印キーで 1 手ずつ進められます。</p>
        </div>
        <dl className="shortcuts__list">
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut.keys} className="shortcuts__row">
              <dt>
                {shortcut.keys.split(' / ').map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
              </dt>
              <dd>{shortcut.action}</dd>
            </div>
          ))}
        </dl>
        <form method="dialog" className="shortcuts__actions">
          <button type="submit" className="btn btn--sm">
            閉じる
          </button>
        </form>
      </dialog>
    </>
  );
}
