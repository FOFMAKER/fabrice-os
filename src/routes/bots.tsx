import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpRight, Github, Mail, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

import {
  CommandMenu,
  FolioMain,
  PageBody,
  SectionLabel,
  SiteNav,
  type CommandEntry,
} from "@/components/folio";
import { SoccerPlayground } from "@/components/SoccerPlayground";
import { useFolioTheme } from "@/hooks/use-folio-theme";
import { BOTS, formatBotNames, isLiveBot, X_HANDLE, X_PROFILE } from "@/lib/bots";
import { GITHUB_PROFILE, RESUME_HREF, UPDATED_STAMP } from "@/lib/career-os";
import { cn } from "@/lib/utils";

const TITLE = "Bots · Fabrice Fidel";
const DESCRIPTION =
  "Public Grok Bots from Fabrice Fidel: HomePilot, Kilo, and BusySignal. Open a live bot on x.ai.";

const COMMANDS: CommandEntry[] = [
  { cmd: "whoami", out: "Fabrice Fidel, Product Designer, Product Builder", target: null },
  { cmd: "home", out: "→ Design. Build. Ship.", target: "home" },
  { cmd: "bots", out: "→ HomePilot · Kilo · BusySignal", target: "bots" },
  { cmd: "theme", out: "→ toggling theme", target: null },
];

export const Route = createFileRoute("/bots")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BotsPage,
});

function chicagoStamp(d = new Date()) {
  const t = d.toLocaleTimeString("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return { caption: `it's ${t.toLowerCase()} in chicago.` };
}

function BotsPage() {
  const { light, setLight, muted, setMuted } = useFolioTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [stamp, setStamp] = useState({ caption: "" });
  const live = BOTS.filter(isLiveBot);
  const soon = BOTS.filter((b) => !isLiveBot(b));

  useEffect(() => {
    const tick = () => setStamp(chicagoStamp());
    tick();
    const i = setInterval(tick, 1000 * 20);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (cmd: string) => {
    if (cmd === "theme") setLight((v) => !v);
    if (cmd === "home") void navigate({ to: "/" });
    if (cmd === "bots") document.getElementById("bots")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <FolioMain>
      <SiteNav
        light={light}
        onToggleTheme={() => setLight((v) => !v)}
        onOpenCommand={() => setOpen(true)}
      />
      <PageBody>
        <section className="max-w-[44rem] pb-4 pt-8 sm:pt-16">
          <p className="font-mono text-[12px] tracking-[0.14em] text-muted-ink uppercase">
            {UPDATED_STAMP}
          </p>
          <h1 className="mt-5 font-display text-[clamp(40px,7vw,72px)] font-semibold leading-[0.94] tracking-[-0.05em]">
            Grok Bots.
          </h1>
          <p className="mt-6 max-w-[38rem] text-[18px] leading-7 text-muted-ink">
            Public Grok Bots I build in the open, from{" "}
            <a href={X_PROFILE} target="_blank" rel="noreferrer" className="link-underline">
              @{X_HANDLE}
            </a>
            .
            {live.length > 0
              ? ` ${formatBotNames(live)} ${live.length === 1 ? "is" : "are"} live on x.ai.`
              : ""}
            {soon.length > 0
              ? ` ${formatBotNames(soon)} ${soon.length === 1 ? "is" : "are"} coming soon.`
              : ""}
          </p>
          <p className="mt-4 max-w-[38rem] text-[15px] leading-7 text-muted-ink">
            Each bot is a specialist. Open a live one in a new tab
            {soon.length > 0 ? ", or check back when the next share link is exported." : "."}
          </p>
        </section>

        <SectionLabel label="Bots" id="bots" />
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {BOTS.map((bot, i) => {
            const liveBot = isLiveBot(bot);
            const orphan = i === BOTS.length - 1 && BOTS.length % 2 === 1;
            return (
              <article
                key={bot.id}
                className={cn("bento-card flex flex-col p-6 sm:p-7", orphan && "lg:col-span-2")}
              >
                <div className="flex items-center gap-2">
                  <h2 className="text-[22px] font-semibold tracking-[-0.03em]">{bot.name}</h2>
                  {liveBot ? (
                    <span className="font-mono text-[11px] text-positive">live</span>
                  ) : (
                    <span className="chip cursor-default opacity-70">coming soon</span>
                  )}
                </div>
                <p className="mt-3 text-[20px] font-semibold leading-[1.2] tracking-[-0.03em]">
                  {bot.headline}
                </p>
                <p className="mt-3 text-[15px] leading-6 text-muted-ink">{bot.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {bot.tags.map((t) => (
                    <span key={t} className="chip cursor-default">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="mt-auto pt-6 font-mono text-[11px] text-muted-ink">{bot.kicker}</p>
                {liveBot ? (
                  <a
                    href={bot.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex w-fit items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[12px] no-underline hover:border-ink/30"
                  >
                    Open on x.ai <ArrowUpRight size={12} />
                  </a>
                ) : (
                  <p className="mt-4 font-mono text-[12px] text-muted-ink">
                    Public share link not exported yet.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </PageBody>

      <footer id="footer" className="mt-16 border-t border-line">
        <div
          className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8"
          style={{ maxWidth: 1080 }}
        >
          <p className="min-w-0 font-mono text-[12px] text-muted-ink">
            <Link to="/" className="link-underline">
              home
            </Link>
            <span className="mx-2 text-line">·</span>
            Grok Bots from @{X_HANDLE}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMuted((v) => !v)}
              aria-label={muted ? "Unmute" : "Mute"}
              aria-pressed={muted}
              className="icon-btn rounded-full p-1.5"
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <a
              href={X_PROFILE}
              target="_blank"
              rel="noreferrer"
              aria-label={`X, @${X_HANDLE}`}
              className="icon-btn font-mono text-[12px] no-underline"
            >
              @{X_HANDLE}
            </a>
            <a
              href={GITHUB_PROFILE}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="icon-btn"
            >
              <Github size={14} />
            </a>
            <a href="mailto:febreazy@gmail.com" aria-label="Email" className="icon-btn">
              <Mail size={14} />
            </a>
            {RESUME_HREF && (
              <a href={RESUME_HREF} aria-label="Download résumé" className="icon-btn">
                <ArrowDownToLine size={14} />
              </a>
            )}
          </div>
        </div>
        <div
          className="mx-auto w-full px-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8"
          style={{ maxWidth: 1080 }}
        >
          <SoccerPlayground
            muted={muted}
            light={light}
            onTheme={setLight}
            captionClock={stamp.caption}
          />
        </div>
      </footer>

      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        commands={COMMANDS}
        jumps={[["Jump to bots", "bots"]]}
        onRun={run}
        onJump={(id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
        onTheme={() => setLight((v) => !v)}
        onNavigateBots={() =>
          document.getElementById("bots")?.scrollIntoView({ behavior: "smooth" })
        }
        onOpenStory={() => {
          void navigate({ to: "/", hash: "stories" });
        }}
        onOpenChapter={() => {
          void navigate({ to: "/", hash: "book" });
        }}
      />
    </FolioMain>
  );
}
