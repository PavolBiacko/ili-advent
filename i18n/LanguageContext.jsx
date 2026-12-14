"use client";
// Same approach as ili-birthday, but the choice is saved in a cookie so the
// server can render the right language straight away (no flicker).
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { LANG_COOKIE } from "@/lib/config.js";
import { interpolate } from "./interpolate.js";
import { TRANSLATIONS } from "./languages.js";

const LanguageContext = createContext(null);

export function LanguageProvider({ initialLang, children }) {
  const [lang, setLangState] = useState(initialLang);

  const setLang = (next) => {
    if (!TRANSLATIONS[next]) return;
    setLangState(next);
    document.cookie = LANG_COOKIE + "=" + next + "; path=/; max-age=31536000; samesite=lax";
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].title;
  }, [lang]);

  const value = useMemo(() => {
    const strings = TRANSLATIONS[lang];
    // t("calendar.dayAria", { n: 3 }) -> "Day 3"
    const t = (key, vars) => {
      const str = key.split(".").reduce((o, k) => o?.[k], strings);
      return interpolate(str ?? key, vars);
    };
    const formatDate = (ms) =>
      new Intl.DateTimeFormat(strings.locale, {
        day: "numeric",
        month: "long",
        timeZone: "Europe/Istanbul",
      }).format(ms);
    return { lang, setLang, strings, t, formatDate };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
