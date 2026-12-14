"use client";
// Ported from ili-birthday: flag buttons with a sliding highlight.
import { useLayoutEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/blocks";
import { LANGUAGE_CODES, TRANSLATIONS } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageContext";

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Partial<Record<Lang, HTMLButtonElement | null>>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const btn = btnRefs.current[lang];
    const container = containerRef.current;
    if (!btn || !container) return;
    const containerRect = container.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setIndicator({ left: btnRect.left - containerRect.left, width: btnRect.width });
  }, [lang]);

  return (
    <div className="lang-switch" role="group" aria-label="Language" ref={containerRef}>
      {indicator && (
        <div
          className="lang-switch-indicator"
          style={{ transform: "translateX(" + indicator.left + "px)", width: indicator.width + "px" }}
        />
      )}
      {LANGUAGE_CODES.map((code) => (
        <button
          key={code}
          type="button"
          ref={(el) => {
            btnRefs.current[code] = el;
          }}
          className={"lang-switch-btn" + (code === lang ? " active" : "")}
          aria-pressed={code === lang}
          onClick={() => setLang(code)}
        >
          <span className="lang-switch-flag" aria-hidden="true">
            {TRANSLATIONS[code].flag}
          </span>
          {TRANSLATIONS[code].label}
        </button>
      ))}
    </div>
  );
}
