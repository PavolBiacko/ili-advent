import { getSession, jsonError } from "@/lib/auth.js";
import { getAllDays } from "@/lib/storage.js";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);
  return Response.json(await getAllDays(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
