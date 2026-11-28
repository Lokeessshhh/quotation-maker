'use client';

import React from 'react';
import { useI18nStore, Language } from '@/store/useI18nStore';

export default function LanguagePickerModal() {
  const { hasChosenLanguage, setLanguage, t } = useI18nStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  if (hasChosenLanguage || (typeof window !== 'undefined' && localStorage.getItem('app_language'))) {
    return null;
  }

  const languages: { code: Language; label: string; sub: string }[] = [
    { code: 'en', label: 'English', sub: 'English language' },
    { code: 'hinglish', label: 'Hinglish', sub: 'Hindi in English letters' },
    { code: 'hi', label: 'हिन्दी', sub: 'Hindi language' },
    { code: 'mr', label: 'मराठी', sub: 'Marathi language' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
      className="fixed inset-0 z-50 bg-[rgba(42,32,24,0.6)] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-surface rounded-3xl p-6 w-full max-w-[360px] border border-border-warm shadow-warm-lg text-center space-y-5">
        <div>
          <h2 id="lang-modal-title" className="text-xl font-bold text-ink">
            Choose Language / भाषा चुनें
          </h2>
          <p className="text-xs text-ink-muted mt-1">{t('common.select_language_subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              aria-label={`Select ${l.label} (${l.sub})`}
              className="w-full flex items-center justify-between p-4 rounded-2xl border-2 border-border-warm hover:border-primary hover:bg-surface-2 pressable-btn transition min-h-[56px] text-left"
            >
              <div>
                <span className="text-base font-bold text-ink block">{l.label}</span>
                <span className="text-[11px] text-ink-muted">{l.sub}</span>
              </div>
              <span className="text-primary font-bold text-sm" aria-hidden="true">→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
