// Gifts the admin has locked by hand.
//   GET                          -> list of locked days
//   PUT /api/admin/locked?day=7    -> lock day 7
//   DELETE /api/admin/locked?day=7 -> unlock it again
import { getSession, jsonError } from "@/lib/auth";
import { getLockedDays, setDayLocked } from "@/lib/storage";
import { isValidDay } from "@/lib/time";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);
  return Response.json(await getLockedDays(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}

async function setLocked(request: Request, locked: boolean) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);
  const day = Number(new URL(request.url).searchParams.get("day"));
  if (!isValidDay(day)) return jsonError("Unknown day", 400);
  try {
    return Response.json(await setDayLocked(day, locked));
  } catch (err) {
    console.error("Changing lock failed", err);
    return jsonError("Saving failed", 500);
  }
}

export const PUT = (request: Request) => setLocked(request, true);
export const DELETE = (request: Request) => setLocked(request, false);
