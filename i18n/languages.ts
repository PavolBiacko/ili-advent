import type { Lang } from "@/lib/blocks";
import en, { type Strings } from "./translations/en";
import sk from "./translations/sk";
import tr from "./translations/tr";

// To add a language: add translations/<code>.ts (copy en.ts) and register
// it here. Order here sets the switcher's display order.
export const TRANSLATIONS: Record<Lang, Strings> = { tr, en, sk };
export const LANGUAGE_CODES = Object.keys(TRANSLATIONS) as Lang[];
export const DEFAULT_LANG: Lang = "en";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && value in TRANSLATIONS;
}

/** Picks a language from the saved cookie, else the browser's Accept-Language. */
export function resolveLang(cookieValue: string | undefined, acceptLanguage: string | null): Lang {
  if (isLang(cookieValue)) return cookieValue;
  for (const part of String(acceptLanguage || "").split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return DEFAULT_LANG;
}
