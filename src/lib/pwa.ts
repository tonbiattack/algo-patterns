import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Service Worker の登録と更新の検知。
 *
 * - 本番ビルドだけ登録する（開発中は HMR と競合するため）
 * - 新しい版が見つかっても自動では切り替えず、`apply()` を呼んだときだけ切り替える
 * - 切り替わったら `controllerchange` で 1 回だけ再読み込みする
 */
export function usePwaUpdate(): { ready: boolean; apply: () => void } {
  const [ready, setReady] = useState(false);
  const waitingRef = useRef<ServiceWorker | null>(null);
  const applyingRef = useRef(false);

  useEffect(() => {
    if (!import.meta.env.PROD || typeof navigator === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    let disposed = false;
    const base = import.meta.env.BASE_URL;

    const watch = (worker: ServiceWorker | null) => {
      if (!worker) return;
      const check = () => {
        if (disposed) return;
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          waitingRef.current = worker;
          setReady(true);
        }
      };
      check();
      worker.addEventListener('statechange', check);
    };

    navigator.serviceWorker
      .register(`${base}sw.js`, { scope: base })
      .then((registration) => {
        watch(registration.waiting);
        registration.addEventListener('updatefound', () => watch(registration.installing));
      })
      .catch(() => {
        /* 登録できなくても通常の Web アプリとして動く */
      });

    const onControllerChange = () => {
      if (applyingRef.current) window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    return () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const apply = useCallback(() => {
    const worker = waitingRef.current;
    if (!worker) return;
    applyingRef.current = true;
    worker.postMessage('SKIP_WAITING');
  }, []);

  return { ready, apply };
}
