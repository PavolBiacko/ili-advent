"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { DAY_COUNT } from "@/lib/config.js";
import { unlockedCount, unlockTime } from "@/lib/time.js";
import { useLanguage } from "@/i18n/LanguageContext.jsx";
import Countdown from "./Countdown.jsx";
import DevTimePanel from "./DevTimePanel.jsx";
import GiftDialog from "./GiftDialog.jsx";
import GiftTile from "./GiftTile.jsx";
import LanguageSwitcher from "./LanguageSwitcher.jsx";
import { useClock } from "./useClock.js";

const DAYS = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);
const OPEN_ANIMATION_MS = 1100;
const UNLOCK_ANIMATION_MS = 2400;

function useOpenedDays(username) {
  const key = "advent-opened-" + username;
  const [opened, setOpened] = useState(() => new Set());
  useEffect(() => {
    try {
      // Reading browser storage has to wait until after the first render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpened(new Set(JSON.parse(localStorage.getItem(key) || "[]")));
    } catch {
      /* ignore */
    }
  }, [key]);
  const markOpened = (day) =>
    setOpened((prev) => {
      const next = new Set(prev).add(day);
      try {
        localStorage.setItem(key, JSON.stringify([...next]));
      } catch {
        /* ignore */
      }
      return next;
    });
  return [opened, markOpened];
}

export default function Calendar({ serverNow, username, isAdmin, devMode }) {
  const { t, formatDate } = useLanguage();
  const router = useRouter();
  const now = useClock(serverNow);
  const count = unlockedCount(now);

  const [opened, markOpened] = useOpenedDays(username);
  const [unlocking, setUnlocking] = useState([]);
  const [opening, setOpening] = useState(null);
  const [shaking, setShaking] = useState(null);
  const [toast, setToast] = useState(null);
  const [gift, setGift] = useState(null); // { day, status, data, message }

  // Watch for midnight: when a new day unlocks while the page is open,
  // play the unlock animation on it.
  const prevCount = useRef(count);
  const onNewDay = useEffectEvent((before) => {
    const fresh = DAYS.filter((d) => d > before && d <= count);
    setUnlocking((u) => [...u, ...fresh]);
    setToast(t("calendar.justUnlocked", { n: count }));
    document.querySelector('[data-day="' + count + '"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => setUnlocking((u) => u.filter((d) => !fresh.includes(d))), UNLOCK_ANIMATION_MS);
  });
  useEffect(() => {
    const before = prevCount.current;
    prevCount.current = count;
    if (count > before) onNewDay(before);
  }, [count]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  const loadGift = async (day, attempt = 0) => {
    setGift({ day, status: "loading" });
    try {
      const res = await fetch("/api/days/" + day, { cache: "no-store" });
      if (res.status === 403 && attempt < 2) {
        // Right at midnight the phone may be a moment ahead of the server.
        await new Promise((r) => setTimeout(r, 1500));
        return loadGift(day, attempt + 1);
      }
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setGift({ day, status: "error", message: t("gift.notYet", { date: formatDate(unlockTime(day)) }) });
        return;
      }
      if (!res.ok) throw new Error();
      setGift({ day, status: "ready", data: await res.json() });
    } catch {
      setGift({ day, status: "error" });
    }
  };

  const onTileClick = (day) => {
    if (opening) return;
    if (day > count) {
      setShaking(day);
      setTimeout(() => setShaking(null), 600);
      setToast(t("calendar.lockedHint", { n: day, date: formatDate(unlockTime(day)) }));
      return;
    }
    // Let the box open first, then show the gift.
    setOpening(day);
    setTimeout(() => {
      setOpening(null);
      markOpened(day);
      loadGift(day);
    }, OPEN_ANIMATION_MS);
  };

  const logout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <main className="calendar-page">
      <header className="topbar">
        <LanguageSwitcher />
        <div className="topbar-actions">
          {isAdmin && (
            <Link className="btn btn-small btn-ghost" href="/admin">
              ✎ {t("calendar.admin")}
            </Link>
          )}
          <button type="button" className="btn btn-small btn-ghost" onClick={logout}>
            {t("calendar.logout")}
          </button>
        </div>
      </header>

      <h1 className="script-title page-title">{t("title")}</h1>
      <Countdown now={now} />

      <div className="grid" role="group" aria-label={t("calendar.gridLabel")}>
        {DAYS.map((day) => {
          const locked = day > count;
          const date = formatDate(unlockTime(day));
          return (
            <GiftTile
              key={day}
              day={day}
              status={locked ? "locked" : opened.has(day) ? "opened" : "open"}
              unlocking={unlocking.includes(day)}
              opening={opening === day}
              shaking={shaking === day}
              label={locked ? t("calendar.lockedAria", { n: day, date }) : t("calendar.dayAria", { n: day })}
              onClick={() => onTileClick(day)}
            />
          );
        })}
      </div>

      {toast && (
        <div className="toast" role="status" key={toast}>
          {toast}
        </div>
      )}

      {gift && (
        <GiftDialog
          key={gift.day}
          day={gift.day}
          status={gift.status}
          data={gift.data}
          message={gift.message}
          onClose={() => setGift(null)}
          onRetry={() => loadGift(gift.day)}
        />
      )}

      {devMode && <DevTimePanel now={now} />}
    </main>
  );
}
