"use client";
// Lets a coupon inside the gift popup know whether Ili already has it, and
// how to save it when she takes it.
import { createContext } from "react";

export interface CouponCollector {
  /** Ids of this day's coupons that are already collected. */
  collected: string[];
  collect: (id: string) => Promise<void>;
}

/** null in the admin preview: the animation plays, but nothing is saved. */
export const CouponContext = createContext<CouponCollector | null>(null);
