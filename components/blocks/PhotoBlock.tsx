"use client";
import { useRef, useState } from "react";
import { pickTranslated } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";
import DownloadLink from "./DownloadLink";
import type { EditorProps, ViewProps } from "./index";
import TranslatableInput from "./TranslatableInput";

const photoUrl = (path: string) => "/api/photo?p=" + encodeURIComponent(path);

export function PhotoView({ block }: ViewProps<"photo">) {
  const { lang } = useLanguage();
  const caption = pickTranslated(block.caption, lang);
  return (
    <figure className="gift-photo">
      <span className="gift-photo-tape" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- private photo served by our own API */}
      <img src={photoUrl(block.path)} alt={caption || ""} loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
      <DownloadLink kind="photo" path={block.path} />
    </figure>
  );
}

// Phone photos are often 5–12 MB. Shrink them in the browser to at most
// 2000px on the long side so uploads are fast and stay under Vercel's limit.
async function shrinkImage(file: File): Promise<File> {
  const MAX = 2000;
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file; // browser can't decode it (e.g. some HEIC); send as-is
  }
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
  return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
}

export function PhotoEditor({ block, onChange, day }: EditorProps<"photo">) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("day", String(day));
      form.append("file", await shrinkImage(file));
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      onChange({ ...block, path: data.path });
    } catch (err) {
      setError((err instanceof Error && err.message) || t("admin.uploadError"));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="photo-editor">
      {block.path && (
        // eslint-disable-next-line @next/next/no-img-element -- private photo served by our own API
        <img className="photo-editor-thumb" src={photoUrl(block.path)} alt="" />
      )}
      <div className="photo-editor-side">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => upload(e.target.files?.[0])}
        />
        <div className="media-actions">
          <button
            type="button"
            className="btn btn-small"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? t("admin.uploading") : block.path ? t("admin.replacePhoto") : "📷 " + t("admin.choosePhoto")}
          </button>
          {block.path && <DownloadLink kind="photo" path={block.path} />}
        </div>
        {error && <p className="form-error">{error}</p>}
        <TranslatableInput
          multiline={false}
          value={block.caption}
          onChange={(caption) => onChange({ ...block, caption })}
          placeholder={t("admin.captionPlaceholder")}
        />
      </div>
    </div>
  );
}
