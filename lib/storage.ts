// Where day contents, photos and videos are kept.
//  - Deployed on Vercel: a PRIVATE Vercel Blob store (needs
//    BLOB_READ_WRITE_TOKEN).
//    Nothing in it is reachable by a plain URL; everything goes through this
//    app, which checks the login and whether the day has unlocked. Videos are
//    too big to pass through it, so after that check it hands out a signed
//    link that expires.
//  - On your computer: always the .data/ folder, so trying things out never
//    touches the real gifts or uses up the Blob store's limits.
import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { del, get, issueSignedToken, presignUrl, put } from "@vercel/blob";
import { cleanDay, mediaPaths, type DayData } from "./blocks";
import { DAY_COUNT } from "./config";
import type { CouponState } from "./coupons";

// Decided by where the app runs, not by whether there is a token: "vercel
// env pull" copies the token (and VERCEL=1) to your computer, and that must
// not connect it to the real data. "next dev" is never a deployment.
export const useBlob =
  Boolean(process.env.VERCEL) &&
  process.env.NODE_ENV === "production" &&
  process.env.VERCEL_ENV !== "development";
const LOCAL_DIR = path.join(process.cwd(), ".data");

if (useBlob && !process.env.BLOB_READ_WRITE_TOKEN) {
  console.error(
    "BLOB_READ_WRITE_TOKEN is not set. Connect a private Blob store to this project in Vercel."
  );
}

const dayPath = (day: number) => "days/" + String(day).padStart(2, "0") + ".json";

const EMPTY_DAY: DayData = { blocks: [] };

interface StoredFile {
  data: Uint8Array<ArrayBuffer>;
  contentType: string;
}

// ---------- low-level read/write ----------

async function readFile(pathname: string): Promise<StoredFile | null> {
  if (useBlob) {
    const res = await get(pathname, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return null;
    const data = new Uint8Array(await new Response(res.stream).arrayBuffer());
    return { data, contentType: res.blob.contentType };
  }
  try {
    const data = await fs.readFile(path.join(LOCAL_DIR, pathname));
    return { data: new Uint8Array(data), contentType: guessType(pathname) };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

async function writeFile(pathname: string, data: string | Uint8Array<ArrayBuffer>, contentType: string): Promise<void> {
  if (useBlob) {
    await put(pathname, typeof data === "string" ? data : Buffer.from(data), {
      access: "private",
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  const full = path.join(LOCAL_DIR, pathname);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
}

async function deleteFiles(pathnames: string[]): Promise<void> {
  if (!pathnames.length) return;
  if (useBlob) {
    await del(pathnames);
    return;
  }
  await Promise.all(
    pathnames.map((p) => fs.rm(path.join(LOCAL_DIR, p), { force: true }))
  );
}

function guessType(p: string): string {
  if (p.endsWith(".json")) return "application/json";
  if (p.endsWith(".png")) return "image/png";
  if (p.endsWith(".webp")) return "image/webp";
  if (p.endsWith(".mp4")) return "video/mp4";
  if (p.endsWith(".mov")) return "video/quicktime";
  if (p.endsWith(".webm")) return "video/webm";
  return "image/jpeg";
}

// ---------- days ----------

export async function getDay(day: number): Promise<DayData> {
  const file = await readFile(dayPath(day));
  if (!file) return EMPTY_DAY;
  try {
    return cleanDay(JSON.parse(new TextDecoder().decode(file.data)), day);
  } catch {
    return EMPTY_DAY;
  }
}

export async function getAllDays(): Promise<Record<number, DayData>> {
  const days = await Promise.all(
    Array.from({ length: DAY_COUNT }, (_, i) => getDay(i + 1))
  );
  return Object.fromEntries(days.map((d, i) => [i + 1, d]));
}

/** Saves a day and deletes photos and videos that the day no longer uses. */
export async function saveDay(day: number, raw: unknown): Promise<DayData> {
  const cleaned = cleanDay(raw, day);
  const previous = await getDay(day);
  await writeFile(dayPath(day), JSON.stringify(cleaned), "application/json");
  const keep = new Set(mediaPaths(cleaned));
  const unused = mediaPaths(previous).filter((p) => !keep.has(p));
  await deleteFiles(unused).catch((err) => console.error("File cleanup failed", err));
  return cleaned;
}

// ---------- photos ----------

const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function savePhoto(day: number, bytes: Uint8Array<ArrayBuffer>, contentType: string): Promise<string> {
  const ext = PHOTO_TYPES[contentType];
  if (!ext) throw new Error("Unsupported image type");
  const name = Date.now().toString(36) + "-" + crypto.randomUUID().slice(0, 8) + "." + ext;
  const pathname = "photos/" + day + "/" + name;
  await writeFile(pathname, bytes, contentType);
  return pathname;
}

export async function readPhoto(pathname: string): Promise<StoredFile | null> {
  return readFile(pathname);
}

export function isPhotoType(type: string): boolean {
  return Boolean(PHOTO_TYPES[type]);
}

// ---------- videos ----------
// On Vercel the browser uploads videos straight to the Blob store (see
// app/api/admin/video), because requests to the app stop at 4.5 MB.

const VIDEO_LINK_MS = 2 * 60 * 60 * 1000;

/** A signed link to a private video. It stops working after two hours. */
export async function signedVideoUrl(pathname: string): Promise<string> {
  const validUntil = Date.now() + VIDEO_LINK_MS;
  const token = await issueSignedToken({ pathname, operations: ["get"], validUntil });
  const { presignedUrl } = await presignUrl(token, { operation: "get", pathname, access: "private", validUntil });
  return presignedUrl;
}

/** Only for running on your own computer, where videos are in .data/. */
export async function saveLocalVideo(pathname: string, bytes: Uint8Array<ArrayBuffer>): Promise<void> {
  await writeFile(pathname, bytes, guessType(pathname));
}

export async function readLocalVideo(pathname: string): Promise<StoredFile | null> {
  return readFile(pathname);
}

// ---------- which gifts Ili has opened ----------
// Kept on the server (not in the browser), so it's the same on every
// device and survives logging out. The admin can close a gift again.

// Small lists of day numbers kept as JSON: which gifts Ili has opened,
// and which ones the admin has locked by hand.
const OPENED_PATH = "state/opened.json";
const LOCKED_PATH = "state/locked.json";

async function getDayList(path: string): Promise<number[]> {
  const file = await readFile(path);
  if (!file) return [];
  try {
    const list: unknown = JSON.parse(new TextDecoder().decode(file.data));
    return Array.isArray(list)
      ? [...new Set(list.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= DAY_COUNT))].sort((a, b) => a - b)
      : [];
  } catch {
    return [];
  }
}

async function setDayInList(path: string, day: number, present: boolean): Promise<number[]> {
  const current = await getDayList(path);
  if (current.includes(day) === present) return current; // nothing to change, skip the write
  const next = present ? [...current, day].sort((a, b) => a - b) : current.filter((d) => d !== day);
  await writeFile(path, JSON.stringify(next), "application/json");
  return next;
}

export const getOpenedDays = () => getDayList(OPENED_PATH);

/** Marks a gift as opened (true) or closes it again (false). */
export const setDayOpened = (day: number, opened: boolean) => setDayInList(OPENED_PATH, day, opened);

/** Days the admin locked by hand: closed to Ili even after their date. */
export const getLockedDays = () => getDayList(LOCKED_PATH);

export const setDayLocked = (day: number, locked: boolean) => setDayInList(LOCKED_PATH, day, locked);

// ---------- coupons Ili has collected ----------

const COUPONS_PATH = "state/coupons.json";

export async function getCouponStates(): Promise<CouponState[]> {
  const file = await readFile(COUPONS_PATH);
  if (!file) return [];
  const list: unknown = JSON.parse(new TextDecoder().decode(file.data));
  return Array.isArray(list) ? (list as CouponState[]) : [];
}

export async function saveCouponStates(states: CouponState[]): Promise<void> {
  await writeFile(COUPONS_PATH, JSON.stringify(states), "application/json");
}

/** Puts a day's unused coupons back in their gift. Used ones stay used. */
export async function returnCoupons(day: number): Promise<void> {
  const states = await getCouponStates();
  const keep = states.filter((s) => s.day !== day || s.redeemedAt);
  if (keep.length !== states.length) await saveCouponStates(keep);
}
