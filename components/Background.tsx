// Winter night with falling snow, drifting hearts and a garland of lights.
// Positions come from a fixed pseudo-random sequence, so the server and the
// browser draw exactly the same thing.

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  // Rounded so every browser engine produces identical numbers.
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
}

const FLAKES = Array.from({ length: 60 }, (_, i) => ({
  left: seeded(i, 1) * 100,
  size: 3 + seeded(i, 2) * 6,
  duration: 9 + seeded(i, 3) * 14,
  delay: -seeded(i, 4) * 20,
  drift: (seeded(i, 5) - 0.5) * 80,
  opacity: 0.35 + seeded(i, 6) * 0.55,
}));

const HEARTS = Array.from({ length: 12 }, (_, i) => ({
  left: seeded(i, 7) * 100,
  size: 10 + seeded(i, 8) * 16,
  duration: 16 + seeded(i, 9) * 14,
  delay: -seeded(i, 10) * 30,
}));

const BULB_COLORS = ["#ff4d6d", "#ffd166", "#06d6a0", "#ff8fab", "#f9c74f"];
const BULBS = Array.from({ length: 18 }, (_, i) => ({
  x: (i + 0.5) * (100 / 18),
  y: 14 + Math.sin(((i + 0.5) / 18) * Math.PI * 6) * 6,
  color: BULB_COLORS[i % BULB_COLORS.length],
  delay: seeded(i, 11) * 3,
}));

export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />
      <div className="bg-glow bg-glow-3" />

      <svg className="garland" viewBox="0 0 100 30" preserveAspectRatio="none">
        <path
          d={"M0 12 " + BULBS.map((b) => "L" + b.x + " " + (b.y - 4)).join(" ") + " L100 12"}
          className="garland-wire"
        />
      </svg>
      <div className="bulbs">
        {BULBS.map((b, i) => (
          <span
            key={i}
            className="bulb"
            style={{
              left: b.x + "%",
              top: b.y * 2.2 + "px",
              "--bulb": b.color,
              animationDelay: b.delay + "s",
            }}
          />
        ))}
      </div>

      {HEARTS.map((h, i) => (
        <span
          key={"h" + i}
          className="float-heart"
          style={{
            left: h.left + "%",
            fontSize: h.size + "px",
            animationDuration: h.duration + "s",
            animationDelay: h.delay + "s",
          }}
        >
          ❤
        </span>
      ))}

      {FLAKES.map((f, i) => (
        <span
          key={"f" + i}
          className="flake"
          style={{
            left: f.left + "%",
            width: f.size + "px",
            height: f.size + "px",
            opacity: f.opacity,
            animationDuration: f.duration + "s",
            animationDelay: f.delay + "s",
            "--drift": f.drift + "px",
          }}
        />
      ))}

      <div className="snow-ground" />
    </div>
  );
}
