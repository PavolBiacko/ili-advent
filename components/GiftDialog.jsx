"use client";
// The popup that shows a day's gift. Used by the calendar and by the
// admin preview.
import { useEffect, useRef } from "react";
import { filledBlocks } from "@/lib/blocks.js";
import { useLanguage } from "@/i18n/LanguageContext.jsx";
import { BLOCK_COMPONENTS } from "./blocks/index.js";

const CONFETTI = Array.from({ length: 18 }, (_, i) => i);

export default function GiftDialog({ day, status, data, message, onClose, onRetry }) {
  const { t } = useLanguage();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const blocks = status === "ready" ? filledBlocks(data) : [];

  return (
    <dialog
      ref={ref}
      className="gift-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Clicking the dark backdrop closes it.
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="gift-dialog-title"
    >
      <div className="gift-card">
        <div className="confetti" aria-hidden="true">
          {CONFETTI.map((i) => (
            <span key={i} style={{ "--i": i }}>{i % 3 === 0 ? "❤" : i % 3 === 1 ? "✦" : "❄"}</span>
          ))}
        </div>

        <button type="button" className="gift-close" onClick={onClose} aria-label={t("gift.close")}>
          ×
        </button>

        <header className="gift-card-header">
          <span className="gift-card-ornament" aria-hidden="true">✦ ❄ ✦</span>
          <h2 id="gift-dialog-title" className="script-title">
            {t("gift.dayTitle", { n: day })}
          </h2>
        </header>

        <div className="gift-card-body">
          {status === "loading" && (
            <p className="gift-status">
              <span className="spinner" /> {t("gift.loading")}
            </p>
          )}
          {status === "error" && (
            <div className="gift-status">
              <p>{message || t("gift.error")}</p>
              {onRetry && (
                <button type="button" className="btn btn-small" onClick={onRetry}>
                  ↻
                </button>
              )}
            </div>
          )}
          {status === "ready" && blocks.length === 0 && <p className="gift-status">{t("gift.empty")}</p>}
          {blocks.map((block, i) => {
            const { View } = BLOCK_COMPONENTS[block.type];
            return (
              <div className="gift-part" key={block.id} style={{ "--i": i }}>
                <View block={block} />
              </div>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
