"use client";
// All the coupons Ili has collected. She redeems them here; the admin sees
// which ones are used, which still wait in their gift, and can give a used
// one back.
import { useState } from "react";
import { pickTranslated } from "@/lib/blocks";
import { sendCouponAction, type CouponItem } from "@/lib/coupons";
import { useLanguage } from "@/i18n/LanguageContext";
import BackTopbar from "./BackTopbar";
import ConfirmDialog from "./ConfirmDialog";
import CouponTicket from "./CouponTicket";

const keyOf = (item: CouponItem) => item.day + "-" + item.coupon.id;

/** Ready to use first, then those still in a gift, used ones last. */
const rank = (item: CouponItem) => (item.redeemedAt ? 2 : item.collectedAt ? 0 : 1);

export default function CouponsPage({ initialItems, isAdmin }: { initialItems: CouponItem[]; isAdmin: boolean }) {
  const { lang, t, formatDate } = useLanguage();
  const [items, setItems] = useState(() => [...initialItems].sort((a, b) => rank(a) - rank(b) || a.day - b.day));
  const [asking, setAsking] = useState<CouponItem | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [justUsed, setJustUsed] = useState<string | null>(null); // plays the stamp animation
  const [failed, setFailed] = useState(false);

  const change = async (item: CouponItem) => {
    const key = keyOf(item);
    setAsking(null);
    setBusy(key);
    setFailed(false);
    try {
      const state = await sendCouponAction(isAdmin ? "restore" : "redeem", item.day, item.coupon.id);
      const redeemedAt = state?.redeemedAt ?? null;
      setItems((all) => all.map((i) => (keyOf(i) === key ? { ...i, redeemedAt } : i)));
      setJustUsed(redeemedAt ? key : null);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  const title = asking ? pickTranslated(asking.coupon.title, lang) : "";
  return (
    <main className="admin-page coupons-page">
      <BackTopbar />
      <h1 className="script-title page-title">{t(isAdmin ? "coupon.adminPageTitle" : "coupon.pageTitle")}</h1>
      <p className="admin-sub">{t(isAdmin ? "coupon.adminSubtitle" : "coupon.subtitle")}</p>

      {failed && (
        <p className="form-error coupons-message" role="alert">
          {t("coupon.actionFailed")}
        </p>
      )}
      {items.length === 0 && (
        <p className="coupons-empty">
          <span aria-hidden="true">🎟️</span>
          {t(isAdmin ? "coupon.adminEmpty" : "coupon.empty")}
        </p>
      )}

      <ul className="coupons-list">
        {items.map((item, i) => {
          const key = keyOf(item);
          const state = item.redeemedAt ? "used" : item.collectedAt ? "ready" : "waiting";
          return (
            <li key={key} className={"coupons-item is-" + state} style={{ "--i": i }}>
              <div className="coupons-ticket">
                <CouponTicket coupon={item.coupon} day={item.day} />
                {state === "used" && (
                  <span className={"coupon-stamp" + (justUsed === key ? " stamping" : "")}>{t("coupon.used")}</span>
                )}
              </div>
              <div className="coupons-actions">
                <span className="hint">
                  {item.redeemedAt
                    ? t("coupon.usedOn", { date: formatDate(item.redeemedAt) })
                    : item.collectedAt
                      ? t("coupon.collectedOn", { date: formatDate(item.collectedAt) })
                      : t("coupon.waiting")}
                </span>
                {!isAdmin && state === "ready" && (
                  <button
                    type="button"
                    className="btn btn-small btn-primary"
                    disabled={busy !== null}
                    onClick={() => setAsking(item)}
                  >
                    {busy === key ? t("coupon.redeeming") : t("coupon.redeem")}
                  </button>
                )}
                {isAdmin && state === "used" && (
                  <button
                    type="button"
                    className="btn btn-small btn-ghost"
                    disabled={busy !== null}
                    onClick={() => setAsking(item)}
                  >
                    ↺ {t("coupon.restore")}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {asking && (
        <ConfirmDialog
          title={t(isAdmin ? "coupon.restoreTitle" : "coupon.redeemTitle")}
          message={t(isAdmin ? "coupon.restoreConfirm" : "coupon.redeemConfirm", { title })}
          confirmLabel={t(isAdmin ? "coupon.restore" : "coupon.redeem")}
          onConfirm={() => change(asking)}
          onCancel={() => setAsking(null)}
        />
      )}
    </main>
  );
}
