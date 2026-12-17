"use client";
import Link from "next/link";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

/** Stays at the top while scrolling, like the save bar at the bottom. */
export default function AdminTopbar() {
  const { t } = useLanguage();
  return (
    <header className="topbar topbar-floating">
      <LanguageSwitcher />
      <div className="topbar-actions">
        {/* On small screens only the arrow shows. */}
        <Link className="btn btn-small btn-ghost back-link" href="/" aria-label={t("admin.backToCalendar")}>
          <span aria-hidden="true">←</span>
          <span className="back-link-text">{t("admin.backToCalendar")}</span>
        </Link>
      </div>
    </header>
  );
}
