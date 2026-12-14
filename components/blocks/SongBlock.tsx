"use client";
// A record player frame that plays Deezer's free 30-second preview.
import { useEffect, useRef, useState } from "react";
import type { SongTrack } from "@/lib/blocks";
import { useLanguage } from "@/i18n/LanguageContext";
import type { EditorProps, ViewProps } from "./index";

/** Wait this long after the last keystroke before searching. */
const SEARCH_DELAY_MS = 400;

/** One search result from /api/admin/deezer. */
interface SearchResult extends SongTrack {
  hasPreview: boolean;
}

export function SongView({ block }: ViewProps<"song">) {
  const { t } = useLanguage();
  const track = block.track;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  // Stop the music when the gift closes.
  useEffect(() => () => audioRef.current?.pause(), []);

  const toggle = async () => {
    if (!track) return;
    setError("");
    if (playing) {
      audioRef.current?.pause();
      return;
    }
    try {
      if (!audioRef.current) {
        setLoading(true);
        // Preview links expire, so ask for a fresh one each time.
        const res = await fetch("/api/song/" + track.id);
        if (!res.ok) throw new Error();
        const { preview } = (await res.json()) as { preview: string };
        const audio = new Audio(preview);
        audio.addEventListener("play", () => setPlaying(true));
        audio.addEventListener("pause", () => setPlaying(false));
        audio.addEventListener("ended", () => {
          setPlaying(false);
          setProgress(0);
        });
        audio.addEventListener("timeupdate", () =>
          setProgress(audio.duration ? audio.currentTime / audio.duration : 0)
        );
        audioRef.current = audio;
      }
      await audioRef.current.play();
    } catch {
      audioRef.current = null;
      setError(t("song.unavailable"));
    } finally {
      setLoading(false);
    }
  };

  if (!track) return null;

  return (
    <div className={"gift-song" + (playing ? " playing" : "")}>
      <div className="vinyl" aria-hidden="true">
        <div className="vinyl-disc">
          {track.cover && (
            // eslint-disable-next-line @next/next/no-img-element -- Deezer cover
            <img src={track.cover} alt="" />
          )}
        </div>
        <div className="vinyl-arm" />
      </div>
      <div className="gift-song-info">
        <p className="gift-song-title">{track.title}</p>
        <p className="gift-song-artist">{track.artist}</p>
        <div className="gift-song-controls">
          <button
            type="button"
            className="play-btn"
            onClick={toggle}
            disabled={loading}
            aria-label={playing ? t("song.pause") : t("song.play")}
          >
            {loading ? <span className="spinner" /> : playing ? "❚❚" : "▶"}
          </button>
          <div className="song-progress" aria-hidden="true">
            <div style={{ width: progress * 100 + "%" }} />
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        {track.link && (
          <a className="gift-song-link" href={track.link} target="_blank" rel="noreferrer">
            {t("song.listenOn")} ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function SongEditor({ block, onChange }: EditorProps<"song">) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [searching, setSearching] = useState(!block.track);

  // Searches on its own a moment after you stop typing. A newer search
  // cancels the one still on its way, so results never arrive out of order.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      setError(false);
      try {
        const res = await fetch("/api/admin/deezer?q=" + encodeURIComponent(q), { signal: controller.signal });
        if (!res.ok) throw new Error();
        setResults(await res.json());
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const onQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults(null);
      setBusy(false);
      setError(false);
    }
  };

  if (block.track && !searching) {
    return (
      <div className="song-editor-picked">
        <SongView block={block} />
        <button type="button" className="btn btn-small btn-ghost" onClick={() => setSearching(true)}>
          {t("admin.change")}
        </button>
      </div>
    );
  }

  return (
    <div className="song-editor">
      {/* A div, not a form: this sits inside the day editor. */}
      <div className="song-search">
        <span className="song-search-icon" aria-hidden="true">
          🔍
        </span>
        <input
          className="field"
          type="search"
          value={query}
          placeholder={t("admin.searchPlaceholder")}
          aria-label={t("admin.search")}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        {busy && <span className="song-search-busy">{t("admin.searching")}</span>}
      </div>
      {error && <p className="form-error">{t("admin.searchError")}</p>}
      {!busy && results && results.length === 0 && <p className="hint">{t("admin.noResults")}</p>}
      {results && results.length > 0 && (
        <ul className="song-results">
          {results.map((r) => (
            <li key={r.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Deezer cover */}
              <img src={r.cover} alt="" width={48} height={48} />
              <div className="song-result-text">
                <strong>{r.title}</strong>
                <span>
                  {r.artist}
                  {!r.hasPreview && " · " + t("admin.noPreview")}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-small"
                onClick={() => {
                  onChange({
                    ...block,
                    track: {
                      id: r.id,
                      title: r.title,
                      artist: r.artist,
                      album: r.album,
                      cover: r.cover,
                      link: r.link,
                    },
                  });
                  setSearching(false);
                  setResults(null);
                }}
              >
                {t("admin.pick")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
