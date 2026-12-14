"use client";
import { pickTranslated } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";
import type { EditorProps, ViewProps } from "./index";
import TranslatableInput from "./TranslatableInput";

export function TextView({ block }: ViewProps<"text">) {
  const { lang } = useLanguage();
  const text = pickTranslated(block.text, lang);
  return (
    <div className="gift-letter">
      <span className="gift-letter-seal" aria-hidden="true">❤</span>
      <p>{text}</p>
    </div>
  );
}

export function TextEditor({ block, onChange }: EditorProps<"text">) {
  const { t } = useLanguage();
  return (
    <>
      <TranslatableInput
        value={block.text}
        onChange={(text) => onChange({ ...block, text })}
        placeholder={t("admin.textPlaceholder")}
        required
        emojis
      />
      <p className="hint">{t("admin.translateHint")}</p>
    </>
  );
}
