import { ImageResponse } from "next/og";
import { b64decode } from "@/lib/codec";
import { BAGEL_TTF } from "@/lib/og-font";
import { getPersona } from "@/lib/personas";
import { RAGE_NAMES } from "@/lib/rage";
import { BODY, Face, GEL, GROUND, INK } from "@/app/toy";

export const runtime = "nodejs";

const font = Uint8Array.from(atob(BAGEL_TTF), (c) => c.charCodeAt(0)).buffer;

const Drop = (x: number, y: number, s: number, fill: string) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: s,
      height: s * 0.8,
      borderRadius: "54% 46% 48% 52% / 58% 52% 48% 42%",
      display: "flex",
      background: fill,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: s * 0.24,
        top: s * 0.14,
        width: s * 0.17,
        height: s * 0.17,
        borderRadius: "50%",
        background: "#fff",
      }}
    />
  </div>
);

// Satori needs an explicit display on every element with more than one child,
// and Face is called as a function because it only accepts a plain <svg>.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  // "story" is the portrait picture people save, the default is the link preview.
  const story = params.get("v") === "story";
  const width = story ? 1080 : 1200;
  const height = story ? 1920 : 630;
  const options = {
    width,
    height,
    fonts: [{ name: "Bagel", data: font, weight: 400 as const, style: "normal" as const }],
  };
  const raw = params.get("l");

  // No line at all means this is the site card rather than someone's tag.
  if (!raw) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            position: "relative",
            background: GROUND[3],
            color: INK,
            fontFamily: "Bagel",
          }}
        >
          <svg
            viewBox="0 0 1000 720"
            width="800"
            height="576"
            style={{ position: "absolute", left: 480, top: 28 }}
          >
            <defs>
              <radialGradient id="g" cx="0.36" cy="0.2" r="0.95">
                <stop offset="0" stopColor="#ff8a95" />
                <stop offset="0.5" stopColor={GEL[4]} />
                <stop offset="1" stopColor="#f7465d" />
              </radialGradient>
              <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#fff" stopOpacity="0.32" />
              </linearGradient>
            </defs>
            <path d={BODY} fill="url(#g)" />
            <path d="M190 590C320 680 680 680 810 590C700 625 300 625 190 590Z" fill="url(#rim)" />
            <path
              d="M92 262C108 206 138 160 182 132"
              fill="none"
              stroke="#fff"
              strokeWidth="26"
              strokeLinecap="round"
              opacity="0.8"
            />
          </svg>
          <div style={{ display: "flex", position: "absolute", left: 650, top: 86 }}>
            {Face({ level: 4, size: 460 })}
          </div>
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: 600,
              top: 370,
              width: 560,
              justifyContent: "center",
              textAlign: "center",
              fontSize: 54,
              lineHeight: 1.05,
            }}
          >
            Type at it. Stop, and it pops.
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "absolute",
              left: 56,
              top: 190,
              fontSize: 124,
              lineHeight: 0.84,
            }}
          >
            <div style={{ display: "flex" }}>rage</div>
            <div style={{ display: "flex" }}>typing</div>
          </div>
        </div>
      ),
      options
    );
  }

  let line = "";
  try {
    if (raw.length <= 2000) line = b64decode(raw);
  } catch {
    line = "";
  }
  if (line.length > 240) line = line.slice(0, 239).replace(/\s+\S*$/, "") + "…";
  line ||= "This one already popped.";

  const rage = Math.min(5, Math.max(0, Math.round(Number(params.get("r"))) || 0));
  const kps = Math.min(99, Math.max(0, Math.round(Number(params.get("k"))) || 0));
  const seconds = Math.min(999, Math.max(0, Number(params.get("s")) || 0));
  const gel = GEL[rage];
  const size = (story ? 94 : 62) * (line.length > 150 ? 0.66 : line.length > 90 ? 0.82 : 1);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background: GROUND[rage],
          color: INK,
          fontFamily: "Bagel",
        }}
      >
        {Drop(width * -0.04, height * 0.1, 190, gel)}
        {Drop(width * 0.09, height * 0.02, 70, gel)}
        {Drop(width * 0.88, height * 0.02, 210, gel)}
        {Drop(width * 0.93, height * 0.46, 90, gel)}
        {Drop(width * -0.03, height * 0.62, 110, gel)}
        {Drop(width * 0.03, height * 0.88, 170, gel)}
        {Drop(width * 0.84, height * 0.86, 150, gel)}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: story ? 880 : 980,
            height: story ? 1360 : 520,
            padding: story ? "170px 64px 60px" : "36px 48px 34px",
            borderRadius: story ? 110 : 64,
            background: "#fff",
            position: "relative",
          }}
        >
          {story && (
            <div
              style={{
                position: "absolute",
                left: 411,
                top: 58,
                width: 58,
                height: 58,
                borderRadius: 29,
                background: GROUND[rage],
              }}
            />
          )}
          {story && (
            <svg
              viewBox="0 0 44 104"
              width="110"
              height="260"
              style={{ position: "absolute", left: 385, top: -145 }}
            >
              <path
                d="M22 96C12 74 20 62 22 56C2 40 4 6 22 6C40 6 42 40 22 56"
                fill="none"
                stroke={INK}
                strokeWidth="4"
              />
              <circle cx="22" cy="57" r="6" fill={INK} />
            </svg>
          )}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
              padding: story ? "30px 36px" : "12px 32px",
              borderRadius: 80,
              background: gel,
              fontSize: story ? 58 : 52,
            }}
          >
            {Face({ level: rage, size: story ? 300 : 190 })}
            <div style={{ display: "flex" }}>{RAGE_NAMES[rage]}</div>
          </div>
          <div style={{ display: "flex", fontSize: size, lineHeight: 1.12 }}>{line}</div>
          {story && kps > 0 && (
            <div style={{ display: "flex", fontSize: 38 }}>
              {`${kps} keys/sec, peaked in ${seconds.toFixed(1)}s`}
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: story ? 38 : 28,
            }}
          >
            <div style={{ display: "flex" }}>{getPersona(params.get("p")).label}</div>
            <div style={{ display: "flex" }}>ragetyping.com</div>
          </div>
        </div>
      </div>
    ),
    options
  );
}
