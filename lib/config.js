// Central settings for the calendar. Change these in one place.

// The December the calendar runs in. Override with ADVENT_YEAR on Vercel
// if you ever want to reuse the calendar next year.
export const ADVENT_YEAR = Number(process.env.NEXT_PUBLIC_ADVENT_YEAR || 2026);

export const DAY_COUNT = 24;

// Turkey uses UTC+3 all year round (no daylight saving time), so a fixed
// offset is exact. Every day unlocks at 00:00 Turkey time.
export const TZ_OFFSET_HOURS = 3;

export const SESSION_COOKIE = "ili_session";
export const LANG_COOKIE = "ili_lang";
export const DEV_TIME_COOKIE = "ili_dev_offset";

// Session lasts 60 days, so she stays logged in all December.
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 60;
