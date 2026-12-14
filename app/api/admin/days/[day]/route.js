import { getSession, jsonError } from "@/lib/auth.js";
import { saveDay } from "@/lib/storage.js";
import { isValidDay } from "@/lib/time.js";

export async function PUT(request, { params }) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);

  const day = Number((await params).day);
  if (!isValidDay(day)) return jsonError("Unknown day", 404);

  const body = await request.json().catch(() => null);
  if (!body) return jsonError("Bad data", 400);

  try {
    return Response.json(await saveDay(day, body));
  } catch (err) {
    console.error("Saving day failed", err);
    return jsonError("Saving failed", 500);
  }
}
