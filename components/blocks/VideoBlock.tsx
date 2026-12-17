"use client";
import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { MAX_VIDEO_MB, pickTranslated, VIDEO_TYPES } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";
import DownloadLink from "./DownloadLink";
import type { EditorProps, ViewProps } from "./index";
import TranslatableInput from "./TranslatableInput";

// "#t=0.001" makes iPhones show the first frame instead of a black box.
const videoUrl = (path: string) => "/api/video?p=" + encodeURIComponent(path) + "#t=0.001";

export function VideoView({ block }: ViewProps<"video">) {
  const { lang } = useLanguage();
  const caption = pickTranslated(block.caption, lang);
  return (
    <figure className="gift-photo gift-video">
      <span className="gift-photo-tape" aria-hidden="true" />
      <video src={videoUrl(block.path)} controls playsInline preload="metadata" aria-label={caption || undefined} />
      {caption && <figcaption>{caption}</figcaption>}
      <DownloadLink kind="video" path={block.path} />
    </figure>
  );
}

/** Sends the video to storage and returns its path. */
async function sendVideo(
  file: File,
  day: number,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<string> {
  const name = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  const path = "videos/" + day + "/" + name + "." + VIDEO_TYPES[file.type];

  const how = await fetch("/api/admin/video", { cache: "no-store", signal });
  if (!how.ok) throw new Error("Upload failed");
  if ((await how.json()).direct) {
    await upload(path, file, {
      access: "private",
      handleUploadUrl: "/api/admin/video",
      contentType: file.type,
      multipart: file.size > 20 * 1024 * 1024, // in pieces, so a hiccup doesn't restart it all
      abortSignal: signal,
      onUploadProgress: (p) => onProgress(Math.round(p.percentage)),
    });
  } else {
    const res = await fetch("/api/admin/video?p=" + encodeURIComponent(path), { method: "POST", body: file, signal });
    if (!res.ok) throw new Error("Upload failed");
  }
  return path;
}

export function VideoEditor({ block, onChange, day }: EditorProps<"video">) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [percent, setPercent] = useState<number | null>(null); // null = not uploading
  const [error, setError] = useState<"type" | "size" | "upload" | "play" | null>(null);

  // A video takes a while to upload. Meanwhile the caption may be edited or
  // the part moved, so the result goes into the part as it is by then.
  const latest = useRef({ block, onChange });
  useEffect(() => {
    latest.current = { block, onChange };
  });
  // Leaving the day or removing the part stops the upload.
  const running = useRef<AbortController | null>(null);
  useEffect(() => () => running.current?.abort(), []);

  const choose = async (file: File | undefined) => {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    if (!VIDEO_TYPES[file.type]) return setError("type");
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return setError("size");
    const controller = new AbortController();
    running.current = controller;
    setError(null);
    setPercent(0);
    try {
      const path = await sendVideo(file, day, controller.signal, setPercent);
      if (controller.signal.aborted) return;
      latest.current.onChange({ ...latest.current.block, path });
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error("Video upload failed", err);
      setError("upload");
    }
    setPercent(null);
  };

  const busy = percent !== null;
  return (
    <div className="photo-editor">
      {block.path && (
        <video
          className="video-editor-thumb"
          key={block.path}
          src={videoUrl(block.path)}
          controls
          playsInline
          preload="metadata"
          onError={() => setError("play")}
        />
      )}
      <div className="photo-editor-side">
        <input
          ref={inputRef}
          type="file"
          accept={Object.keys(VIDEO_TYPES).join(",")}
          hidden
          onChange={(e) => choose(e.target.files?.[0])}
        />
        <div className="media-actions">
          <button type="button" className="btn btn-small" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy
              ? t("admin.uploading") + " " + percent + " %"
              : "🎬 " + t(block.path ? "admin.replaceVideo" : "admin.chooseVideo")}
          </button>
          {block.path && <DownloadLink kind="video" path={block.path} />}
        </div>
        {busy && <progress className="upload-progress" max={100} value={percent} aria-label={t("admin.uploading")} />}
        {error ? (
          <p className="form-error">{t("admin.videoError." + error, { mb: MAX_VIDEO_MB })}</p>
        ) : (
          <p className="hint">{t("admin.videoHint", { mb: MAX_VIDEO_MB })}</p>
        )}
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
