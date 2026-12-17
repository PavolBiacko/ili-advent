"use client";
import { pickTranslated, type CouponBlock } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";

/** The front of a coupon. Used in the gift, on the coupons page and in admin. */
export default function CouponTicket({ coupon, day }: { coupon: CouponBlock; day?: number }) {
  const { lang, t } = useLanguage();
  const note = pickTranslated(coupon.note, lang);
  return (
    <div className={"coupon coupon-" + coupon.color}>
      <div className="coupon-stub" aria-hidden="true">
        {coupon.icon}
      </div>
      <div className="coupon-text">
        <span className="coupon-label">
          ✦ {t("coupon.label")} ✦{day !== undefined && " " + t("coupon.fromDay", { n: day })}
        </span>
        <strong className="coupon-title">{pickTranslated(coupon.title, lang) || t("coupon.untitled")}</strong>
        {note && <span className="coupon-note">{note}</span>}
      </div>
    </div>
  );
}
