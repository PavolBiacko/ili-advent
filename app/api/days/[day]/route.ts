// Returns one day's gift. Locked days (not yet due, or locked by hand)
// are refused unless you are the admin.
// When Ili opens a gift, it's remembered on the server as opened.
import { canSeeDay } from "@/lib/access";
import { getSession, jsonError } from "@/lib/auth";
import { getCouponStates, getDay, setDayOpened } from "@/lib/storage";
import { filledBlocks } from "@/lib/blocks";
import { isValidDay } from "@/lib/time";

export async function GET(_request: Request, { params }: { params: Promise<{ day: string }> }) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const day = Number((await params).day);
  if (!isValidDay(day)) return jsonError("Unknown day", 404);

  if (!(await canSeeDay(session, day))) return jsonError("locked", 403);

  // Only Ili's own opening counts; the admin looking at a gift doesn't.
  if (session.role === "viewer") {
    await setDayOpened(day, true).catch((err) => console.error("Could not save opened day", err));
  }

  // Coupons she already has are shown as taken, not as a new surprise.
  const data = await getDay(day);
  const hasCoupon = session.role === "viewer" && filledBlocks(data).some((b) => b.type === "coupon");
  const collected = hasCoupon ? (await getCouponStates()).filter((s) => s.day === day).map((s) => s.id) : [];

  return Response.json({ ...data, collected }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
