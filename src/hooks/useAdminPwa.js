import { useEffect, useState, useCallback, useRef } from 'react';

const ADMIN_META_UPDATES = [
  { selector: 'link[rel="manifest"]', attr: 'href', value: '/admin-manifest.webmanifest' },
  { selector: 'link[rel="apple-touch-icon"]', attr: 'href', value: '/images/admin-apple-touch-icon.png' },
  { selector: 'meta[name="theme-color"]', attr: 'content', value: '#1F1715' },
  { selector: 'meta[name="apple-mobile-web-app-status-bar-style"]', attr: 'content', value: 'black-translucent' },
  { selector: 'meta[name="apple-mobile-web-app-title"]', attr: 'content', value: 'Chill-In Admin' },
];

/**
 * Cleanly swaps <head> manifest & icons to the Chill-In Admin PWA ONLY on /admin* routes
 * (avoiding duplicate <link rel="manifest"> tags!) and registers /admin/sw.js (scope: /admin/).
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
    const snapshots = ADMIN_META_UPDATES.map((spec) => {
      const el = document.head.querySelector(spec.selector);
      if (el) {
        const prev = el.getAttribute(spec.attr);
        el.setAttribute(spec.attr, spec.value);
        return { el, attr: spec.attr, prev, created: false };
      }
      const tag = spec.selector.startsWith('link') ? 'link' : 'meta';
      const createdEl = document.createElement(tag);
      const match = spec.selector.match(/\[(rel|name)="([^"]+)"\]/);
      if (match) createdEl.setAttribute(match[1], match[2]);
      createdEl.setAttribute(spec.attr, spec.value);
      document.head.appendChild(createdEl);
      return { el: createdEl, attr: spec.attr, prev: null, created: true };
    });

    const prevTitle = document.title;
    document.title = 'Chill-In Admin';

    let unregListeners = () => {};
    const canRegisterSw =
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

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
      for (const s of snapshots) {
        if (s.created) s.el.remove();
        else if (s.prev !== null) s.el.setAttribute(s.attr, s.prev);
      }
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
