"use client";
// The popup that shows a day's gift. Used by the calendar and by the
// admin preview.
import { useEffect, useRef } from "react";
import { filledBlocks, type DayData } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";
import { BlockView } from "./blocks";
import { CouponContext } from "./blocks/couponContext";

const CONFETTI = Array.from({ length: 18 }, (_, i) => i);

export type GiftStatus = "loading" | "ready" | "error";

interface GiftDialogProps {
  day: number;
  status: GiftStatus;
  data?: DayData;
  message?: string;
  onClose: () => void;
  onRetry?: () => void;
  /** Saves a coupon as collected. Left out in the admin preview. */
  onCollectCoupon?: (id: string) => Promise<void>;
}

export default function GiftDialog({ day, status, data, message, onClose, onRetry, onCollectCoupon }: GiftDialogProps) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);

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
          <CouponContext
            value={onCollectCoupon ? { collected: data?.collected ?? [], collect: onCollectCoupon } : null}
          >
            {blocks.map((block, i) => (
              <div className="gift-part" key={block.id} style={{ "--i": i }}>
                <BlockView block={block} />
              </div>
            ))}
          </CouponContext>
        </div>
      </div>
    </dialog>
  );
}
