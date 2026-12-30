import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA Service Worker in production only (keeps dev preview free of stale caches & HMR socket errors)
if (import.meta.env.PROD) {
  if ('serviceWorker' in navigator) {
    let reloading = false;
    const hadController = Boolean(navigator.serviceWorker.controller);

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
      console.log('MedicStrong: Offline study cache initialized successfully');
    }
  });
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(regs => {
    regs.forEach(reg => {
      if (reg.active?.scriptURL.includes('dev-sw.js')) {
        reg.unregister().catch(() => {});
      }
    });
  }).catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
