// Uploads a photo for a day. The browser already shrinks photos before
// sending them, so they stay well under Vercel's 4.5 MB request limit.
import { getSession, jsonError } from "@/lib/auth.js";
import { isPhotoType, savePhoto } from "@/lib/storage.js";
import { isValidDay } from "@/lib/time.js";

const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const day = Number(form?.get("day"));
  if (!isValidDay(day)) return jsonError("Unknown day", 400);
  if (!file || typeof file === "string") return jsonError("No file", 400);
  if (!isPhotoType(file.type)) return jsonError("Use a JPG, PNG or WebP photo", 400);
  if (file.size > MAX_BYTES) return jsonError("Photo is too big", 413);

  try {
    const path = await savePhoto(day, new Uint8Array(await file.arrayBuffer()), file.type);
    return Response.json({ path });
  } catch (err) {
    console.error("Photo upload failed", err);
    return jsonError("Upload failed", 500);
  }
}
