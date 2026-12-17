// Uploads a video for a day.
//  - On Vercel: hands the browser a short-lived pass to upload straight to
//    the Blob store, for that one file only. Videos are too big to send
//    through the app itself (Vercel stops requests at 4.5 MB).
//  - On your computer: saves the sent file in .data/.
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSession, jsonError } from "@/lib/auth";
import { isMediaPathForDay, MAX_VIDEO_MB, VIDEO_TYPES } from "@/lib/blocks";
import { saveLocalVideo, useBlob } from "@/lib/storage";
import { isValidDay } from "@/lib/time";

const MAX_BYTES = MAX_VIDEO_MB * 1024 * 1024;

function isVideoPath(path: string): boolean {
  const day = Number(path.split("/")[1]);
  return isValidDay(day) && isMediaPathForDay("videos", path, day) && /\.(mp4|mov|webm)$/.test(path);
}

/** Tells the browser which of the two ways to use. */
export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);
  return Response.json({ direct: useBlob }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);

  if (useBlob) {
    const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
    if (!body) return jsonError("Bad data", 400);
    try {
      const result = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname) => {
          if (!isVideoPath(pathname)) throw new Error("Bad video path");
          return { allowedContentTypes: Object.keys(VIDEO_TYPES), maximumSizeInBytes: MAX_BYTES };
        },
      });
      return Response.json(result);
    } catch (err) {
      console.error("Video upload refused", err);
      return jsonError("Upload failed", 400);
    }
  }

  const path = new URL(request.url).searchParams.get("p") || "";
  if (!isVideoPath(path)) return jsonError("Bad video path", 400);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength > MAX_BYTES) return jsonError("Video is too big", 413);
  await saveLocalVideo(path, bytes);
  return Response.json({ path });
}
