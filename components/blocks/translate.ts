"use client";
// Asks the server (DeepL) for translations, and fills in every language
// the admin left empty before a day is saved.
import {
  LANGS,
  missingLangs,
  translatedFields,
  withTranslated,
  type DayData,
  type Lang,
  type Translated,
} from "@/lib/blocks";

/** Translates `text` from `from` into the languages in `to`. */
export async function translateText(from: Lang, text: string, to: Lang[]): Promise<Partial<Translated>> {
  const res = await fetch("/api/admin/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from, text, to }),
  });
  if (!res.ok) throw new Error("Translation failed");
  return (await res.json()) as Partial<Translated>;
}

/** Adds translations only where there is no text yet. */
export function fillEmpty(value: Translated, translated: Partial<Translated>): Translated {
  const next = { ...value };
  for (const l of missingLangs(value)) next[l] = translated[l] || "";
  return next;
}

/**
 * Fills the empty languages of every text in the day, translating from
 * `prefer` when it is written, otherwise from the first language that is.
 * Languages the admin wrote are never overwritten.
 */
export async function fillMissingTranslations(dayData: DayData, prefer: Lang): Promise<DayData> {
  const blocks = await Promise.all(
    dayData.blocks.map(async (block) => {
      let next = block;
      for (const field of translatedFields(block)) {
        const missing = missingLangs(field.value);
        if (missing.length === 0 || missing.length === LANGS.length) continue;
        const from = field.value[prefer]?.trim() ? prefer : LANGS.find((l) => field.value[l]?.trim())!;
        const translated = await translateText(from, field.value[from], missing);
        next = withTranslated(next, field.key, fillEmpty(field.value, translated));
      }
      return next;
    }),
  );
  return { ...dayData, blocks };
}
