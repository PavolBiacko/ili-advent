// Who may see a day's contents. Used by every route that serves a gift or
// its files, so the rule lives in one place.
import "server-only";
import { getServerNow } from "./auth";
import type { Session } from "./session";
import { getLockedDays } from "./storage";
import { isUnlocked } from "./time";

/** The admin always may; Ili once the day is due and not locked by hand. */
export async function canSeeDay(session: Session, day: number): Promise<boolean> {
  if (session.role === "admin") return true;
  return isUnlocked(day, await getServerNow()) && !(await getLockedDays()).includes(day);
}
