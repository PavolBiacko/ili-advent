"use client";
import { DAY_COUNT } from "@/lib/config";

const COLORS = ["red", "green", "rose", "gold", "plum", "cream"];

function Padlock() {
  return (
    <svg className="padlock" viewBox="0 0 48 60" aria-hidden="true">
      <defs>
        <linearGradient id="lockGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.45" stopColor="#e8b84a" />
          <stop offset="1" stopColor="#a86f12" />
        </linearGradient>
      </defs>
      <path
        className="padlock-shackle"
        d="M13 27V17a11 11 0 0 1 22 0v10"
        fill="none"
        stroke="url(#lockGold)"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <rect x="5" y="25" width="38" height="31" rx="8" fill="url(#lockGold)" />
      <rect x="5" y="25" width="38" height="31" rx="8" fill="none" stroke="#7a4d08" strokeOpacity="0.35" />
      <path d="M24 34.5c-2.6-3.4-7.5-1.4-6.4 2.3.8 2.6 6.4 6.7 6.4 6.7s5.6-4.1 6.4-6.7c1.1-3.7-3.8-5.7-6.4-2.3z" fill="#9b1238" />
    </svg>
  );
}

/**
 * One day of the calendar, drawn as a wrapped present.
 * status: "locked" | "open" | "opened"
 */
export type TileStatus = "locked" | "open" | "opened";

interface GiftTileProps {
  day: number;
  status: TileStatus;
  unlocking: boolean;
  opening: boolean;
  shaking: boolean;
  /** Today's gift: drawn with a soft glow behind it. */
  today: boolean;
  label: string;
  onClick: () => void;
}

export default function GiftTile({ day, status, unlocking, opening, shaking, today, label, onClick }: GiftTileProps) {
  const isLast = day === DAY_COUNT;
  const color = isLast ? "gold" : COLORS[(day * 7) % COLORS.length];
  const cls = [
    "tile",
    "tile-" + color,
    "tile-" + status,
    isLast && "tile-big",
    unlocking && "tile-unlocking",
    opening && "tile-opening",
    shaking && "tile-shake",
    today && "tile-today",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={cls}
      style={{ "--i": day }}
      data-day={day}
      onClick={onClick}
      aria-label={label}
    >
      {today && <span className="today-halo" aria-hidden="true" />}
      <span className="gift" aria-hidden="true">
        <span className="gift-lid">
          <span className="gift-bow">
            <span className="bow-loop bow-left" />
            <span className="bow-loop bow-right" />
            <span className="bow-knot" />
          </span>
        </span>
        <span className="gift-body">
          <span className="gift-glow" />
        </span>
        <span className="gift-tag">{day}</span>
        {status === "opened" && <span className="gift-opened-heart">❤</span>}
        {isLast && <span className="gift-star">★</span>}
      </span>

      {(status === "locked" || unlocking) && (
        <span className="lock-overlay" aria-hidden="true">
          <Padlock />
        </span>
      )}

      {(unlocking || opening) && (
        <span className="burst" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="burst-dot" style={{ "--a": i * 30 + "deg" }} />
          ))}
        </span>
      )}
    </button>
  );
}
