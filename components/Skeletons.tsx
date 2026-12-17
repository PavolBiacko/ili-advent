"use client";
// Placeholders shown while a page loads. They use the real pages' layout
// classes, so nothing jumps when the content arrives.
import { DAY_COUNT } from "@/lib/config";
import { useLanguage } from "@/i18n/LanguageContext";
import BackTopbar from "./BackTopbar";
import LanguageSwitcher from "./LanguageSwitcher";

const DAYS = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);

export function CalendarSkeleton() {
  const { t } = useLanguage();
  return (
    <main className="calendar-page" aria-busy="true" aria-label={t("gift.loading")}>
      <header className="topbar">
        <LanguageSwitcher />
        <span className="skeleton skeleton-menu" />
      </header>
      <h1 className="script-title page-title">{t("title")}</h1>

      <div className="countdown" aria-hidden="true">
        <p className="countdown-label">{t("calendar.countdownLabel")}</p>
        <div className="countdown-digits">
          {[0, 1, 2].map((i) => (
            <div className="countdown-unit" key={i}>
              {i > 0 && <span className="countdown-sep">:</span>}
              <div className="countdown-box">
                <span className="countdown-num skeleton-hidden">00</span>
                <span className="countdown-unit-label">
                  <span className="skeleton skeleton-line" style={{ width: 34 }} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid" aria-hidden="true">
        {DAYS.map((day) => (
          <span key={day} className={"skeleton skeleton-tile" + (day === DAY_COUNT ? " tile-big" : "")} />
        ))}
      </div>
    </main>
  );
}

export function CouponsSkeleton() {
  const { t } = useLanguage();
  return (
    <main className="admin-page coupons-page" aria-busy="true" aria-label={t("gift.loading")}>
      <BackTopbar />
      <h1 className="script-title page-title">{t("coupon.pageTitle")}</h1>
      <p className="admin-sub" aria-hidden="true">
        <span className="skeleton skeleton-line" style={{ width: 240 }} />
      </p>
      <div className="coupons-list" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="skeleton skeleton-coupon" />
        ))}
      </div>
    </main>
  );
}

export function AdminSkeleton() {
  const { t } = useLanguage();
  return (
    <main className="admin-page" aria-busy="true" aria-label={t("gift.loading")}>
      <BackTopbar />
      <h1 className="script-title page-title">{t("admin.title")}</h1>
      <p className="admin-sub">{t("admin.subtitle")}</p>
      <div className="admin-days" aria-hidden="true">
        {DAYS.map((day) => (
          <div key={day} className="admin-day skeleton-day">
            <span className="admin-day-num">{day}</span>
            <DayMetaSkeleton />
          </div>
        ))}
      </div>
      <AdminEditorSkeleton />
    </main>
  );
}

/** The small line under a day's number, until the days are loaded. */
export function DayMetaSkeleton() {
  return (
    <span className="admin-day-meta">
      <span className="skeleton skeleton-line" style={{ width: "70%" }} />
    </span>
  );
}

/** The day editor, until the days are loaded. */
export function AdminEditorSkeleton() {
  return (
    <section className="admin-editor" aria-hidden="true">
      <div className="admin-editor-head">
        <div>
          <h2>
            <span className="skeleton skeleton-line" style={{ width: 110 }} />
          </h2>
          <p className="hint">
            <span className="skeleton skeleton-line" style={{ width: 160 }} />
          </p>
        </div>
        <div className="admin-editor-tools">
          <span className="skeleton skeleton-button" />
          <span className="skeleton skeleton-button" />
        </div>
      </div>
      <div className="block-card">
        <span className="skeleton skeleton-line" style={{ width: 90 }} />
        <span className="skeleton skeleton-field" />
      </div>
    </section>
  );
}
