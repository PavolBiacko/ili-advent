"use client";
// Only shown with "npm run dev". Moves the app's clock (server and page)
// so you can watch a day unlock without waiting for midnight.
import { useState } from "react";
import { TZ_OFFSET_HOURS } from "@/lib/config";
import { nextUnlock } from "@/lib/time";
import { useLanguage } from "@/i18n/LanguageContext";

// Formats a moment as Turkey local time for a datetime-local input.
function toTurkeyInput(ms: number): string {
  return new Date(ms + TZ_OFFSET_HOURS * 3600e3).toISOString().slice(0, 16);
}

export default function DevTimePanel({ now }: { now: number }) {
  const { t } = useLanguage();
  const [value, setValue] = useState(() => toTurkeyInput(now));
  const [open, setOpen] = useState(false);

  const travel = async (atMs: number) => {
    await fetch("/api/dev/time", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ at: new Date(atMs).toISOString() }),
    });
    window.location.reload();
  };

  const reset = async () => {
    await fetch("/api/dev/time", { method: "DELETE" });
    window.location.reload();
  };

  const next = nextUnlock(now);

  return (
    <div className={"dev-panel" + (open ? " open" : "")}>
      <button type="button" className="dev-toggle" onClick={() => setOpen((o) => !o)}>
        ⏱ DEV
      </button>
      {open && (
        <div className="dev-body">
          <strong>{t("dev.title")}</strong>
          <span className="dev-now">TR: {toTurkeyInput(now).replace("T", " ")}</span>
          <input
            type="datetime-local"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <div className="dev-row">
            <button
              type="button"
              onClick={() => travel(Date.parse(value + ":00+0" + TZ_OFFSET_HOURS + ":00"))}
            >
              {t("dev.set")}
            </button>
            <button type="button" onClick={reset}>
              {t("dev.reset")}
            </button>
          </div>
          {next && (
            <button type="button" onClick={() => travel(next.at - 10_000)}>
              {t("dev.nearMidnight")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
