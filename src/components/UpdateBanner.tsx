import { usePwaUpdate } from '../lib/pwa';

/**
 * 新しい版が用意できたことを知らせる帯。
 * 勝手に再読み込みすると学習中の状態（再生位置・解答中）が消えるため、押したときだけ切り替える。
 */
export function UpdateBanner() {
  const { ready, apply } = usePwaUpdate();
  if (!ready) return null;
  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span>新しい版があります。再読み込みすると反映されます。</span>
      <button type="button" className="button button--solid" onClick={apply}>
        再読み込み
      </button>
    </div>
  );
}
