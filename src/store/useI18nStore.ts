import { create } from 'zustand';
import en from '@/i18n/en.json';
import hinglish from '@/i18n/hinglish.json';
import hi from '@/i18n/hi.json';
import mr from '@/i18n/mr.json';

export type Language = 'en' | 'hinglish' | 'hi' | 'mr';

export const translations: Record<Language, typeof en> = {
  en,
  hinglish: hinglish as typeof en,
  hi: hi as typeof en,
  mr: mr as typeof en,
};

export function getTranslation(lang: Language, keyPath: string, params?: Record<string, string | number>): string {
  const dict = translations[lang] || translations.en;
  const parts = keyPath.split('.');
  let current: any = dict;
  for (const p of parts) {
    if (current && typeof current === 'object' && p in current) {
      current = current[p];
    } else {
      return keyPath;
    }
  }
  let str = typeof current === 'string' ? current : keyPath;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return str;
}

interface I18nState {
  language: Language;
  hasChosenLanguage: boolean;
  setLanguage: (lang: Language) => void;
  t: (path: string, params?: Record<string, string | number>) => string;
}

export const useI18nStore = create<I18nState>((set, get) => {
  // Read saved language from localStorage if available
  let initialLang: Language = 'en';
  let hasChosen = false;

  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('app_language') as Language;
    if (saved && ['en', 'hinglish', 'hi', 'mr'].includes(saved)) {
      initialLang = saved;
      hasChosen = true;
    }
    setTimeout(() => {
      (window as any).__setAppLanguage = (lang: Language) => {
        useI18nStore.getState().setLanguage(lang);
      };
    }, 0);
  }

  return {
    language: initialLang,
    hasChosenLanguage: hasChosen,

    setLanguage: (lang: Language) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('app_language', lang);
      }
      set({ language: lang, hasChosenLanguage: true });
    },

    t: (keyPath: string, params?: Record<string, string | number>) => {
      const lang = get().language;
      return getTranslation(lang, keyPath, params);
    },
  };
});
