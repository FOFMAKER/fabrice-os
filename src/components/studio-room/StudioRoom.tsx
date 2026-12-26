import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { createStudioAudio, type TrackId } from "./studio-audio";
import type { StudioEngine } from "./studio-engine";
import { LIGHT_COLORS, type HotspotId, type LightName, type ViewPreset } from "./studio-types";

const LIGHTS: LightName[] = ["Ice", "Violet", "Rose", "Amber", "Mint"];
const TRACKS: { id: TrackId; label: string }[] = [
  { id: "blue-hour", label: "Blue Hour" },
  { id: "night-drive", label: "Night Drive" },
  { id: "slow-orbit", label: "Slow Orbit" },
];
const ROOM_VIEWS: { id: ViewPreset; label: string }[] = [
  { id: "console", label: "Center Console" },
  { id: "booth", label: "Vocal Booth" },
  { id: "lounge", label: "Lounge & Wave" },
  { id: "reset", label: "Reset" },
];

type Panel = "room" | "lighting" | "sound" | null;

export function StudioRoom({ muted }: { muted: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<StudioEngine | null>(null);
  const audioRef = useRef<ReturnType<typeof createStudioAudio> | null>(null);
  const hotspotRefs = useRef<Record<HotspotId, HTMLButtonElement | null>>({
    ceiling: null,
    wave: null,
    console: null,
    booth: null,
  });

  const [hint, setHint] = useState(true);
  const [panel, setPanel] = useState<Panel>(null);
  const [light, setLight] = useState<LightName>("Ice");
  const [brightness, setBrightness] = useState(0.92);
  const [soundOn, setSoundOn] = useState(false);
  const [track, setTrack] = useState<TrackId>("blue-hour");
  const [flip, setFlip] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const hideHint = useCallback(() => setHint(false), []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dead = false;
    let engine: StudioEngine | null = null;
    let ro: ResizeObserver | null = null;
    const audio = createStudioAudio();
    audioRef.current = audio;
    audio.setMuted(true);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    import("./studio-engine")
      .then(({ createStudioEngine }) => {
        if (dead || !hostRef.current) return;
        try {
          engine = createStudioEngine(hostRef.current, {
            hotspotEls: hotspotRefs.current,
            onFirstInteract: hideHint,
            onWebglLost: () => {
              console.error("Studio room WebGL context lost");
              if (!dead) setFailed(true);
            },
          });
        } catch (err) {
          console.error("Studio room failed to start", err);
          if (!dead) setFailed(true);
          return;
        }
        engine.setReducedMotion(mq.matches);
        engine.setLight("Ice", 0.92);
        engineRef.current = engine;
        setFailed(false);
        setReady(true);
        engine.resize();
        ro = new ResizeObserver(() => engine?.resize());
        ro.observe(hostRef.current);
      })
      .catch((err) => {
        console.error("Studio room module failed", err);
        setFailed(true);
      });

    const onMq = () => engineRef.current?.setReducedMotion(mq.matches);
    mq.addEventListener("change", onMq);

    let raf = 0;
    const pulse = () => {
      const level = audioRef.current?.getLevel() ?? 0;
      engineRef.current?.setSoundLevel(level);
      raf = requestAnimationFrame(pulse);
    };
    raf = requestAnimationFrame(pulse);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onMq);
      ro?.disconnect();
      engine?.dispose();
      engineRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, [hideHint]);

  useEffect(() => {
    engineRef.current?.setLight(light, brightness);
  }, [light, brightness]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const silent = muted || !soundOn;
    audio.setMuted(silent);
    if (!silent) audio.play(track);
    else audio.stop();
  }, [muted, soundOn, track]);

  const openPanel = (next: Panel) => {
    hideHint();
    setPanel((cur) => (cur === next ? null : next));
  };

  const onHotspot = (id: HotspotId) => {
    hideHint();
    const engine = engineRef.current;
    if (!engine) return;
    if (id === "ceiling") {
      engine.pulseCeiling();
      setPanel("lighting");
    } else if (id === "wave") {
      engine.pulseWave();
      setPanel("sound");
    } else if (id === "console") {
      engine.pulseConsole();
      engine.setView("console");
    } else {
      engine.pulseBooth();
      void audioRef.current?.ensure().then(() => {
        if (!muted) {
          setSoundOn(true);
          audioRef.current?.play(track);
        }
      });
    }
  };

  const playTrack = (id: TrackId) => {
    setTrack(id);
    setSoundOn(true);
    void audioRef.current?.ensure().then(() => {
      audioRef.current?.play(id);
      audioRef.current?.setMuted(muted);
    });
  };

  return (
    <div className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-paper to-transparent"
        aria-hidden="true"
      />
      <div className="relative h-[520px] w-full sm:h-[580px] lg:h-[640px]">
        <div ref={hostRef} className="absolute inset-0 h-full w-full bg-[#121318]" />

        {failed && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#161618] px-6 text-center">
            <p className="font-mono text-[12px] text-white/70">
              WebGL is unavailable, so the studio room cannot run in this browser.
            </p>
          </div>
        )}

        {hint && ready && !failed && (
          <p className="pointer-events-none absolute left-1/2 top-8 z-10 -translate-x-1/2 font-mono text-[11px] tracking-wide text-white/70 transition-opacity duration-700">
            {"↔ Drag to explore • Tap + to interact"}
          </p>
        )}

        {(
          [
            ["ceiling", "Ceiling light"],
            ["wave", "Soundwave wall"],
            ["console", "Studio console"],
            ["booth", "Vocal booth"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            ref={(el) => {
              hotspotRefs.current[id] = el;
            }}
            type="button"
            aria-label={label}
            onClick={() => onHotspot(id)}
            className="absolute left-0 top-0 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-white/10 text-[18px] leading-none text-white/90 opacity-0 shadow-[0_0_16px_rgba(255,255,255,0.12)] backdrop-blur-md transition-opacity duration-200 hover:bg-white/20"
          >
            +
          </button>
        ))}

        <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setFlip((v) => !v)}
            className="font-mono text-[11px] lowercase tracking-wide text-white/55 transition-transform duration-500 hover:text-white/80"
            style={{ transform: flip ? "rotateX(180deg)" : "none" }}
            aria-label="built by fabrice, flip signature"
          >
            built by fabrice
          </button>

          {panel === "lighting" && (
            <div className="mb-1 w-[min(360px,92vw)] rounded-2xl border border-white/15 bg-black/45 p-3 shadow-lg backdrop-blur-xl">
              <p className="mb-2 font-mono text-[10px] tracking-[0.12em] text-white/50">LIGHTING</p>
              <label className="mb-3 flex items-center gap-3 font-mono text-[11px] text-white/70">
                Brightness
                <input
                  type="range"
                  min={0.25}
                  max={1.35}
                  step={0.01}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="h-1 flex-1 cursor-pointer accent-white"
                />
              </label>
              <div className="flex justify-between gap-2">
                {LIGHTS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setLight(name)}
                    aria-label={name}
                    aria-pressed={light === name}
                    className={cn(
                      "flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 font-mono text-[10px] text-white/70",
                      light === name && "bg-white/10 text-white",
                    )}
                  >
                    <span
                      className="h-6 w-6 rounded-full border border-white/30"
                      style={{ background: LIGHT_COLORS[name] }}
                    />
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {panel === "room" && (
            <div className="mb-1 flex w-[min(420px,94vw)] flex-wrap justify-center gap-1.5 rounded-2xl border border-white/15 bg-black/45 p-2 shadow-lg backdrop-blur-xl">
              {ROOM_VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => engineRef.current?.setView(v.id)}
                  className="rounded-full px-3 py-1.5 font-mono text-[11px] text-white/75 hover:bg-white/10 hover:text-white"
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          {panel === "sound" && (
            <div className="mb-1 w-[min(360px,92vw)] rounded-2xl border border-white/15 bg-black/45 p-3 shadow-lg backdrop-blur-xl">
              <p className="mb-2 font-mono text-[10px] tracking-[0.12em] text-white/50">SOUND</p>
              <div className="flex flex-col gap-1">
                {TRACKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => playTrack(t.id)}
                    aria-pressed={soundOn && track === t.id}
                    className={cn(
                      "rounded-lg px-3 py-2 text-left font-mono text-[12px] text-white/75 hover:bg-white/10",
                      soundOn && track === t.id && "bg-white/12 text-white",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSoundOn(false)}
                  className="mt-1 rounded-lg px-3 py-2 text-left font-mono text-[12px] text-white/55 hover:bg-white/10"
                >
                  Mute
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/40 p-1 shadow-lg backdrop-blur-xl">
            {(
              [
                ["room", "Room"],
                ["lighting", "Lighting"],
                ["sound", "Sound"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => openPanel(id)}
                aria-pressed={panel === id}
                className={cn(
                  "rounded-full px-4 py-1.5 font-mono text-[12px] text-white/75 transition-colors",
                  panel === id && "bg-white/15 text-white",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
