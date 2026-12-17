// Serves a photo from private storage, only once its day has unlocked and
// isn't locked by hand (the admin can always see them).
import { canSeeDay } from "@/lib/access";
import { getSession, jsonError } from "@/lib/auth";
import { readPhoto } from "@/lib/storage";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const { searchParams } = new URL(request.url);
  const p = searchParams.get("p") || "";
  const match = /^photos\/(\d{1,2})\/[\w.-]+$/.exec(p);
  if (!match) return jsonError("Bad photo path", 400);

  const day = Number(match[1]);
  if (!(await canSeeDay(session, day))) return jsonError("locked", 403);

  const file = await readPhoto(p);
  if (!file) return jsonError("Not found", 404);

  const download = searchParams.has("download");
  const name = "advent-" + day + p.slice(p.lastIndexOf("."));
  return new Response(file.data, {
    headers: {
      ...(download && { "Content-Disposition": `attachment; filename="${name}"` }),
      "Content-Type": file.contentType || "image/jpeg",
      // Photo names never change, so the browser may keep them.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
