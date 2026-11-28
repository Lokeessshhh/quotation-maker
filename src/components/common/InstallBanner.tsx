'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function InstallBanner() {
  const { t } = useI18nStore();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [showIosBanner, setShowIosBanner] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Check if already running in standalone mode (already installed)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      return;
    }

    // 2. Android / Chromium beforeinstallprompt handler
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const dismissed = localStorage.getItem('pwa_install_dismissed') === 'true';
      if (!dismissed) {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
        setShowAndroidBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 3. iOS Safari detection
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const isSafari =
      /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
    const iosDismissed = localStorage.getItem('pwa_ios_dismissed') === 'true';

    if (isIOS && isSafari && !iosDismissed) {
      setShowIosBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setShowAndroidBanner(false);
      }
    } catch (err) {
      console.warn('Install prompt error:', err);
    } finally {
      setDeferredPrompt(null);
    }
  };

  const handleDismissAndroid = () => {
    localStorage.setItem('pwa_install_dismissed', 'true');
    setShowAndroidBanner(false);
  };

  const handleDismissIos = () => {
    localStorage.setItem('pwa_ios_dismissed', 'true');
    setShowIosBanner(false);
  };

  if (showAndroidBanner) {
    return (
      <div
        id="pwa-install-banner-android"
        className="bg-surface border border-border-warm rounded-3xl p-3.5 shadow-warm space-y-2.5 text-ink"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
              <Download className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-ink leading-snug">{t('install.android_title')}</h4>
              <p className="text-[11px] text-ink-muted leading-relaxed mt-0.5">{t('install.android_desc')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismissAndroid}
            className="p-1 text-ink-muted hover:text-ink rounded-full pressable-btn shrink-0"
            aria-label={t('install.dismiss')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex justify-end pt-0.5">
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-4 py-1.5 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink text-xs font-bold rounded-full shadow-sm pressable-btn"
          >
            {t('install.android_btn')}
          </button>
        </div>
      </div>
    );
  }

  if (showIosBanner) {
    return (
      <div
        id="pwa-install-banner-ios"
        className="bg-surface border border-border-warm rounded-3xl p-3.5 shadow-warm space-y-2 text-ink"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
              <Download className="w-4 h-4 text-primary" />
            </div>
            <h4 className="text-xs font-bold text-ink leading-snug">{t('install.ios_title')}</h4>
          </div>
          <button
            type="button"
            onClick={handleDismissIos}
            className="p-1 text-ink-muted hover:text-ink rounded-full pressable-btn shrink-0"
            aria-label={t('install.dismiss')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-surface-2/60 rounded-2xl p-2.5 space-y-1.5 text-[11px] text-ink-muted leading-relaxed">
          <div className="flex items-start gap-2">
            <Share className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
            <span>{t('install.ios_step1')}</span>
          </div>
          <div className="flex items-start gap-2">
            <PlusSquare className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
            <span>{t('install.ios_step2')}</span>
          </div>
        </div>

        <div className="text-right pt-0.5">
          <button
            type="button"
            onClick={handleDismissIos}
            className="px-3.5 py-1.5 bg-surface-2 border border-border-warm text-ink text-xs font-semibold rounded-full pressable-btn"
          >
            {t('install.ios_btn')}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
