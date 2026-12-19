import { useEffect, useState, useCallback, useRef } from 'react';

/**
 * Registers the Chill-In Customer PWA service worker (scope: /)
 * strictly on public customer routes. Never touches /admin* routes.
 */
export function useCustomerPwa() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const waitingRef = useRef(null);
  const refreshingRef = useRef(false);

  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true
    );
  });

  const isIos =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !window.MSStream;

  useEffect(() => {
    if (window.location.pathname.startsWith('/admin')) return undefined;

    let cleanup = () => {};
    const canRegister =
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

    if (canRegister) {
      const onControllerChange = () => {
        if (refreshingRef.current) return;
        refreshingRef.current = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          if (reg.waiting) {
            waitingRef.current = reg.waiting;
            setUpdateAvailable(true);
          }
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                waitingRef.current = nw;
                setUpdateAvailable(true);
              }
            });
          });
          reg.update().catch(() => {});
        })
        .catch(() => {});

      cleanup = () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      };
    }

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayChange = (ev) => setIsStandalone(Boolean(ev.matches));

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    mq?.addEventListener?.('change', onDisplayChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      mq?.removeEventListener?.('change', onDisplayChange);
      cleanup();
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return { outcome: 'manual' };
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return choice;
  }, [deferredPrompt]);

  const applyUpdate = useCallback(() => {
    if (waitingRef.current) {
      waitingRef.current.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }, []);

  return {
    canPromptInstall: Boolean(deferredPrompt),
    isStandalone,
    isIos,
    updateAvailable,
    promptInstall,
    applyUpdate,
  };
}
