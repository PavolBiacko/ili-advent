"use client";
// Admin field for text in three languages, with a DeepL "Translate" button
// that fills the empty languages from the one you're looking at. Languages
// that already have text are never overwritten.
// After a save attempt it marks a missing required text or missing languages.
import { useContext, useEffect, useRef, useState } from "react";
import { fieldProblem, LANGS, missingLangs, type Lang, type Translated } from "@/lib/blocks";
import { TRANSLATIONS } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageContext";
import { ShowProblemsContext } from "./problems";
import { fillEmpty, translateText } from "./translate";

/** Quick emoji buttons above the big text field. */
const EMOJIS = ["❤️", "💕", "😘", "🥰", "😍", "🎄", "🎁", "⭐", "❄️", "☃️", "🔥", "🥹"];

interface TranslatableInputProps {
  value: Translated;
  onChange: (value: Translated) => void;
  multiline?: boolean;
  placeholder?: string;
  /** Must be written (in at least one language, the rest get translated). */
  required?: boolean;
  /** Show the emoji buttons (only for the multi-line field). */
  emojis?: boolean;
}

export default function TranslatableInput({
  value,
  onChange,
  multiline = true,
  placeholder,
  required = false,
  emojis = false,
}: TranslatableInputProps) {
  const { lang, t } = useLanguage();
  const [active, setActive] = useState<Lang>(lang);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const current = value?.[active] || "";
  const problem = useContext(ShowProblemsContext) ? fieldProblem(value, required) : null;
  const missing = problem ? missingLangs(value) : [];

  // Languages the button would fill.
  const empty = missingLangs(value).filter((l) => l !== active);
  // The text may be edited while the translation is on its way, so the
  // result goes into whatever is still empty by then.
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });

  const translate = async () => {
    setBusy(true);
    setError("");
    try {
      const translated = await translateText(active, current, empty);
      latest.current.onChange(fillEmpty(latest.current.value, translated));
    } catch {
      setError(t("admin.translateError"));
    } finally {
      setBusy(false);
    }
  };

  // Puts the emoji where the cursor is (or over the selected text) in the
  // language being edited, and keeps typing right after it.
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const insertEmoji = (emoji: string) => {
    const area = areaRef.current;
    const start = area?.selectionStart ?? current.length;
    const end = area?.selectionEnd ?? start;
    onChange({ ...value, [active]: current.slice(0, start) + emoji + current.slice(end) });
    const caret = start + emoji.length;
    requestAnimationFrame(() => {
      area?.focus();
      area?.setSelectionRange(caret, caret);
    });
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
          disabled={busy || !current.trim() || empty.length === 0}
          title={empty.length === 0 ? t("admin.allTranslated") : undefined}
        >
          {busy ? t("admin.translating") : "✨ " + t("admin.translateFrom", { lang: TRANSLATIONS[active].label })}
        </button>
      </div>
      {multiline ? (
        <>
          {emojis && (
            <div className="emoji-row" role="group" aria-label={t("admin.insertEmoji")}>
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className="emoji-btn"
                  // Keep the cursor in the text field.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insertEmoji(emoji)}
                  aria-label={t("admin.insertEmoji") + " " + emoji}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
          <textarea
            ref={areaRef}
            className={"field field-area" + (problem ? " field-invalid" : "")}
            value={current}
            required={required}
            aria-invalid={Boolean(problem)}
            placeholder={placeholder}
            rows={6}
            onChange={onFieldChange}
          />
        </>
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
