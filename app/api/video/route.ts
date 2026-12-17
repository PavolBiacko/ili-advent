// Plays a video from private storage, only once its day has unlocked and
// isn't locked by hand (the admin can always see them).
import { canSeeDay } from "@/lib/access";
import { getSession, jsonError } from "@/lib/auth";
import { readLocalVideo, signedVideoUrl, useBlob } from "@/lib/storage";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Not logged in", 401);

  const { searchParams } = new URL(request.url);
  const p = searchParams.get("p") || "";
  const download = searchParams.has("download");
  const match = /^videos\/(\d{1,2})\/[\w.-]+$/.exec(p);
  if (!match) return jsonError("Bad video path", 400);
  if (!(await canSeeDay(session, Number(match[1])))) return jsonError("locked", 403);

  if (useBlob) {
    // The store itself streams the video, so skipping ahead works.
    // With "download" it saves the file instead of playing it.
    const url = (await signedVideoUrl(p)) + (download ? "&download=1" : "");
    return new Response(null, {
      status: 307,
      headers: { Location: url, "Cache-Control": "private, no-store" },
    });
  }

  const file = await readLocalVideo(p);
  if (!file) return jsonError("Not found", 404);
  const size = file.data.byteLength;
  const headers: Record<string, string> = {
    "Content-Type": file.contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
  };
  if (download) headers["Content-Disposition"] = "attachment";
  // Browsers ask for pieces of a video so they can skip ahead.
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!range) return new Response(file.data, { headers });
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  return new Response(file.data.slice(start, end + 1), { status: 206, headers });
}
