// Collecting, redeeming and giving back a coupon.
//   POST { action: "collect" | "redeem" | "restore", day, id }
// Ili collects and redeems. The admin can restore a redeemed one; the
// admin trying out a coupon changes nothing.
import { canSeeDay } from "@/lib/access";
import { getSession, jsonError } from "@/lib/auth";
import { getCouponStates, getDay, saveCouponStates } from "@/lib/storage";
import { isValidDay } from "@/lib/time";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const body = await request.json().catch(() => null);
  const { action, id } = body ?? {};
  const day = Number(body?.day);
  if (!isValidDay(day) || typeof id !== "string") return jsonError("Bad data", 400);

  const isAdmin = session.role === "admin";
  if (action === "collect" && isAdmin) return Response.json(null);
  if (action === "redeem" && isAdmin) return jsonError("Only Ili can redeem", 403);
  if (action === "restore" && !isAdmin) return jsonError("Admins only", 403);

  try {
    const states = await getCouponStates();
    let state = states.find((s) => s.day === day && s.id === id);

    if (action === "collect") {
      if (!(await canSeeDay(session, day))) return jsonError("locked", 403);
      if (state) return Response.json(state); // already hers
      const exists = (await getDay(day)).blocks.some((b) => b.type === "coupon" && b.id === id);
      if (!exists) return jsonError("Unknown coupon", 404);
      state = { day, id, collectedAt: Date.now(), redeemedAt: null };
      await saveCouponStates([...states, state]);
      return Response.json(state);
    }

    if (action !== "redeem" && action !== "restore") return jsonError("Unknown action", 400);
    if (!state) return jsonError("Unknown coupon", 404);
    if (action === "redeem" && state.redeemedAt) return Response.json(state);
    const next = { ...state, redeemedAt: action === "redeem" ? Date.now() : null };
    await saveCouponStates(states.map((s) => (s === state ? next : s)));
    return Response.json(next);
  } catch (err) {
    console.error("Coupon change failed", err);
    return jsonError("Saving failed", 500);
  }
}
