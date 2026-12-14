"use client";
// Same approach as ili-birthday, but the choice is saved in a cookie so the
// server can render the right language straight away (no flicker).
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/blocks";
import { LANG_COOKIE } from "@/lib/config";
import { interpolate } from "./interpolate";
import { isLang, TRANSLATIONS } from "./languages";
import type { Strings } from "./translations/en";

interface LanguageValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  strings: Strings;
  /** t("calendar.dayAria", { n: 3 }) -> "Day 3" */
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** A date as "15 December" in the current language, Turkey time. */
  formatDate: (ms: number) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].title;
  }, [lang]);

  const value = useMemo<LanguageValue>(() => {
    const strings = TRANSLATIONS[lang];
    const setLang = (next: Lang) => {
      if (!isLang(next)) return;
      setLangState(next);
      document.cookie = LANG_COOKIE + "=" + next + "; path=/; max-age=31536000; samesite=lax";
    };
    const t = (key: string, vars?: Record<string, string | number>) => {
      const str = key
        .split(".")
        .reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], strings);
      return interpolate(typeof str === "string" ? str : key, vars);
    };
    const formatDate = (ms: number) =>
      new Intl.DateTimeFormat(strings.locale, {
        day: "numeric",
        month: "long",
        timeZone: "Europe/Istanbul",
      }).format(ms);
    return { lang, setLang, strings, t, formatDate };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
