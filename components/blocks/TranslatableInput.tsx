"use client";
// Admin field for text in three languages, with a DeepL "Translate" button
// that fills the other two languages from the one you're looking at.
import { useState } from "react";
import { LANGS, type Lang, type Translated } from "@/lib/blocks";
import { TRANSLATIONS } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageContext";

interface TranslatableInputProps {
  value: Translated;
  onChange: (value: Translated) => void;
  multiline?: boolean;
  placeholder?: string;
}

export default function TranslatableInput({
  value,
  onChange,
  multiline = true,
  placeholder,
}: TranslatableInputProps) {
  const { lang, t } = useLanguage();
  const [active, setActive] = useState<Lang>(lang);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const current = value?.[active] || "";

  const translate = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: active, text: current }),
      });
      if (!res.ok) throw new Error();
      const translated = (await res.json()) as Partial<Translated>;
      onChange({ ...value, ...translated, [active]: current });
    } catch {
      setError(t("admin.translateError"));
    } finally {
      setBusy(false);
    }
  };

  const onFieldChange = (e: { target: { value: string } }) => onChange({ ...value, [active]: e.target.value });

  return (
    <div className="tr-input">
      <div className="tr-tabs" role="tablist">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={l === active}
            className={"tr-tab" + (l === active ? " active" : "") + (value?.[l]?.trim() ? " has-text" : "")}
            onClick={() => setActive(l)}
          >
            <span aria-hidden="true">{TRANSLATIONS[l].flag}</span> {TRANSLATIONS[l].label}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-small btn-ghost tr-translate"
          onClick={translate}
          disabled={busy || !current.trim()}
        >
          {busy ? t("admin.translating") : "✨ " + t("admin.translateFrom", { lang: TRANSLATIONS[active].label })}
        </button>
      </div>
      {multiline ? (
        <textarea
          className="field field-area"
          value={current}
          placeholder={placeholder}
          rows={6}
          onChange={onFieldChange}
        />
      ) : (
        <input className="field" value={current} placeholder={placeholder} onChange={onFieldChange} />
      )}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
