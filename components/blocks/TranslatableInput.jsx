"use client";
// Admin field for text in three languages, with a DeepL "Translate" button
// that fills the other two languages from the one you're looking at.
import { useState } from "react";
import { LANGS } from "@/lib/blocks.js";
import { TRANSLATIONS } from "@/i18n/languages.js";
import { useLanguage } from "@/i18n/LanguageContext.jsx";

export default function TranslatableInput({ value, onChange, multiline = true, placeholder }) {
  const { lang, t } = useLanguage();
  const [active, setActive] = useState(lang);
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
      const translated = await res.json();
      onChange({ ...value, ...translated, [active]: current });
    } catch {
      setError(t("admin.translateError"));
    } finally {
      setBusy(false);
    }
  };

  const Field = multiline ? "textarea" : "input";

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
      <Field
        className={multiline ? "field field-area" : "field"}
        value={current}
        placeholder={placeholder}
        rows={multiline ? 6 : undefined}
        onChange={(e) => onChange({ ...value, [active]: e.target.value })}
      />
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
