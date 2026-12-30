import type { CSSProperties } from "react";

// One entry per rage level, calm to MELTDOWN. layout.tsx turns these into CSS
// variables and the link image reads them directly.
export const INK = "#2b0616";
export const GROUND = ["#8fd0ff", "#a5e8c4", "#e4ee6c", "#ffd84a", "#ffb93a", "#ff9d2e"];
export const GEL = ["#ff9ccb", "#ff8bbb", "#ff7aa6", "#ff6a80", "#ff5262", "#ff3650"];

export const BODY =
  "M500 8C742 8 962 104 987 334C1012 582 815 706 500 706C185 706 -12 582 13 334C38 104 258 8 500 8Z";

export const LEVEL_CSS =
  `:root{--ink:${INK};--ground:${GROUND[0]};--gel:${GEL[0]}}` +
  GROUND.map(
    (g, i) => `:root:has([data-rage="${i}"]){--ground:${g};--gel:${GEL[i]}}`
  ).join("");

// How far the brows drop and tilt, and how small the pupils shrink, per level.
const BROW = [
  { y: 24, tilt: 0 },
  { y: 22, tilt: 8 },
  { y: 20, tilt: 15 },
  { y: 20, tilt: 21 },
  { y: 22, tilt: 27 },
  { y: 24, tilt: 32 },
];
const PUPIL = [27, 26, 24, 21, 16, 10];

const line = { fill: "none", stroke: INK, strokeWidth: 15, strokeLinecap: "round" } as const;

function mouth(level: number) {
  switch (level) {
    case 0:
      return <path d="M222 206H298" {...line} />;
    case 1:
      return <path d="M216 214Q262 196 304 204" {...line} />;
    case 2:
      return <path d="M206 224Q260 182 314 224" {...line} />;
    case 3:
      return (
        <g>
          <rect x="192" y="188" width="136" height="50" rx="24" fill="#fff" stroke={INK} strokeWidth="13" />
          <path d="M194 213H326M226 190V236M260 190V236M294 190V236" fill="none" stroke={INK} strokeWidth="8" />
        </g>
      );
    case 4:
      return (
        <g>
          <path d="M184 238Q190 178 260 178Q330 178 336 238Q300 256 260 256Q220 256 184 238Z" fill={INK} />
          <path d="M206 200Q260 178 314 200L306 214Q260 200 214 214Z" fill="#fff" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M170 226Q170 164 260 164Q350 164 350 226Q350 266 260 266Q170 266 170 226Z" fill={INK} />
          <path d="M192 192Q260 160 328 192L318 208Q260 188 202 208Z" fill="#fff" />
          <path d="M214 252Q224 222 260 226Q296 222 306 252Q260 264 214 252Z" fill={GEL[2]} />
        </g>
      );
  }
}

/** Plain SVG with no classes on purpose: the link image renders this too. */
export function Face({ level, size }: { level: number; size?: number }) {
  const b = BROW[level];
  const r = PUPIL[level];
  return (
    <svg viewBox="0 0 520 280" width={size} height={size && (size * 280) / 520} aria-hidden="true">
      <ellipse cx="124" cy="112" rx="50" ry="60" fill="#fff" />
      <ellipse cx="396" cy="112" rx="50" ry="60" fill="#fff" />
      <circle cx="136" cy="126" r={r} fill={INK} />
      <circle cx="384" cy="126" r={r} fill={INK} />
      <circle cx={136 - r * 0.35} cy={126 - r * 0.4} r={r * 0.28} fill="#fff" />
      <circle cx={384 - r * 0.35} cy={126 - r * 0.4} r={r * 0.28} fill="#fff" />
      <path d="M62 34H186" {...line} strokeWidth={20} transform={`translate(0 ${b.y}) rotate(${b.tilt} 124 34)`} />
      <path d="M334 34H458" {...line} strokeWidth={20} transform={`translate(0 ${b.y}) rotate(${-b.tilt} 396 34)`} />
      {mouth(level)}
    </svg>
  );
}

function Body() {
  return (
    <svg className="toy-body" viewBox="0 0 1000 720" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id="gel" cx=".36" cy=".2" r=".95">
          <stop offset="0" className="gel-hi" />
          <stop offset=".5" className="gel-mid" />
          <stop offset="1" className="gel-lo" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <path d={BODY} fill="url(#gel)" />
      <path className="rim" d="M150 590C300 690 700 690 850 590C730 640 270 640 150 590Z" filter="url(#soft)" />
      <path d="M92 262C108 206 138 160 182 132" className="shine" />
      <path d="M78 338L80 322" className="shine" />
    </svg>
  );
}

// Angle in degrees, distance and size as a share of the toy, picked by hand so
// the splat reads as a burst instead of a ring.
const DROPS = [
  [8, 58, 11], [22, 47, 5], [62, 58, 8], [78, 50, 13], [101, 41, 5], [124, 58, 9], [151, 49, 6],
  [172, 61, 13], [192, 44, 6], [232, 56, 8], [247, 47, 12], [276, 52, 6], [308, 54, 10], [344, 47, 7],
];

export function Splat() {
  return (
    <div className="splat" aria-hidden="true">
      {DROPS.map(([a, d, s]) => {
        const rad = (a * Math.PI) / 180;
        return (
          <i
            key={a}
            style={
              {
                "--x": `${(Math.cos(rad) * d).toFixed(1)}cqw`,
                "--y": `${(Math.sin(rad) * d).toFixed(1)}cqh`,
                "--s": `${s}cqw`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

export function Toy({ level }: { level: number }) {
  return (
    <>
      <Body />
      <div className="toy-face">
        <Face level={level} />
      </div>
    </>
  );
}
