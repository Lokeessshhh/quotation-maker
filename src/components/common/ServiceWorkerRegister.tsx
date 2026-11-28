'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      // Register service worker in both development and production when sw.js exists
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[PWA] Service worker registered with scope:', registration.scope);
        })
        .catch((err) => {
          // Normal during local dev if sw.js is disabled
          console.debug('[PWA] Service worker registration note:', err?.message || err);
        });
    }
  }, []);

  return null;
}
