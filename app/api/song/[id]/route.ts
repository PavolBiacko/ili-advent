// Fresh 30-second preview link for a Deezer track. Deezer's preview links
// expire after a while, so we fetch a new one every time the gift opens.
import { getSession, jsonError } from "@/lib/auth";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return jsonError("Bad id", 400);

  const res = await fetch("https://api.deezer.com/track/" + id, { cache: "no-store" });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error || !data.preview) {
    return jsonError("Song not available", 404);
  }
  return Response.json(
    { preview: data.preview },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
