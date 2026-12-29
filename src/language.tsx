import React, { createContext, useContext, useEffect, useState } from 'react';

const Language = createContext({ ru: true, select: (_ru: boolean) => {} });
export const useRussian = () => useContext(Language).ru;

export function LanguageProvider({ children }: React.PropsWithChildren) {
  const [ru, select] = useState(() => {
    try { return localStorage.getItem('chadcode_language') !== 'en'; }
    catch { return true; }
  });
  useEffect(() => {
    const lang = ru ? 'ru' : 'en';
    document.documentElement.lang = lang;
    document.title = ru ? 'ChadCode — Симулятор кибербезопасности' : 'ChadCode — Sovereign Terminal Interface';
    try { localStorage.setItem('chadcode_language', lang); }
    catch { /* The in-memory preference still works without storage. */ }
  }, [ru]);
  return <Language.Provider value={{ ru, select }}>{children}</Language.Provider>;
}

export function LanguageSwitch() {
  const { ru, select } = useContext(Language);
  return (
    <div className="language-switch" role="group" aria-label={ru ? 'Язык' : 'Language'}>
      {(['ru', 'en'] as const).map(lang => (
        <button key={lang} type="button" lang={lang}
          aria-label={lang === 'ru' ? 'Русский' : 'English'}
          aria-pressed={ru === (lang === 'ru')}
          onClick={() => select(lang === 'ru')}>
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
