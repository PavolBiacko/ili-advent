import en from "./translations/en.js";
import sk from "./translations/sk.js";
import tr from "./translations/tr.js";

// To add a language: add translations/<code>.js (copy en.js) and register
// it here. Order here sets the switcher's display order.
export const TRANSLATIONS = { tr, en, sk };
export const LANGUAGE_CODES = Object.keys(TRANSLATIONS);
export const DEFAULT_LANG = "en";

/** Picks a language from the saved cookie, else the browser's Accept-Language. */
export function resolveLang(cookieValue, acceptLanguage) {
  if (cookieValue && TRANSLATIONS[cookieValue]) return cookieValue;
  for (const part of String(acceptLanguage || "").split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (TRANSLATIONS[code]) return code;
  }
  return DEFAULT_LANG;
}
