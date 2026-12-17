import { redirect } from "next/navigation";
import CouponsPage from "@/components/CouponsPage";
import { getSession } from "@/lib/auth";
import { filledBlocks, type CouponBlock, type DayData } from "@/lib/blocks";
import type { CouponItem } from "@/lib/coupons";
import { getAllDays, getCouponStates, getDay } from "@/lib/storage";

export default async function Page() {
  const session = await getSession();
  if (!session) redirect("/login");
  const isAdmin = session.role === "admin";

  // Ili only gets the coupons she has collected, so nothing here gives away
  // what is in an unopened gift. The admin sees all of them.
  const [states, allDays] = await Promise.all([getCouponStates(), isAdmin ? getAllDays() : null]);
  const days: Record<number, DayData> =
    allDays ??
    Object.fromEntries(
      await Promise.all([...new Set(states.map((s) => s.day))].map(async (d) => [d, await getDay(d)] as const)),
    );

  const items: CouponItem[] = Object.entries(days).flatMap(([key, data]) => {
    const day = Number(key);
    return filledBlocks(data)
      .filter((b): b is CouponBlock => b.type === "coupon")
      .map((coupon) => {
        const state = states.find((s) => s.day === day && s.id === coupon.id);
        return { day, coupon, collectedAt: state?.collectedAt ?? null, redeemedAt: state?.redeemedAt ?? null };
      })
      .filter((item) => isAdmin || item.collectedAt);
  });

  return <CouponsPage initialItems={items} isAdmin={isAdmin} />;
}
