"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { b64encode } from "@/lib/codec";
import { PERSONAS, DEFAULT_PERSONA, type PersonaId } from "@/lib/personas";
import { promptOfTheDay } from "@/lib/prompts";
import { RAGE_KPS, RAGE_NAMES, rageLevel } from "@/lib/rage";
import { Splat, Toy } from "./toy";
import { Tag } from "./tag";

type Status = "composing" | "burning" | "empty";

const IDLE_BURN_MS = 2600;
const ARM_MS = 900;

const PASS_URL = process.env.NEXT_PUBLIC_RAGE_PASS_URL || "";
const TIP_URL = process.env.NEXT_PUBLIC_TIP_URL || "";

const PASS_NOTES: Record<string, string> = {
  ok: "Rage Pass is on. Pop more, and keep any tag you like.",
  unpaid: "That payment did not go through, so there is no pass yet.",
  invalid: "That activation link is broken. Open the one from your checkout again.",
  unconfigured: "Rage Pass is not available here yet.",
};

type Stats = { rage: number; kps: number; seconds: number };

export default function Home() {
  const [text, setText] = useState("");
  const [persona, setPersona] = useState<PersonaId>(DEFAULT_PERSONA);
  const [status, setStatus] = useState<Status>("empty");
  const [line, setLine] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  // `rage` is how fast the keys are going right now. `heat` is the peak of this rant:
  // it sets the face and the colours, and only ever climbs until the next one.
  const [rage, setRage] = useState(0);
  const [heat, setHeat] = useState(0);
  const [armed, setArmed] = useState(false);
  const [held, setHeld] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [pass, setPass] = useState(false);
  const [meltdowns, setMeltdowns] = useState<number | null>(null);
  const [daily, setDaily] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [framedUrl, setFramedUrl] = useState<string | null>(null);
  const [framing, setFraming] = useState(false);

  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rageTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const burningRef = useRef(false);
  const textRef = useRef("");
  const keyTimes = useRef<number[]>([]);
  const audioCtx = useRef<AudioContext | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const toy = useRef<HTMLDivElement>(null);
  const spring = useRef({ x: 0, v: 0, frame: 0 });
  const touch = useRef(false);
  const calmMotion = useRef(false);

  // Peak stats for the current compose, reset on every fresh burn.
  const peak = useRef({ rage: 0, kps: 0, startedAt: 0, peakAt: 0 });

  useEffect(() => {
    // Not autoFocus: React skips it when it hydrates a prerendered page.
    field.current?.focus({ preventScroll: true });
    setDaily(promptOfTheDay());
    setCanShare(typeof navigator.share === "function");
    touch.current = window.matchMedia("(pointer: coarse)").matches;
    calmMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flag = new URLSearchParams(window.location.search).get("pass");
    if (flag && PASS_NOTES[flag]) {
      setNotice(PASS_NOTES[flag]);
      window.history.replaceState(null, "", window.location.pathname);
    }
    fetch("/api/burn")
      .then((r) => r.json())
      .then((d) => {
        setPass(Boolean(d?.pass));
        if (typeof d?.meltdowns === "number") setMeltdowns(d.meltdowns);
      })
      .catch(() => {
        /* counters are decorative */
      });
  }, []);

  const ensureCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx.current) audioCtx.current = new Ctx();
    if (audioCtx.current.state === "suspended") void audioCtx.current.resume();
    return audioCtx.current;
  }, []);

  // Rage decays on its own, so the meter falls back to calm when the typing stops.
  const sampleRage = useCallback(() => {
    const cutoff = Date.now() - 1000;
    keyTimes.current = keyTimes.current.filter((t) => t > cutoff);
    // Thumbs top out at roughly half the speed of ten fingers.
    // ponytail: flat x2, split the thresholds per device if phones feel off.
    const level = rageLevel(keyTimes.current.length * (touch.current ? 2 : 1));
    setRage(level);
    return level;
  }, []);

  const bumpRage = useCallback(() => {
    const now = Date.now();
    keyTimes.current.push(now);
    if (!peak.current.startedAt) peak.current.startedAt = now;
    const level = sampleRage();
    const kps = keyTimes.current.length;
    if (kps > peak.current.kps) peak.current.kps = kps;
    if (level >= peak.current.rage) {
      peak.current.rage = level;
      peak.current.peakAt = now;
    }
    setHeat(peak.current.rage);
    if (!rageTimer.current) {
      rageTimer.current = setInterval(() => {
        if (sampleRage() === 0 && rageTimer.current) {
          clearInterval(rageTimer.current);
          rageTimer.current = null;
        }
      }, 120);
    }
    return level;
  }, [sampleRage]);

  // Every key kicks one spring, so fast typing piles up into one continuous wobble.
  const squish = useCallback(() => {
    const s = spring.current;
    if (calmMotion.current) return;
    s.v += 0.32;
    if (s.frame) return;
    const step = () => {
      s.v = (s.v - s.x * 0.16) * 0.84;
      s.x = Math.max(-1.4, Math.min(1.4, s.x + s.v));
      const still = Math.abs(s.x) < 0.004 && Math.abs(s.v) < 0.004;
      if (still) s.x = s.v = 0;
      toy.current?.style.setProperty("--sq", s.x.toFixed(4));
      s.frame = still ? 0 : requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
  }, []);

  const playTick = useCallback(
    (level: number) => {
      if (!soundOn) return;
      const ctx = ensureCtx();
      if (!ctx) return;

      const heat = level / (RAGE_KPS.length - 1);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const peakGain = 0.035 + heat * 0.075;
      const decay = 0.06 / (1 + heat);
      osc.type = "sine";
      // Pitch bends up inside each tick, which is what makes rubber squeak.
      const pitch = (240 + Math.random() * 140) * (1 + heat);
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.7, now + decay);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.01);
    },
    [soundOn, ensureCtx]
  );

  const playPop = useCallback(() => {
    if (!soundOn) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.frequency.setValueAtTime(520, now);
    thump.frequency.exponentialRampToValueAtTime(50, now + 0.14);
    thumpGain.gain.setValueAtTime(0.3, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    thump.connect(thumpGain).connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.2);
    const size = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(120, now + 0.5);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.5);
  }, [soundOn, ensureCtx]);

  const clearTimers = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (armTimer.current) clearTimeout(armTimer.current);
    if (spring.current.frame) cancelAnimationFrame(spring.current.frame);
    spring.current.frame = 0;
    if (rageTimer.current) clearInterval(rageTimer.current);
    rageTimer.current = null;
    idleTimer.current = null;
    armTimer.current = null;
  }, []);

  const dropTag = useCallback(() => {
    setLine(null);
    setShareUrl(null);
    setStats(null);
    setFramedUrl(null);
    setHeld(false);
    setHeat(peak.current.rage);
  }, []);

  const burn = useCallback(
    async (value: string) => {
      if (burningRef.current) return;
      burningRef.current = true;
      setStatus("burning");
      setError(null);
      setLine(null);
      setFramedUrl(null);
      setHeld(false);
      setArmed(false);
      if (armTimer.current) clearTimeout(armTimer.current);
      if (touch.current) field.current?.blur();
      playPop();

      const snapshot: Stats = {
        rage: peak.current.rage,
        kps: peak.current.kps,
        seconds: peak.current.startedAt
          ? Math.max(0, peak.current.peakAt - peak.current.startedAt) / 1000
          : 0,
      };

      try {
        const res = await fetch("/api/burn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: value, persona, rage: snapshot.rage }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "It would not pop. Try again.");
        setLine(data.line);
        setStats(snapshot);
        if (typeof data?.meltdowns === "number") setMeltdowns(data.meltdowns);
        if (typeof data?.pass === "boolean") setPass(data.pass);

        const q = new URLSearchParams({
          l: b64encode(data.line),
          p: persona,
          r: String(snapshot.rage),
          k: String(snapshot.kps),
          s: snapshot.seconds.toFixed(1),
        });
        setShareUrl(`${window.location.origin}/receipt?${q.toString()}`);
        setCopied(false);

        setText("");
        textRef.current = "";
        peak.current = { rage: 0, kps: 0, startedAt: 0, peakAt: 0 };
        setStatus("empty");
      } catch (e: any) {
        setError(e?.message || "Something went wrong.");
        setStatus(value.trim() ? "composing" : "empty");
      } finally {
        burningRef.current = false;
      }
    },
    [persona, playPop]
  );

  const armIdle = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (armTimer.current) clearTimeout(armTimer.current);
    setArmed(false);
    armTimer.current = setTimeout(() => setArmed(true), ARM_MS);
    idleTimer.current = setTimeout(() => {
      if (textRef.current.trim()) burn(textRef.current);
    }, IDLE_BURN_MS);
  }, [burn]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setText(value);
    textRef.current = value;
    setError(null);
    setStatus(value.trim() ? "composing" : "empty");
    setLine(null);
    setShareUrl(null);
    setFramedUrl(null);
    setStats(null);
    playTick(bumpRage());
    squish();
    if (value.trim()) {
      armIdle();
      return;
    }
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (armTimer.current) clearTimeout(armTimer.current);
    setArmed(false);
    peak.current = { rage: 0, kps: 0, startedAt: 0, peakAt: 0 };
    setHeat(0);
  };

  const again = () => {
    // Flushed so the focus stays inside the tap, or phones will not open the keyboard.
    flushSync(dropTag);
    field.current?.focus();
  };

  const share = async () => {
    const url = framedUrl || shareUrl;
    if (!url || !line) return;
    try {
      await navigator.share({ title: "Rage Typing", text: line, url });
    } catch {
      /* share sheet dismissed */
    }
  };

  const handleBurnClick = () => {
    if (!text.trim()) {
      squish();
      field.current?.focus();
      return;
    }
    if (idleTimer.current) clearTimeout(idleTimer.current);
    burn(text);
  };

  const copyLink = async () => {
    const url = framedUrl || shareUrl;
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const frameBurn = async () => {
    if (!line || !stats || framing) return;
    setFraming(true);
    try {
      const res = await fetch("/api/frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line, persona, ...stats }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not keep that tag. Try again.");
      setFramedUrl(`${window.location.origin}/r/${data.id}`);
    } catch (e: any) {
      setError(e?.message || "Could not keep that tag. Try again.");
    } finally {
      setFraming(false);
    }
  };

  useEffect(() => () => clearTimers(), [clearTimers]);

  const popped = status === "burning" || line !== null;
  const picture =
    line &&
    `/api/og?${new URLSearchParams({ l: b64encode(line), p: persona, r: String(heat), k: String(stats?.kps ?? 0), s: (stats?.seconds ?? 0).toFixed(1), v: "story" })}`;

  return (
    <main className="stage" data-rage={heat}>
      <header className="head">
        <h1 className="logo">
          rage <br />
          typing
        </h1>
        <p>Type at it. Stop, and it pops. One honest sentence is all that&apos;s left.</p>
      </header>

      {notice && (
        <p className="notice" role="status">
          {notice}{" "}
          {!pass && PASS_URL && <a href={PASS_URL}>Get the Rage Pass</a>}
        </p>
      )}

      <div
        className="toy"
        ref={toy}
        data-live={rage}
        data-armed={armed || undefined}
        data-popped={popped || undefined}
        data-waiting={status === "burning" || undefined}
        style={{ "--swell": 0.9 + (Math.min(text.length, 240) / 240) * 0.07 + heat * 0.012 } as React.CSSProperties}
      >
        {popped && <Splat />}
        <label>
          <span className="squish">
            <Toy level={heat} />
          </span>
          <span className="belly">
            <textarea
              ref={field}
              className="rage"
              rows={2}
              placeholder={daily ? `Go off. Today: ${daily}` : "Go off."}
              value={text}
              onChange={handleChange}
              readOnly={popped}
              maxLength={2000}
              spellCheck={false}
              data-long={text.length > 180 ? 2 : text.length > 60 ? 1 : 0}
              aria-label="Your rant"
            />
          </span>
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="pop" onClick={handleBurnClick} disabled={popped}>
          Pop it
        </button>
      </div>

      <div className="mood">
        <p
          className="mood-name"
          role="progressbar"
          aria-label="Rage level"
          aria-valuemin={0}
          aria-valuemax={RAGE_NAMES.length - 1}
          aria-valuenow={heat}
          aria-valuetext={RAGE_NAMES[heat]}
        >
          {RAGE_NAMES[heat]}
        </p>
        <button className="pill sound" onClick={() => setSoundOn((s) => !s)} aria-pressed={soundOn}>
          {soundOn ? "Sound on" : "Sound off"}
        </button>
      </div>

      <div className="who" role="group" aria-labelledby="who-label">
        <span className="who-label" id="who-label">
          Who talks back?
        </span>
        {PERSONAS.map((p) => (
          <button
            key={p.id}
            className={`pill${persona === p.id ? " active" : ""}`}
            onClick={() => setPersona(p.id)}
            aria-pressed={persona === p.id}
            disabled={popped}
          >
            {p.label}
          </button>
        ))}
      </div>

      <section
        className="left"
        aria-live="polite"
        data-held={held || undefined}
        onPointerDown={() => setHeld(true)}
        onClick={() => setHeld(true)}
      >
        {status === "burning" && <p className="wait">Reading what&apos;s left…</p>}
        {line && (
          <Tag
            line={line}
            from={PERSONAS.find((p) => p.id === persona)?.label}
            stats={stats ?? undefined}
          >
            <div className="tag-actions">
              {canShare && (
                <button className="btn main" onClick={share}>
                  Send it
                </button>
              )}
              <button className={`btn${canShare ? "" : " main"}`} onClick={copyLink}>
                {copied ? "Copied" : "Copy link"}
              </button>
              <a className="btn" href={picture!} download="ragetyping.png">
                Save pic
              </a>
              {pass && !framedUrl && (
                <button className="btn" onClick={frameBurn} disabled={framing}>
                  {framing ? "Keeping…" : "Keep forever"}
                </button>
              )}
              <button className="btn" onClick={again}>
                Go again
              </button>
            </div>
            {framedUrl ? (
              <p className="fuse">Kept. This link never expires.</p>
            ) : (
              <p className="fuse">
                {held ? "Holding it for you." : "Gone in a sec. Tap to hold it."}
                <i onAnimationEnd={dropTag} />
              </p>
            )}
          </Tag>
        )}
      </section>

      <footer className="foot">
        <p>We never store what you type. An AI reads it once to answer you.</p>
        <div className="foot-links">
          {meltdowns !== null && meltdowns > 0 && (
            <span>{meltdowns.toLocaleString("en-US")} meltdowns today</span>
          )}
          {TIP_URL && (
            <a href={TIP_URL} rel="noreferrer noopener" target="_blank">
              Tip the servers
            </a>
          )}
          {!pass && PASS_URL && <a href={PASS_URL}>Rage Pass</a>}
          <a href="https://www.cyberdinesystems.be/" rel="noreferrer noopener" target="_blank">
            Made by Cyberdine Systems
          </a>
        </div>
      </footer>
    </main>
  );
}
