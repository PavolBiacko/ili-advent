"use client";
import { pickTranslated } from "@/lib/blocks.js";
import { useLanguage } from "@/i18n/LanguageContext.jsx";
import TranslatableInput from "./TranslatableInput.jsx";

export function TextView({ block }) {
  const { lang } = useLanguage();
  const text = pickTranslated(block.text, lang);
  return (
    <div className="gift-letter">
      <span className="gift-letter-seal" aria-hidden="true">❤</span>
      <p>{text}</p>
    </div>
  );
}

export function TextEditor({ block, onChange }) {
  const { t } = useLanguage();
  return (
    <>
      <TranslatableInput
        value={block.text}
        onChange={(text) => onChange({ ...block, text })}
        placeholder={t("admin.textPlaceholder")}
      />
      <p className="hint">{t("admin.translateHint")}</p>
    </>
  );
}
