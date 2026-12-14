// Song search for the admin view. Deezer's search needs no account or key.
import { getSession, jsonError } from "@/lib/auth";

interface DeezerTrack {
  id: number;
  title: string;
  link?: string;
  preview?: string;
  artist?: { name?: string };
  album?: { title?: string; cover_medium?: string };
}

export async function GET(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);

  const q = (new URL(request.url).searchParams.get("q") || "").trim().slice(0, 100);
  if (!q) return Response.json([]);

  const res = await fetch(
    "https://api.deezer.com/search/track?limit=15&q=" + encodeURIComponent(q),
    { cache: "no-store" }
  );
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error) return jsonError("Search failed", 502);

  return Response.json(
    ((data.data || []) as DeezerTrack[]).map((t) => ({
      id: t.id,
      title: t.title,
      artist: t.artist?.name || "",
      album: t.album?.title || "",
      cover: t.album?.cover_medium || "",
      link: t.link || "",
      hasPreview: Boolean(t.preview),
    }))
  );
}
