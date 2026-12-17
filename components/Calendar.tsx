"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { DayData } from "@/lib/blocks";
import { DAY_COUNT } from "@/lib/config";
import { sendCouponAction } from "@/lib/coupons";
import { unlockedCount, unlockTime } from "@/lib/time";
import { useLanguage } from "@/i18n/LanguageContext";
import ConfirmDialog from "./ConfirmDialog";
import Countdown from "./Countdown";
import DevTimePanel from "./DevTimePanel";
import GiftDialog, { type GiftStatus } from "./GiftDialog";
import GiftTile from "./GiftTile";
import LanguageSwitcher from "./LanguageSwitcher";
import TopbarMenu from "./TopbarMenu";
import { useClock } from "./useClock";

const DAYS = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);
const OPEN_ANIMATION_MS = 1100;
const UNLOCK_ANIMATION_MS = 2400;

interface GiftState {
  day: number;
  status: GiftStatus;
  data?: DayData;
  message?: string;
}

interface CalendarProps {
  serverNow: number;
  /** Gifts Ili has opened, as stored on the server. */
  openedDays: number[];
  /** Gifts the admin locked by hand: they stay shut even after their date. */
  lockedDays: number[];
  isAdmin: boolean;
  devMode: boolean;
}

export default function Calendar({ serverNow, openedDays, lockedDays, isAdmin, devMode }: CalendarProps) {
  const { t, formatDate } = useLanguage();
  const router = useRouter();
  const now = useClock(serverNow);
  const count = unlockedCount(now);
  const isLocked = (day: number) => day > count || lockedDays.includes(day);

  // The server records the opening when Ili loads a gift; this just
  // updates the tile straight away. The admin opening a gift doesn't count.
  const [opened, setOpened] = useState(() => new Set(openedDays));
  const markOpened = (day: number) => {
    if (!isAdmin) setOpened((prev) => new Set(prev).add(day));
  };
  const [unlocking, setUnlocking] = useState<number[]>([]);
  const [opening, setOpening] = useState<number | null>(null);
  const [shaking, setShaking] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [gift, setGift] = useState<GiftState | null>(null);

  // Watch for midnight: when a new day unlocks while the page is open,
  // play the unlock animation on it.
  const prevCount = useRef(count);
  const onNewDay = useEffectEvent((before: number) => {
    const fresh = DAYS.filter((d) => d > before && d <= count && !lockedDays.includes(d));
    if (!fresh.length) return;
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

  const loadGift = async (day: number, attempt = 0): Promise<void> => {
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
        const message = lockedDays.includes(day)
          ? t("gift.lockedByHand")
          : t("gift.notYet", { date: formatDate(unlockTime(day)) });
        setGift({ day, status: "error", message });
        return;
      }
      if (!res.ok) throw new Error();
      setGift({ day, status: "ready", data: await res.json() });
    } catch {
      setGift({ day, status: "error" });
    }
  };

  // One after another: the server keeps all coupons in one list, and two
  // saves at the same moment could lose one.
  const lastCollect = useRef<Promise<unknown>>(Promise.resolve());
  const collectCoupon = async (day: number, id: string) => {
    const saving = lastCollect.current.then(() => sendCouponAction("collect", day, id));
    lastCollect.current = saving.catch(() => {});
    await saving;
  };

  const onTileClick = (day: number) => {
    if (opening) return;
    if (isLocked(day)) {
      setShaking(day);
      setTimeout(() => setShaking(null), 600);
      setToast(
        day > count
          ? t("calendar.lockedHint", { n: day, date: formatDate(unlockTime(day)) })
          : t("calendar.lockedByHandHint", { n: day }),
      );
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

  const [askLogout, setAskLogout] = useState(false);
  const logout = async () => {
    setAskLogout(false);
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <main className="calendar-page">
      <header className="topbar">
        <LanguageSwitcher />
        <TopbarMenu>
          <Link className="btn btn-small btn-ghost" href="/coupons">
            🎟️ {t("coupon.nav")}
          </Link>
          {isAdmin && (
            <Link className="btn btn-small btn-ghost" href="/admin">
              ✎ {t("calendar.admin")}
            </Link>
          )}
          <button type="button" className="btn btn-small btn-ghost" onClick={() => setAskLogout(true)}>
            {t("calendar.logout")}
          </button>
        </TopbarMenu>
      </header>

      <h1 className="script-title page-title">{t("title")}</h1>
      <Countdown now={now} />

      <div className="grid" role="group" aria-label={t("calendar.gridLabel")}>
        {DAYS.map((day) => {
          const locked = isLocked(day);
          const date = formatDate(unlockTime(day));
          return (
            <GiftTile
              key={day}
              day={day}
              status={locked ? "locked" : opened.has(day) ? "opened" : "open"}
              unlocking={unlocking.includes(day)}
              opening={opening === day}
              shaking={shaking === day}
              today={day === count}
              label={
                !locked
                  ? t("calendar.dayAria", { n: day })
                  : day > count
                    ? t("calendar.lockedAria", { n: day, date })
                    : t("calendar.lockedByHandAria", { n: day })
              }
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
          onCollectCoupon={(id) => collectCoupon(gift.day, id)}
        />
      )}

      {askLogout && (
        <ConfirmDialog
          title={t("calendar.logoutTitle")}
          message={t("calendar.logoutConfirm")}
          confirmLabel={t("calendar.logout")}
          onConfirm={logout}
          onCancel={() => setAskLogout(false)}
        />
      )}

      {devMode && <DevTimePanel now={now} />}
    </main>
  );
}
