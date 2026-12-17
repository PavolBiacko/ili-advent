// What happens to a coupon after it is put in a gift: Ili collects it from
// the gift and can later redeem it. What the coupon says stays in the day
// itself, so editing it in admin also changes a coupon she already has.
import type { CouponBlock } from "./blocks";

/** Stored per coupon once it has been collected. */
export interface CouponState {
  day: number;
  id: string; // the gift part's id
  collectedAt: number;
  redeemedAt: number | null;
}

/** One coupon on the coupons page. */
export interface CouponItem {
  day: number;
  coupon: CouponBlock;
  /** null: still waiting in its gift (only the admin sees those). */
  collectedAt: number | null;
  redeemedAt: number | null;
}

export type CouponAction = "collect" | "redeem" | "restore";

export async function sendCouponAction(action: CouponAction, day: number, id: string): Promise<CouponState | null> {
  const res = await fetch("/api/coupons", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, day, id }),
  });
  if (!res.ok) throw new Error("Coupon " + action + " failed");
  return (await res.json()) as CouponState | null;
}
