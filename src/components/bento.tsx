import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Home, Shield, Activity } from "lucide-react";
import type { ReactNode } from "react";

import { ParkrPreview } from "@/components/ParkrPreview";
import { BOTS, isLiveBot } from "@/lib/bots";
import { PARKR, PARKR_APP_STORE, STORIES } from "@/lib/career-os";
import { cn } from "@/lib/utils";

function ViewLink({ href, label }: { href: string; label: string }) {
  const cls =
    "inline-flex items-center gap-1 rounded-full border border-line bg-paper/40 px-3 py-1.5 text-[12px] tracking-[-0.01em] text-ink no-underline transition-colors hover:border-ink/30";
  if (href.startsWith("http") || href.startsWith("/#") || href.startsWith("#")) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className={cls}
      >
        {label} <ArrowUpRight size={12} />
      </a>
    );
  }
  return (
    <Link to={href} className={cls}>
      {label} <ArrowUpRight size={12} />
    </Link>
  );
}

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <article className={cn("bento-card flex flex-col p-6 sm:p-7", className)}>{children}</article>
  );
}

function Meta({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[11px] tracking-[0.04em] text-muted-ink">{children}</p>;
}

export function ShowcaseBento() {
  const home = BOTS.find((b) => b.id === "homepilot")!;
  const kilo = BOTS.find((b) => b.id === "kilo")!;
  const busy = BOTS.find((b) => b.id === "busysignal")!;
  const fit = STORIES[0]!;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Meta>{PARKR.kicker}</Meta>
            <h3 className="mt-2 text-[26px] font-semibold leading-[1.12] tracking-[-0.035em]">
              {PARKR.name}
            </h3>
            <p className="mt-2 max-w-[34ch] text-[15px] leading-6 text-muted-ink">{PARKR.line}</p>
          </div>
          <ViewLink href={PARKR_APP_STORE} label="View project" />
        </div>
        <div className="mt-6">
          <ParkrPreview />
        </div>
      </Card>

      <Card className="lg:col-span-5">
        <Meta>{fit.status}</Meta>
        <h3 className="mt-2 text-[26px] font-semibold leading-[1.12] tracking-[-0.035em]">
          {fit.name}
        </h3>
        <p className="mt-3 text-[15px] leading-6 text-muted-ink">{fit.summary}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-8">
          {fit.tags.map((t) => (
            <span key={t} className="chip cursor-default">
              {t}
            </span>
          ))}
        </div>
        <div className="pt-5">
          <ViewLink href="/#stories" label="Read the story" />
        </div>
      </Card>

      <Card className="lg:col-span-5">
        <div className="flex items-center gap-2 text-muted-ink">
          <Home size={16} />
          <span className="text-[14px] font-medium tracking-[-0.01em] text-ink">{home.name}</span>
        </div>
        <h3 className="mt-4 text-[22px] font-semibold leading-[1.15] tracking-[-0.03em]">
          {home.headline}
        </h3>
        <p className="mt-auto pt-8 font-mono text-[11px] text-muted-ink">{home.kicker}</p>
        <div className="pt-4">
          <ViewLink href={isLiveBot(home) ? home.href : "/bots"} label="View project" />
        </div>
      </Card>

      <Card className="lg:col-span-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-stretch">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-2 text-muted-ink">
              <Activity size={16} />
              <span className="text-[14px] font-medium tracking-[-0.01em] text-ink">
                {busy.name}
              </span>
            </div>
            <h3 className="mt-4 max-w-[22ch] text-[22px] font-semibold leading-[1.15] tracking-[-0.03em]">
              {busy.headline}
            </h3>
            <div className="mt-8 space-y-1.5 text-[13px] text-muted-ink">
              <p className="text-[12px] tracking-[-0.01em] text-ink/80">Network Overview</p>
              <p className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-positive" /> Secure
              </p>
              <p className="font-mono text-[12px]">23 Devices · 4 Networks</p>
            </div>
            <p className="mt-auto pt-6 font-mono text-[11px] text-muted-ink">{busy.kicker}</p>
            <div className="pt-4">
              <ViewLink href={isLiveBot(busy) ? busy.href : "/bots"} label="View project" />
            </div>
          </div>
          <RouterMark />
        </div>
      </Card>

      <Card className="lg:col-span-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-muted-ink">
              <Shield size={16} />
              <span className="text-[14px] font-medium tracking-[-0.01em] text-ink">
                {kilo.name}
              </span>
            </div>
            <h3 className="mt-4 text-[22px] font-semibold leading-[1.15] tracking-[-0.03em]">
              {kilo.headline}
            </h3>
            <p className="mt-3 text-[15px] leading-6 text-muted-ink">{kilo.description}</p>
            <p className="mt-5 font-mono text-[11px] text-muted-ink">{kilo.kicker}</p>
          </div>
          <ViewLink href={isLiveBot(kilo) ? kilo.href : "/bots"} label="View project" />
        </div>
      </Card>
    </div>
  );
}

function RouterMark() {
  return (
    <div
      aria-hidden
      className="relative mx-auto h-[140px] w-[180px] shrink-0 sm:h-[168px] sm:w-[210px]"
    >
      <div className="absolute inset-x-8 bottom-2 h-8 rounded-[40%] bg-black/40 blur-md" />
      <div className="absolute bottom-6 left-1/2 h-[72px] w-[128px] -translate-x-1/2 rounded-[18px] border border-white/10 bg-gradient-to-b from-[#2a2a2e] to-[#121214] shadow-[inset_0_1px_0_rgb(255_255_255_/_12%)]">
        <span className="absolute left-4 top-3 h-1.5 w-1.5 rounded-full bg-positive/80" />
      </div>
      <div className="absolute bottom-[86px] left-[42px] h-[46px] w-[3px] rounded-full bg-gradient-to-b from-[#9aa0a8] to-[#3a3d42]" />
      <div className="absolute bottom-[86px] right-[42px] h-[46px] w-[3px] rounded-full bg-gradient-to-b from-[#9aa0a8] to-[#3a3d42]" />
    </div>
  );
}
