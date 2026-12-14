"use client";
// Admin field for text in three languages, with a DeepL "Translate" button
// that fills the other two languages from the one you're looking at.
// After a save attempt it marks a missing required text or missing languages.
import { useContext, useState } from "react";
import { fieldProblem, LANGS, missingLangs, type Lang, type Translated } from "@/lib/blocks";
import { TRANSLATIONS } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageContext";
import { ShowProblemsContext } from "./problems";
import { translateText } from "./translate";

interface TranslatableInputProps {
  value: Translated;
  onChange: (value: Translated) => void;
  multiline?: boolean;
  placeholder?: string;
  /** Must be written (in at least one language, the rest get translated). */
  required?: boolean;
}

export default function TranslatableInput({
  value,
  onChange,
  multiline = true,
  placeholder,
  required = false,
}: TranslatableInputProps) {
  const { lang, t } = useLanguage();
  const [active, setActive] = useState<Lang>(lang);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const current = value?.[active] || "";
  const problem = useContext(ShowProblemsContext) ? fieldProblem(value, required) : null;
  const missing = problem ? missingLangs(value) : [];

  const translate = async () => {
    setBusy(true);
    setError("");
    try {
      const translated = await translateText(active, current);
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
            className={
              "tr-tab" +
              (l === active ? " active" : "") +
              (value?.[l]?.trim() ? " has-text" : "") +
              (missing.includes(l) ? " missing" : "")
            }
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
          className={"field field-area" + (problem ? " field-invalid" : "")}
          value={current}
          required={required}
          aria-invalid={Boolean(problem)}
          placeholder={placeholder}
          rows={6}
          onChange={onFieldChange}
        />
      ) : (
        <input
          className={"field" + (problem ? " field-invalid" : "")}
          value={current}
          placeholder={placeholder}
          required={required}
          aria-invalid={Boolean(problem)}
          onChange={onFieldChange}
        />
      )}
      {problem && (
        <p className="form-error">
          {problem === "empty"
            ? t("admin.fieldRequired")
            : t("admin.fieldMissing", { langs: missing.map((l) => TRANSLATIONS[l].label).join(", ") })}
        </p>
      )}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
