"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

const storageKey = "portfolio-language";
type Language = "en" | "es";
let currentLanguage: Language = "en";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const notify = () => listeners.forEach((listener) => listener());
const LanguageContext = createContext({ language: "en" as Language, t: (en: string, es: string) => en, toggleLanguage: () => {} });

export function useLanguage() {
  return useContext(LanguageContext);
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribe, () => currentLanguage, () => "en" as Language);

  useEffect(() => {
    const restore = () => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved === "en" || saved === "es") {
          currentLanguage = saved;
          notify();
        }
      } catch { /* The switch also works when storage is unavailable. */ }
    };
    restore();
    window.addEventListener("storage", restore);
    return () => window.removeEventListener("storage", restore);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    currentLanguage = language === "en" ? "es" : "en";
    try { localStorage.setItem(storageKey, currentLanguage); } catch { /* Optional persistence. */ }
    notify();
  };
  const t = (en: string, es: string) => language === "es" ? es : en;

  return (
    <LanguageContext.Provider value={{ language, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
