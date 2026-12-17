// Which gifts Ili has opened, and closing one again.
import { getSession, jsonError } from "@/lib/auth";
import { getOpenedDays, returnCoupons, setDayOpened } from "@/lib/storage";
import { isValidDay } from "@/lib/time";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);
  return Response.json(await getOpenedDays(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** Closes a gift again, with its unused coupons back inside: DELETE /api/admin/opened?day=7 */
export async function DELETE(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);
  const day = Number(new URL(request.url).searchParams.get("day"));
  if (!isValidDay(day)) return jsonError("Unknown day", 400);
  try {
    await returnCoupons(day);
    return Response.json(await setDayOpened(day, false));
  } catch (err) {
    console.error("Closing gift failed", err);
    return jsonError("Saving failed", 500);
  }
}
