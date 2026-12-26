import { useState } from "react";

import { PARKR } from "@/lib/career-os";
import { cn } from "@/lib/utils";

const STEPS = PARKR.loop;

export function ParkrPreview() {
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(23);
  const current = STEPS[step]!;

  const go = (next: number) => {
    const i = ((next % STEPS.length) + STEPS.length) % STEPS.length;
    if (i === 1 && step !== 1) setCount((n) => n + 1);
    if (i === 3 && step !== 3) setCount((n) => Math.max(0, n - 1));
    setStep(i);
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
      <div className="relative mx-auto w-[min(100%,220px)] shrink-0">
        <div className="rounded-[28px] border border-line bg-[#1c1c1e] p-[10px] shadow-[inset_0_1px_0_rgb(255_255_255_/_12%)]">
          <div className="overflow-hidden rounded-[20px] bg-[#0b0b0d] px-3 pb-4 pt-3 text-[#f5f5f7]">
            <div className="mb-3 flex items-center justify-between font-mono text-[9px] tracking-[0.08em] text-white/50">
              <span>9:41</span>
              <span className="h-1.5 w-16 rounded-full bg-white/15" />
              <span>Park'r</span>
            </div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">
              {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
            </p>
            <h4 className="mt-1 text-[18px] font-semibold tracking-[-0.03em]">{current[0]}</h4>
            <div className="mt-3 min-h-[116px]">
              {step === 0 && <ScanFace />}
              {step === 1 && <ParkFace count={count} />}
              {step === 2 && <MemoryFace />}
              {step === 3 && <LeaveFace count={count} />}
            </div>
            <button
              type="button"
              onClick={() => go(step + 1)}
              className="mt-2 flex w-full items-center justify-center rounded-full bg-white py-2 text-[12px] font-medium text-black"
            >
              {step === STEPS.length - 1 ? "Start over" : "Continue"}
            </button>
          </div>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <ol className="space-y-1">
          {STEPS.map(([title, line], i) => (
            <li key={title}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "flex w-full gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                  i === step ? "bg-paper/80" : "hover:bg-paper/50",
                )}
              >
                <span className="w-6 shrink-0 font-mono text-[11px] leading-6 text-muted-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium leading-6 tracking-[-0.01em]">
                    {title}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-muted-ink">{line}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function ScanFace() {
  return (
    <div className="flex h-[116px] items-center justify-center">
      <div className="relative h-[84px] w-[84px] rounded-2xl border border-white/15 bg-white/[0.04] p-2">
        <div className="grid h-full w-full grid-cols-5 grid-rows-5 gap-[3px]">
          {Array.from({ length: 25 }, (_, i) => (
            <span
              key={i}
              className="rounded-[2px] bg-white"
              style={{ opacity: [0, 1, 4, 6, 8, 12, 18, 20, 24].includes(i) ? 1 : 0.18 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ParkFace({ count }: { count: number }) {
  const pct = Math.min(100, Math.round((count / 36) * 100));
  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-end justify-between">
        <p className="text-[11px] text-white/50">Live occupancy</p>
        <p className="font-mono text-[20px] tracking-[-0.04em]">{count}</p>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-[#30d158]" style={{ width: `${pct}%` }} />
      </div>
      <p className="rounded-xl bg-white/[0.06] px-3 py-2 font-mono text-[11px] text-[#30d158]">
        I just parked
      </p>
    </div>
  );
}

function MemoryFace() {
  return (
    <div className="space-y-2 pt-1 font-mono text-[12px]">
      <Row k="Floor" v="P3" />
      <Row k="Spot" v="128" />
      <Row k="Note" v="near elevator" />
    </div>
  );
}

function LeaveFace({ count }: { count: number }) {
  return (
    <div className="space-y-3 pt-1">
      <p className="rounded-xl bg-white/[0.06] px-3 py-2 font-mono text-[11px] text-white/70">
        I am leaving
      </p>
      <div className="flex items-end justify-between">
        <p className="text-[11px] text-white/50">Spaces free</p>
        <p className="font-mono text-[20px] tracking-[-0.04em]">{Math.max(0, 36 - count)}</p>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white/[0.05] px-3 py-2">
      <span className="text-white/45">{k}</span>
      <span>{v}</span>
    </div>
  );
}
