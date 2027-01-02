import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Purge any legacy API caches left by older service workers
if (typeof window !== 'undefined' && 'caches' in window) {
  window.caches
    .keys()
    .then(keys =>
      Promise.all(
        keys
          .filter(k => /api|subjects|topics/i.test(k))
          .map(k => window.caches.delete(k))
      )
    )
    .catch(() => {});
}

// Register PWA Service Worker in production only (keeps dev preview free of stale caches & HMR socket errors)
if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.PROD) {
  if ('serviceWorker' in navigator) {
    let reloading = false;
    const hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker
      .getRegistrations()
      .then(regs => {
        regs.forEach(reg => {
          if (reg.scope.includes('/MedicStrong-2.0')) {
            reg.unregister().catch(() => {});
          } else {
            reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {});

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloading) {
        reloading = true;
        window.location.reload();
      }
    });
  }

  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      registration.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration.update().catch(() => {});
        }
      });
    },
    onNeedRefresh() {
      updateSW(true);
    },
    onOfflineReady() {
      console.log('MedicStrong: App shell ready');
    }
  });
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(regs => {
    regs.forEach(reg => {
      reg.unregister().catch(() => {});
    });
  }).catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
