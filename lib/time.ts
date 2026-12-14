// Pure time helpers, safe to use on both the server and in the browser.
import { ADVENT_YEAR, DAY_COUNT, TZ_OFFSET_HOURS } from "./config";

/** Moment (ms since epoch) when `day` unlocks: Dec `day`, 00:00 Turkey time. */
export function unlockTime(day: number): number {
  return Date.UTC(ADVENT_YEAR, 11, day, 0 - TZ_OFFSET_HOURS, 0, 0);
}

export function isUnlocked(day: number, now: number): boolean {
  return now >= unlockTime(day);
}

/** How many days are unlocked at `now` (0..24). Days unlock in order. */
export function unlockedCount(now: number): number {
  let n = 0;
  for (let d = 1; d <= DAY_COUNT; d++) if (isUnlocked(d, now)) n = d;
  return n;
}

/** The next day to unlock and when, or null once all 24 are open. */
export function nextUnlock(now: number): { day: number; at: number } | null {
  const count = unlockedCount(now);
  if (count >= DAY_COUNT) return null;
  const day = count + 1;
  return { day, at: unlockTime(day) };
}

export function isValidDay(day: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= DAY_COUNT;
}

/** Splits a duration into days/hours/minutes/seconds for the countdown. */
export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
