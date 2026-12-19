import { useEffect, useState, useCallback, useRef } from 'react';

const ADMIN_PWA_TAGS = [
  { tag: 'link', attrs: { rel: 'manifest', href: '/admin-manifest.webmanifest' } },
  { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/images/admin-icon-192.png' } },
  { tag: 'meta', attrs: { name: 'theme-color', content: '#1F1715' } },
  { tag: 'meta', attrs: { name: 'mobile-web-app-capable', content: 'yes' } },
  { tag: 'meta', attrs: { name: 'apple-mobile-web-app-capable', content: 'yes' } },
  { tag: 'meta', attrs: { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' } },
  { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'Chill-In' } },
];

/**
 * Enables installable PWA behavior ONLY on /admin* routes.
 * The public customer site (/) never loads the admin manifest or service worker.
 */
export function useAdminPwa() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [swRegistration, setSwRegistration] = useState(null);
  const waitingWorkerRef = useRef(null);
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
    const added = [];
    for (const def of ADMIN_PWA_TAGS) {
      const el = document.createElement(def.tag);
      el.setAttribute('data-admin-pwa', 'true');
      Object.entries(def.attrs).forEach(([k, v]) => el.setAttribute(k, v));
      document.head.appendChild(el);
      added.push(el);
    }

    const prevTitle = document.title;
    document.title = 'Chill-In Admin';

    let unregListeners = () => {};
    const canRegisterSw =
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (canRegisterSw) {
      const onControllerChange = () => {
        if (refreshingRef.current) return;
        refreshingRef.current = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

      navigator.serviceWorker
        .register('/admin/sw.js', { scope: '/admin/' })
        .then((reg) => {
          setSwRegistration(reg);
          if (reg.waiting) {
            waitingWorkerRef.current = reg.waiting;
            setUpdateAvailable(true);
          }
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                waitingWorkerRef.current = newWorker;
                setUpdateAvailable(true);
              }
            });
          });
          // Periodically check for updates while admin stays open
          reg.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('Admin SW registration skipped:', err?.message || err);
        });

      unregListeners = () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      };
    }

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayChange = (ev) => setIsStandalone(Boolean(ev.matches));

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    mq?.addEventListener?.('change', onDisplayChange);

    return () => {
      document.title = prevTitle;
      added.forEach((el) => el.remove());
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      mq?.removeEventListener?.('change', onDisplayChange);
      unregListeners();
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
    const waiting = waitingWorkerRef.current;
    if (waiting) {
      waiting.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }, []);

  return {
    canPromptInstall: Boolean(deferredPrompt),
    isStandalone,
    isIos,
    updateAvailable,
    swRegistration,
    promptInstall,
    applyUpdate,
  };
}
