"use client";
import { nextUnlock, splitDuration, unlockedCount } from "@/lib/time";
import { useLanguage } from "@/i18n/LanguageContext";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Countdown({ now }: { now: number }) {
  const { t, strings } = useLanguage();
  const next = nextUnlock(now);

  if (!next) {
    return (
      <section className="countdown countdown-done">
        <p className="countdown-done-title">🎄 {t("calendar.allOpenTitle")} 🎄</p>
        <p className="countdown-done-sub">{t("calendar.allOpenSub")}</p>
      </section>
    );
  }

  const { days, hours, minutes, seconds } = splitDuration(next.at - now);
  const units: [number, string][] = [
    ...(days > 0 ? [[days, strings.calendar.units.days] as [number, string]] : []),
    [hours, strings.calendar.units.hours],
    [minutes, strings.calendar.units.minutes],
    [seconds, strings.calendar.units.seconds],
  ];

  return (
    <section className="countdown" aria-live="off">
      <p className="countdown-label">
        {unlockedCount(now) === 0 ? t("calendar.countdownBefore") : t("calendar.countdownLabel")}
      </p>
      <div className="countdown-digits">
        {units.map(([value, label], i) => (
          <div className="countdown-unit" key={label}>
            {i > 0 && <span className="countdown-sep" aria-hidden="true">:</span>}
            <div className="countdown-box">
              <span className="countdown-num" key={value}>{pad(value)}</span>
              <span className="countdown-unit-label">{label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
