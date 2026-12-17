"use client";
import { useLanguage } from "@/i18n/LanguageContext";

/** Saves a gift's photo or video to the phone or computer. */
export default function DownloadLink({ kind, path }: { kind: "photo" | "video"; path: string }) {
  const { t } = useLanguage();
  return (
    <a className="download-link" href={"/api/" + kind + "?p=" + encodeURIComponent(path) + "&download=1"} download>
      <span aria-hidden="true">⬇</span> {t("gift.download")}
    </a>
  );
}
