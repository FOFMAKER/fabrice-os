import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownToLine, Github, Mail, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ShowcaseBento } from "@/components/bento";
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
import {
  BOOK,
  BRAND,
  GITHUB_PROFILE,
  HERO_LINE,
  JOURNEY,
  PARKR,
  PRINCIPLES,
  PROCESS,
  RESUME_HREF,
  STORIES,
  UPDATED_STAMP,
  WORK,
  WRITING,
} from "@/lib/career-os";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fabrice Fidel, Product Designer" },
      { name: "description", content: BRAND },
      { property: "og:title", content: "Fabrice Fidel, Product Designer" },
      { property: "og:description", content: BRAND },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function chicagoStamp(d = new Date()) {
  const t = d.toLocaleTimeString("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const zone =
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", timeZoneName: "short" })
      .formatToParts(d)
      .find((p) => p.type === "timeZoneName")?.value ?? "CST";
  return {
    footer: `${t} ${zone} in Chicago`,
    caption: `it's ${t.toLowerCase()} in chicago.`,
  };
}

const COMMANDS: CommandEntry[] = [
  { cmd: "whoami", out: "Fabrice Fidel, Product Designer, Product Builder", target: null },
  { cmd: "bots", out: "→ HomePilot · Kilo · BusySignal", target: "bots" },
  { cmd: "work", out: "→ 2 roles · IBM, Park'r", target: "work" },
  { cmd: "now", out: "→ Park'r is live on the App Store", target: "now" },
  { cmd: "parkr", out: "→ scan → parked → find the car", target: "product" },
  { cmd: "stories", out: "→ Park'r shipped · That's My Fit in beta", target: "stories" },
  { cmd: "thinking", out: "→ listen → frame → make → validate → learn", target: "thinking" },
  { cmd: "journey", out: "→ Apple → IBM → product design and product building", target: "journey" },
  { cmd: "writing", out: "→ 4 drafts in progress", target: "writing" },
  { cmd: "book", out: "→ Product Book · 5 chapters", target: "book" },
  { cmd: "about", out: "→ positioning + evidence", target: "about" },
  { cmd: "contact", out: "github.com/FOFMAKER · febreazy@gmail.com", target: "footer" },
  { cmd: "theme", out: "→ toggling theme", target: null },
];

const PALETTE_JUMPS: [string, string][] = [
  { label: "Jump to work", id: "work" },
  { label: "Jump to Park'r", id: "product" },
  { label: "Jump to product stories", id: "stories" },
  { label: "Jump to product thinking", id: "thinking" },
  { label: "Jump to career journey", id: "journey" },
  { label: "Jump to writing", id: "writing" },
  { label: "Jump to product book", id: "book" },
  { label: "Jump to about", id: "about" },
].map((j) => [j.label, j.id]);

function Index() {
  const { light, setLight, muted, setMuted } = useFolioTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string>("whoami");
  const [output, setOutput] = useState<string>(COMMANDS[0]?.out ?? "");
  const [stamp, setStamp] = useState({ footer: "", caption: "" });
  const [active, setActive] = useState<string>("whoami");
  const [openStory, setOpenStory] = useState<string | null>(null);
  const [chapter, setChapter] = useState<string>(BOOK[0]?.id ?? "start-here");
  const [openAbout, setOpenAbout] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const tick = () => setStamp(chicagoStamp());
    tick();
    const i = setInterval(tick, 1000 * 20);
    return () => clearInterval(i);
  }, []);

  const run = useCallback(
    (cmd: string) => {
      const entry = COMMANDS.find((c) => c.cmd === cmd);
      if (!entry) return;
      setActive(cmd);
      if (timer.current) clearInterval(timer.current);
      setTyped("");
      setOutput("");
      let i = 0;
      timer.current = setInterval(() => {
        i += 1;
        setTyped(cmd.slice(0, i));
        if (i >= cmd.length) {
          if (timer.current) clearInterval(timer.current);
          setOutput(entry.out);
          if (cmd === "theme") setLight((v) => !v);
          if (cmd === "bots") {
            setTimeout(() => {
              void navigate({ to: "/bots" });
            }, 220);
            return;
          }
          if (entry.target) {
            setTimeout(() => {
              document.getElementById(entry.target!)?.scrollIntoView({ behavior: "smooth" });
            }, 220);
          }
        }
      }, 45);
    },
    [navigate, setLight],
  );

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

  const jump = (id: string) => {
    setOpen(false);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60);
  };

  const currentChapter = BOOK.find((c) => c.id === chapter) ?? BOOK[0]!;

  return (
    <FolioMain>
      <SiteNav
        light={light}
        onToggleTheme={() => setLight((v) => !v)}
        onOpenCommand={() => setOpen(true)}
      />
      <PageBody>
        <section className="max-w-[44rem] pb-6 pt-8 sm:pt-16">
          <p className="font-mono text-[12px] tracking-[0.14em] text-muted-ink uppercase">
            {UPDATED_STAMP}
          </p>
          <h1 className="mt-5 font-display text-[clamp(48px,8.4vw,88px)] font-semibold leading-[0.92] tracking-[-0.055em] text-ink">
            Design. Build. Ship.
          </h1>
          <p className="mt-6 max-w-[38rem] text-[19px] leading-7 text-muted-ink sm:text-[21px] sm:leading-8">
            {HERO_LINE}
          </p>
          <p className="mt-5 max-w-[40rem] text-[16px] leading-7 text-ink/85">{BRAND}</p>
          <p className="mt-4 max-w-[40rem] text-[15px] leading-7 text-muted-ink">
            Combining enterprise technology, AI, and human-centered design to solve real customer
            problems. In the open I&apos;m shipping{" "}
            <a href="#product" className="link-underline">
              Park'r
            </a>
            , plus public{" "}
            <Link to="/bots" className="link-underline">
              Grok Bots
            </Link>
            . Say hi on{" "}
            <a href={GITHUB_PROFILE} target="_blank" rel="noreferrer" className="link-underline">
              GitHub
            </a>{" "}
            or{" "}
            <a href="mailto:febreazy@gmail.com" className="link-underline">
              email
            </a>
            .
          </p>
        </section>

        <section className="mt-8 overflow-hidden rounded-[22px] border border-line bg-surface/80">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="ml-2 font-mono text-[12px] text-muted-ink">fabrice@folio ~</span>
          </div>
          <div className="min-h-[84px] space-y-3 px-4 py-4 font-mono text-[13px] leading-[18px]">
            <p>
              <span className="text-action">~ %</span> <span className="text-ink">{typed}</span>
              <span className="ml-0.5 inline-block h-[13px] w-[6px] translate-y-[2px] animate-pulse bg-ink/70 reduced:animate-none" />
            </p>
            {output && <p className="text-muted-ink">{output}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
            <span className="w-full font-mono text-[12px] text-muted-ink">click a command</span>
            {COMMANDS.map((c) => (
              <button
                key={c.cmd}
                onClick={() => run(c.cmd)}
                aria-label={`Run ${c.cmd}`}
                className={`chip ${active === c.cmd ? "border-ink/40 text-ink" : ""}`}
              >
                {c.cmd}
              </button>
            ))}
          </div>
        </section>

        <SectionLabel label="Now" id="now" />
        <p className="mt-6 max-w-[40rem] text-[16px] leading-7 text-muted-ink">
          <span className="text-ink">Park'r is live on the App Store.</span> Scan, parked, find the
          car. Next: occupancy as a confidence signal, and updates to the live occupancy surface.
        </p>

        <SectionLabel label="Work" id="work" />
        <div className="mt-10">
          <ShowcaseBento />
        </div>

        <div id="product" className="scroll-mt-24" />
        <div className="mt-16 space-y-12">
          {WORK.map((job) => (
            <div key={job.company} className="grid gap-3 sm:grid-cols-[140px_1fr] sm:gap-8">
              <span className="font-mono text-[12px] leading-6 text-muted-ink">{job.date}</span>
              <div>
                <h3 className="text-[20px] font-semibold tracking-[-0.03em]">{job.company}</h3>
                <ul className="mt-4 space-y-3">
                  {job.rows.map(([text, tag]) => (
                    <li
                      key={text}
                      className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4"
                    >
                      <span className="text-[15px] leading-6 sm:flex-1">{text}</span>
                      <span className="font-mono text-[12px] text-muted-ink sm:shrink-0">
                        {tag}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 max-w-[40rem] text-[15px] leading-7 text-muted-ink">
          <p className="text-ink">{PARKR.shipped}</p>
          <p className="mt-4">{PARKR.owned}</p>
          <a
            href={PARKR.href}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-block"
            aria-label="Download on the App Store"
          >
            <img
              src="/badges/download-on-the-app-store.svg"
              alt="Download on the App Store"
              width={120}
              height={40}
              className="h-10 w-auto"
            />
          </a>
          <p className="mt-6 font-mono text-[11px] tracking-[0.12em] text-muted-ink uppercase">
            What&apos;s next
          </p>
          <p className="mt-2">{PARKR.next}</p>
          <p className="mt-3 text-[14px]">{PARKR.note}</p>
        </div>

        <SectionLabel label="Product stories" id="stories" />
        <div className="mt-8 space-y-4">
          {STORIES.map((s) => {
            const isOpen = openStory === s.id;
            return (
              <article key={s.id} className="bento-card p-6">
                <button
                  onClick={() => setOpenStory(isOpen ? null : s.id)}
                  aria-expanded={isOpen}
                  aria-controls={`story-${s.id}`}
                  className="flex w-full items-baseline gap-4 text-left"
                >
                  <span className="flex-1 text-[20px] font-semibold tracking-[-0.03em]">
                    {s.name}
                  </span>
                  <span className="shrink-0 font-mono text-[12px] text-muted-ink">
                    {isOpen ? "close" : "open"}
                  </span>
                </button>
                <p className="mt-2 text-[15px] leading-6 text-muted-ink">{s.summary}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {s.tags.map((t) => (
                    <span key={t} className="chip cursor-default">
                      {t}
                    </span>
                  ))}
                  <span className="font-mono text-[12px] text-muted-ink">{s.status}</span>
                </div>
                {isOpen && (
                  <dl id={`story-${s.id}`} className="mt-5 space-y-4 border-t border-line pt-5">
                    {(
                      [
                        ["Problem", s.detail.problem],
                        ["Product hypothesis", s.detail.hypothesis],
                        ["What I owned", s.detail.owned],
                        ["Current stage", s.detail.stage],
                        ["Behind the product", s.detail.behind],
                      ] as [string, string][]
                    ).map(([k, v]) => (
                      <div key={k}>
                        <dt className="font-mono text-[11px] tracking-[0.12em] text-muted-ink uppercase">
                          {k}
                        </dt>
                        <dd className="mt-1.5 text-[14px] leading-[22px]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            );
          })}
        </div>

        <SectionLabel label="Product thinking" id="thinking" />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {PRINCIPLES.map(([title, line]) => (
            <li key={title} className="bento-card p-5">
              <p className="text-[16px] font-semibold tracking-[-0.02em]">{title}</p>
              <p className="mt-2 text-[14px] leading-6 text-muted-ink">{line}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[12px] text-muted-ink">
          {PROCESS.map((p, i) => (
            <span key={p} className="flex items-center gap-2">
              {i > 0 && <span className="text-line">→</span>}
              <span>{p}</span>
            </span>
          ))}
        </p>

        <SectionLabel label="Career journey" id="journey" />
        <ol className="mt-8 space-y-6">
          {JOURNEY.map(([step, lesson], i) => (
            <li key={step} className="grid gap-1 sm:grid-cols-[48px_1fr] sm:gap-6">
              <span className="font-mono text-[12px] leading-6 text-muted-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-[16px] font-semibold tracking-[-0.02em]">{step}</p>
                <p className="mt-1 text-[15px] leading-6 text-muted-ink">{lesson}</p>
              </div>
            </li>
          ))}
        </ol>

        <SectionLabel label="Writing" id="writing" />
        <ul className="mt-8 divide-y divide-line">
          {WRITING.map((n) => (
            <li key={n} className="flex items-baseline justify-between gap-4 py-4">
              <span className="text-[16px] tracking-[-0.015em]">{n}</span>
              <span className="shrink-0 font-mono text-[12px] text-muted-ink">draft</span>
            </li>
          ))}
        </ul>

        <SectionLabel label="Product book" id="book" />
        <div className="bento-card mt-8 overflow-hidden p-0">
          <div
            role="tablist"
            aria-label="Product Book chapters"
            className="flex flex-wrap gap-2 border-b border-line px-5 py-4"
          >
            {BOOK.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={chapter === c.id}
                onClick={() => setChapter(c.id)}
                className={`chip ${chapter === c.id ? "border-ink/40 text-ink" : ""}`}
              >
                {c.title}
                {!c.done && <span className="ml-1.5 text-muted-ink">·draft</span>}
              </button>
            ))}
          </div>
          <div className="px-5 py-5" role="tabpanel" aria-label={currentChapter.title}>
            <div className="flex items-baseline gap-3">
              <h3 className="text-[18px] font-semibold tracking-[-0.02em]">
                {currentChapter.title}
              </h3>
              <span className="font-mono text-[12px] text-muted-ink">
                {currentChapter.done ? "ready to read" : "unfinished chapter"}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {currentChapter.body.map((p) => (
                <p key={p} className="text-[15px] leading-7 text-muted-ink">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        <SectionLabel label="About" id="about" />
        <div className="mt-8 max-w-[40rem] space-y-4 text-[16px] leading-7">
          <p>
            Fabrice Fidel is a product designer, technical product builder, and enterprise
            problem-solver working at the intersection of customer insight, application development,
            AI, and human-centered design.
          </p>
          <button
            type="button"
            onClick={() => setOpenAbout((v) => !v)}
            aria-expanded={openAbout}
            className="font-mono text-[12px] text-muted-ink"
          >
            {openAbout ? "Hide evidence" : "Show evidence"}
          </button>
          {openAbout && (
            <p className="text-muted-ink">
              Evidence: IBM Application Development Specialty (Experienced). Park'r is live on the
              App Store. That&apos;s My Fit is in beta.
            </p>
          )}
        </div>
      </PageBody>

      <footer id="footer" className="mt-10 border-t border-line">
        <div
          className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8"
          style={{ maxWidth: 1080 }}
        >
          <span className="min-w-0 font-mono text-[12px] text-muted-ink">
            {stamp.footer || "Chicago"}
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMuted((v) => !v)}
              aria-label={muted ? "Unmute" : "Mute"}
              aria-pressed={muted}
              className="icon-btn rounded-full p-1.5 aria-pressed:text-muted-ink"
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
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
        jumps={PALETTE_JUMPS}
        onRun={run}
        onJump={jump}
        onTheme={() => setLight((v) => !v)}
        onNavigateBots={() => void navigate({ to: "/bots" })}
        onOpenStory={(id) => {
          setOpenStory(id);
          jump("stories");
        }}
        onOpenChapter={(id) => {
          setChapter(id);
          jump("book");
        }}
      />
    </FolioMain>
  );
}
