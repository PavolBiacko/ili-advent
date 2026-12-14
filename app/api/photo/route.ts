// Serves a photo from private storage, only once its day has unlocked and
// isn't locked by hand (the admin can always see them).
import { getServerNow, getSession, jsonError } from "@/lib/auth";
import { getLockedDays, readPhoto } from "@/lib/storage";
import { isUnlocked } from "@/lib/time";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const p = new URL(request.url).searchParams.get("p") || "";
  const match = /^photos\/(\d{1,2})\/[\w.-]+$/.exec(p);
  if (!match) return jsonError("Bad photo path", 400);

  const day = Number(match[1]);
  if (
    session.role !== "admin" &&
    (!isUnlocked(day, await getServerNow()) || (await getLockedDays()).includes(day))
  ) {
    return jsonError("locked", 403);
  }

  const file = await readPhoto(p);
  if (!file) return jsonError("Not found", 404);

  return new Response(file.data, {
    headers: {
      "Content-Type": file.contentType || "image/jpeg",
      // Photo names never change, so the browser may keep them.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
