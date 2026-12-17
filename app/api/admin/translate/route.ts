// Translates one text into the other languages with DeepL. `to` can name
// just some of them, so nothing is translated that isn't needed.
import { getSession, jsonError } from "@/lib/auth";
import { LANGS, type Lang } from "@/lib/blocks";

const SOURCE_CODES: Record<Lang, string> = { tr: "TR", en: "EN", sk: "SK" };
const TARGET_CODES: Record<Lang, string> = { tr: "TR", en: "EN-GB", sk: "SK" };

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return jsonError("Admins only", 403);

  const key = process.env.DEEPL_API_KEY;
  if (!key) return jsonError("DEEPL_API_KEY is not set", 501);

  const body = await request.json().catch(() => ({}));
  const from = body.from as Lang;
  const text = typeof body.text === "string" ? body.text.slice(0, 5000) : "";
  if (!LANGS.includes(from)) return jsonError("Unknown language", 400);
  if (!text.trim()) return jsonError("Nothing to translate", 400);

  // Free keys end in ":fx" and use a different address.
  const endpoint = key.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const targets = LANGS.filter((l) => l !== from && (!Array.isArray(body.to) || body.to.includes(l)));
  try {
    const results = await Promise.all(
      targets.map(async (to) => {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: "DeepL-Auth-Key " + key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: [text],
            source_lang: SOURCE_CODES[from],
            target_lang: TARGET_CODES[to],
            preserve_formatting: true,
          }),
        });
        if (!res.ok) throw new Error("DeepL " + res.status + ": " + (await res.text()));
        const data = await res.json();
        return [to, data.translations?.[0]?.text || ""];
      })
    );
    return Response.json(Object.fromEntries(results));
  } catch (err) {
    console.error("Translation failed", err);
    return jsonError("Translation failed", 502);
  }
}
