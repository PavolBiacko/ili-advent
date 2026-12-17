"use client";
import Link from "next/link";
import { useContext, useRef, useState } from "react";
import { COUPON_COLORS, pickTranslated } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";
import CouponTicket from "../CouponTicket";
import { CouponContext } from "./couponContext";
import type { EditorProps, ViewProps } from "./index";
import TranslatableInput from "./TranslatableInput";

/** How long the turned coupon stays, so it can be read before it flies off. */
const READ_MS = 2600;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sends a copy of the coupon in an arc to the top right, fading away. */
async function flyAway(card: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = card.getBoundingClientRect();
  // Inside the popup itself but outside its scrolling part, which would
  // otherwise cut the coupon off at the edge.
  const home = card.closest("dialog") ?? document.body;
  const outer = document.createElement("div");
  outer.className = "coupon-flying";
  outer.setAttribute("aria-hidden", "true");
  Object.assign(outer.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px" });
  const inner = outer.appendChild(document.createElement("div"));
  inner.appendChild(card.cloneNode(true));
  home.appendChild(outer);

  const dx = window.innerWidth - 50 - (from.left + from.width / 2);
  const dy = 40 - (from.top + from.height / 2);
  const duration = 1300;
  // Sideways it starts slowly, upwards it starts fast: together an arc.
  const sideways = outer.animate([{ transform: "none" }, { transform: `translateX(${dx}px)` }], {
    duration,
    easing: "cubic-bezier(0.6, 0, 0.9, 0.55)",
    fill: "forwards",
  });
  inner.animate(
    [{ transform: "none" }, { transform: `translateY(${dy}px) rotate(22deg) scale(0.16)` }],
    { duration, easing: "cubic-bezier(0.15, 0.6, 0.4, 1)", fill: "forwards" },
  );
  inner.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration, fill: "forwards" });
  await sideways.finished.catch(() => {});
  outer.remove();
}

export function CouponView({ block }: ViewProps<"coupon">) {
  const { lang, t } = useLanguage();
  const collector = useContext(CouponContext);
  const frontRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"back" | "front" | "flying" | "taken">(
    collector?.collected.includes(block.id) ? "taken" : "back",
  );
  const [failed, setFailed] = useState(false);

  const take = async () => {
    setFailed(false);
    setPhase("front");
    try {
      await Promise.all([collector?.collect(block.id), wait(READ_MS)]);
    } catch {
      setFailed(true);
      return;
    }
    const front = frontRef.current;
    if (!front) return; // the popup was closed meanwhile; it's saved
    setPhase("flying");
    await flyAway(front);
    setPhase("taken");
  };

  if (phase === "taken") {
    return (
      <div className="coupon-taken" role="status">
        <span className="coupon-taken-icon" aria-hidden="true">
          {block.icon}
        </span>
        <p>
          <strong>{pickTranslated(block.title, lang)}</strong>
          <br />✓ {t("coupon.taken")}
        </p>
        {collector && (
          <Link className="btn btn-small" href="/coupons">
            🎟️ {t("coupon.open")}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className={"coupon-scene is-" + phase}>
      <div className="coupon-flip">
        <button type="button" className="coupon-back" onClick={take} disabled={phase !== "back"}>
          <span className="coupon-back-heart" aria-hidden="true">
            ❤
          </span>
          <span className="coupon-back-title">{t("coupon.surprise")}</span>
          <span className="coupon-back-hint">{t("coupon.tap")}</span>
        </button>
        <div className="coupon-front" ref={frontRef} aria-hidden={phase === "back"}>
          <CouponTicket coupon={block} />
        </div>
      </div>
      {phase === "front" && (
        <span className="coupon-sparks" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} style={{ "--a": i * (360 / 14) + "deg" }}>
              {i % 2 ? "✦" : "❤"}
            </span>
          ))}
        </span>
      )}
      {failed && (
        <p className="coupon-failed" role="alert">
          {t("coupon.failed")}{" "}
          <button type="button" className="btn btn-small" onClick={take}>
            ↻ {t("coupon.retry")}
          </button>
        </p>
      )}
    </div>
  );
}

const ICONS = ["💆", "🍽️", "🎬", "☕", "🍦", "🍕", "🛁", "🌹", "💋", "🤗", "💃", "🛍️", "✈️", "😴", "🎁", "❤️"];

export function CouponEditor({ block, onChange }: EditorProps<"coupon">) {
  const { t } = useLanguage();
  return (
    <div className="coupon-editor">
      <CouponTicket coupon={block} />

      <div className="coupon-editor-field">
        <span className="coupon-editor-label">{t("admin.couponTitle")}</span>
        <TranslatableInput
          multiline={false}
          required
          value={block.title}
          onChange={(title) => onChange({ ...block, title })}
          placeholder={t("admin.couponTitlePlaceholder")}
        />
      </div>
      <div className="coupon-editor-field">
        <span className="coupon-editor-label">{t("admin.couponNote")}</span>
        <TranslatableInput
          multiline={false}
          value={block.note}
          onChange={(note) => onChange({ ...block, note })}
          placeholder={t("admin.couponNotePlaceholder")}
        />
      </div>

      <div className="coupon-editor-field">
        <span className="coupon-editor-label">{t("admin.couponIcon")}</span>
        <div className="emoji-row" role="group" aria-label={t("admin.couponIcon")}>
          {ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              className={"emoji-btn" + (icon === block.icon ? " active" : "")}
              aria-pressed={icon === block.icon}
              onClick={() => onChange({ ...block, icon })}
            >
              {icon}
            </button>
          ))}
        </div>
        <label className="coupon-own-icon">
          {t("admin.couponOwnIcon")}
          <input
            className="field"
            value={block.icon}
            maxLength={12}
            onChange={(e) => onChange({ ...block, icon: e.target.value })}
          />
        </label>
      </div>

      <div className="coupon-editor-field">
        <span className="coupon-editor-label">{t("admin.couponColor")}</span>
        <div className="coupon-colors" role="group" aria-label={t("admin.couponColor")}>
          {COUPON_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              className={"coupon-color coupon-" + color + (color === block.color ? " active" : "")}
              aria-pressed={color === block.color}
              aria-label={t("admin.couponColors." + color)}
              title={t("admin.couponColors." + color)}
              onClick={() => onChange({ ...block, color })}
            />
          ))}
        </div>
      </div>
      <p className="hint">{t("admin.translateHint")}</p>
    </div>
  );
}
