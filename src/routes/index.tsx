import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Command } from "cmdk";
import { Github, Mail, ArrowDownToLine, Volume2, VolumeX, SquareTerminal } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { FolioMain, SectionLabel, SiteHeader } from "@/components/folio";
import { useFolioTheme } from "@/hooks/use-folio-theme";
import { X_PROFILE } from "@/lib/bots";
import { pageHead } from "@/lib/site";
import {
  BOOK,
  CLIENT_WORK,
  GITHUB_PROFILE,
  INDEPENDENT_GROK_BOTS,
  INDEPENDENT_LINE,
  JOURNEY,
  NAMED_INDEPENDENT,
  PARKR,
  PRINCIPLES,
  PROCESS,
  RESUME_HREF,
  SNEEKAPEEK,
  STORIES,
  STUDIO_01,
  WORK,
  WRITING,
} from "@/lib/career-os";

const BRAND =
  "I engineer systems, design experiences, and build products that make complex technology feel simple.";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Fabrice Fidel — Product Designer",
      description: BRAND,
      path: "/",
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

function AppStoreBadge({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="mt-4 inline-block"
      aria-label="Download on the App Store"
    >
      <img
        src="/badges/download-on-the-app-store.svg?v=a26fc5b3"
        alt="Download on the App Store"
        width={120}
        height={40}
        className="h-10 w-auto"
      />
    </a>
  );
}

const COMMANDS = [
  { cmd: "whoami", out: "Fabrice Fidel — Product Designer, Product Builder", target: null },
  { cmd: "studio", out: "→ Enter Studio 01", target: "studio" },
  { cmd: "bots", out: "→ HomePilot · Kilo · BusySignal", target: "bots" },
  { cmd: "work", out: "→ IBM", target: "work" },
  {
    cmd: "clients",
    out: "→ Hunger Next Door · Flow Wellness · Isaac Quintanilla",
    target: "clients",
  },
  {
    cmd: "independent",
    out: "→ Park'r · sneekapeek · Sphere · That's My Fit · MaaS · Grok Bots · Studio 01",
    target: "independent",
  },
  { cmd: "now", out: "→ Park'r is live on the App Store", target: "now" },
  { cmd: "parkr", out: "→ arrive → select floor → occupancy updates", target: "product" },
  { cmd: "sneekapeek", out: "→ private previews before launch", target: "sneekapeek" },
  { cmd: "stories", out: "→ That's My Fit in beta", target: "thats-my-fit" },
  { cmd: "thinking", out: "→ listen → frame → make → validate → learn", target: "thinking" },
  { cmd: "journey", out: "→ Apple → IBM → product design and product building", target: "journey" },
  { cmd: "writing", out: "→ 4 drafts in progress", target: "writing" },
  { cmd: "book", out: "→ Product Book · 5 chapters", target: "book" },
  { cmd: "about", out: "→ positioning + evidence", target: "about" },
  { cmd: "contact", out: "github.com/FOFMAKER · febreazy@gmail.com", target: "footer" },
  { cmd: "theme", out: "→ toggling theme", target: null },
] as const;

const PALETTE_JUMPS: [string, string][] = [
  ["Jump to studio", "studio"],
  ["Jump to work", "work"],
  ["Jump to client work", "clients"],
  ["Jump to independent products", "independent"],
  ["Jump to Park'r", "product"],
  ["Jump to sneekapeek.build", "sneekapeek"],
  ["Jump to Sphere Score Board App", "sphere"],
  ["Jump to That's My Fit", "thats-my-fit"],
  ["Jump to MaaS Device Inventory Management", "maas"],
  ["Jump to Grok Bots", "grok-bots"],
  ["Jump to Studio 01", "studio-01"],
  ["Jump to product thinking", "thinking"],
  ["Jump to career journey", "journey"],
  ["Jump to writing", "writing"],
  ["Jump to product book", "book"],
  ["Jump to about", "about"],
];

const SPHERE = NAMED_INDEPENDENT.find((p) => p.id === "sphere")!;
const MAAS = NAMED_INDEPENDENT.find((p) => p.id === "maas")!;
const FIT = STORIES.find((s) => s.id === "thats-my-fit")!;

function Index() {
  const { light, setLight } = useFolioTheme();
  const navigate = useNavigate();
  const locationHash = useRouterState({ select: (s) => s.location.hash });
  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string>("whoami");
  const [output, setOutput] = useState<string>(COMMANDS[0]?.out ?? "");
  const [stamp, setStamp] = useState({ footer: "", caption: "" });
  const [active, setActive] = useState<string>("whoami");
  const [openStory, setOpenStory] = useState<string | null>(null);
  const [chapter, setChapter] = useState<string>(BOOK[0]?.id ?? "start-here");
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
          if (cmd === "studio") {
            setTimeout(() => {
              void navigate({ to: "/", hash: "studio" });
            }, 220);
            return;
          }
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

  useEffect(() => {
    if (locationHash.replace(/^#/, "") !== "studio") return;
    const node = document.getElementById("studio");
    if (!node) return;
    const frame = requestAnimationFrame(() => {
      node.scrollIntoView({ behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [locationHash]);

  const jump = (id: string) => {
    setOpen(false);
    if (id === "studio") {
      void navigate({ to: "/", hash: "studio" });
      return;
    }
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60);
  };

  const mailRef = useRef<HTMLAnchorElement>(null);
  const currentChapter = BOOK.find((c) => c.id === chapter) ?? BOOK[0]!;

  return (
    <>
      <FolioMain className="pb-0">
        <SiteHeader
          light={light}
          onToggleTheme={() => setLight((v) => !v)}
          actions={
            <>
              <button
                onClick={() => setOpen(true)}
                aria-label="⌘K Open command menu"
                className="icon-btn rounded-md bg-surface px-2.5 py-1.5 font-mono text-[12px]"
              >
                <SquareTerminal size={14} className="hidden coarse:inline" aria-hidden="true" />
                <span className="coarse:hidden">⌘K</span>
              </button>
              <button
                onClick={() => setMuted((v) => !v)}
                aria-label={muted ? "Unmute" : "Mute"}
                aria-pressed={muted}
                className="icon-btn rounded-md p-1.5 aria-pressed:text-muted-ink"
              >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </>
          }
        />

        <section className="mt-12 space-y-5 text-[15px] leading-6">
          <p>{BRAND}</p>
          <p className="text-muted-ink">
            At the intersection of engineering, software, design, and AI, I explore not only how
            technology works, but how it looks, feels, and fits into people's lives.
          </p>
          <p className="text-muted-ink">
            I recently shipped{" "}
            <a href="#product" className="link-underline tap-link">
              Park'r
            </a>
            . I'm currently building{" "}
            <a href="#thats-my-fit" className="link-underline tap-link">
              That's My Fit
            </a>{" "}
            and public{" "}
            <Link to="/bots" className="link-underline tap-link">
              Grok Bots
            </Link>
            . Always curious, always refining, always building.
          </p>
          <p className="text-muted-ink">
            Say hi on{" "}
            <a
              href={X_PROFILE}
              target="_blank"
              rel="noreferrer"
              className="link-underline tap-link -mx-2 [--tap-x:8px]"
            >
              X
            </a>{" "}
            or{" "}
            <a href="mailto:febreazy@gmail.com" className="link-underline tap-link">
              email
            </a>
            .
          </p>
        </section>

        <section className="mt-12 overflow-hidden rounded-xl border border-line bg-surface/60">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="ml-2 font-mono text-[12px] text-muted-ink">fabrice@folio ~</span>
          </div>
          <div className="min-h-[92px] space-y-3 px-4 py-4 font-mono text-[13px] leading-[18px]">
            <p>
              <span className="text-action">~ %</span> <span className="text-ink">{typed}</span>
              <span className="ml-0.5 inline-block h-[13px] w-[6px] translate-y-[2px] animate-pulse bg-ink/70" />
            </p>
            {output && <p className="text-muted-ink">{output}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
            <span className="w-full font-mono text-[12px] text-muted-ink">click a command ↓</span>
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

        <SectionLabel label="NOW" id="now" />
        <div className="mt-5 text-[15px] leading-6 text-muted-ink">
          <span className="text-ink">Park'r is live on the App Store.</span> Arrive → select a floor
          → the live occupancy surface updates. Next: occupancy as a confidence signal.
        </div>

        <SectionLabel label="WORK" id="work" />
        <div className="mt-6 space-y-8">
          {WORK.map((job, idx) => (
            <div key={job.company} className={idx > 0 ? "dotted-rule pt-8" : ""}>
              <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
                <span className="w-auto shrink-0 font-mono text-[12px] leading-6 text-muted-ink sm:w-[88px]">
                  {job.date}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="grow-underline inline-block cursor-default text-[15px] font-medium leading-6">
                    {job.company}
                  </h3>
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
            </div>
          ))}
        </div>

        <SectionLabel label="CLIENT WORK" id="clients" />
        <div className="mt-6 space-y-8">
          {CLIENT_WORK.map((site, idx) => (
            <div
              key={site.id}
              id={site.id}
              className={idx > 0 ? "dotted-rule scroll-mt-16 pt-8" : "scroll-mt-16"}
            >
              <div className="flex items-baseline gap-3">
                <h3 className="text-[15px] font-medium leading-6">
                  <a
                    href={site.href}
                    target="_blank"
                    rel="noreferrer"
                    className="grow-underline inline-block text-ink no-underline"
                  >
                    {site.name}
                  </a>
                </h3>
                <a
                  href={site.href}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline tap-link -my-[3px] font-mono text-[12px]"
                >
                  live ↗
                </a>
              </div>
              <p className="mt-2 text-[15px] leading-6 text-muted-ink">{site.line}</p>
            </div>
          ))}
        </div>

        <SectionLabel label="INDEPENDENT PRODUCT DEVELOPMENT" id="independent" />
        <p className="mt-5 text-[15px] leading-6 text-muted-ink">{INDEPENDENT_LINE}</p>
        <div className="mt-8 space-y-8">
          <div id="product" className="scroll-mt-16">
            <div className="flex items-baseline gap-3">
              <h3 className="text-[15px] font-medium">{PARKR.name}</h3>
              <a
                href={PARKR.href}
                target="_blank"
                rel="noreferrer"
                className="link-underline tap-link -my-[3px] font-mono text-[12px]"
              >
                live ↗
              </a>
            </div>
            <p className="mt-3 text-[15px] leading-6">{PARKR.line}</p>
            <p className="mt-3 text-[15px] leading-6 text-muted-ink">{PARKR.problem}</p>

            <p className="mt-6 font-mono text-[11px] tracking-[0.08em] text-muted-ink">
              WHAT SHIPPED
            </p>
            <p className="mt-2 text-[15px] leading-6">{PARKR.shipped}</p>
            <p className="mt-3 text-[15px] leading-6 text-muted-ink">{PARKR.firstPhase}</p>

            <ol className="mt-6 space-y-4">
              {PARKR.loop.map(([step, line], i) => (
                <li key={step} className="flex gap-4">
                  <span className="w-[18px] shrink-0 font-mono text-[12px] leading-6 text-muted-ink">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium leading-6">{step}</p>
                    <p className="mt-1 text-[15px] leading-6 text-muted-ink">{line}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-surface/50 px-3 py-3">
                <p className="font-mono text-[11px] tracking-[0.08em] text-muted-ink">ARRIVE</p>
                <p className="mt-2 text-[13px] text-muted-ink">location-based</p>
                <div className="mt-2 h-px bg-line">
                  <div className="h-px w-2/3 bg-ink/70" />
                </div>
                <p className="mt-3 font-mono text-[12px]">Select floor</p>
                <p className="mt-1 font-mono text-[12px] text-muted-ink">Mark parked</p>
              </div>
              <div className="rounded-lg border border-line bg-surface/50 px-3 py-3">
                <p className="font-mono text-[11px] tracking-[0.08em] text-muted-ink">SURFACE</p>
                <p className="mt-2 text-[13px]">live occupancy</p>
                <p className="mt-3 font-mono text-[12px]">I Just Parked</p>
                <p className="mt-1 font-mono text-[12px] text-muted-ink">I Am Leaving</p>
              </div>
            </div>

            <p className="mt-5 text-[15px] leading-6">{PARKR.owned}</p>
            <AppStoreBadge href={PARKR.href} />

            <p className="mt-8 font-mono text-[11px] tracking-[0.08em] text-muted-ink">
              WHAT'S NEXT
            </p>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{PARKR.next}</p>
            <p className="mt-3 text-[14px] leading-[22px] text-muted-ink">{PARKR.note}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PARKR.tags.map((t) => (
                <span key={t} className="chip cursor-default">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div id={SNEEKAPEEK.id} className="dotted-rule scroll-mt-16 pt-8">
            <div className="flex items-baseline gap-3">
              <h3 className="text-[15px] font-medium leading-6">
                <a
                  href={SNEEKAPEEK.href}
                  target="_blank"
                  rel="noreferrer"
                  className="grow-underline inline-block text-ink no-underline"
                >
                  {SNEEKAPEEK.name}
                </a>
              </h3>
              <a
                href={SNEEKAPEEK.href}
                target="_blank"
                rel="noreferrer"
                className="link-underline tap-link -my-[3px] font-mono text-[12px]"
              >
                live ↗
              </a>
            </div>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{SNEEKAPEEK.line}</p>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{SNEEKAPEEK.design}</p>
          </div>

          <div id={SPHERE.id} className="dotted-rule scroll-mt-16 pt-8">
            <h3 className="text-[15px] font-medium leading-6">{SPHERE.name}</h3>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{SPHERE.line}</p>
          </div>

          <div id="thats-my-fit" className="dotted-rule scroll-mt-16 pt-8">
            <button
              onClick={() => setOpenStory(openStory === FIT.id ? null : FIT.id)}
              aria-expanded={openStory === FIT.id}
              aria-controls={`story-${FIT.id}`}
              className="flex w-full items-baseline gap-4 text-left"
            >
              <span className="flex-1 text-[15px] font-medium leading-6">{FIT.name}</span>
              <span className="shrink-0 font-mono text-[12px] text-muted-ink">
                {openStory === FIT.id ? "− close" : "+ open"}
              </span>
            </button>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{FIT.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {FIT.tags.map((t) => (
                <span key={t} className="chip cursor-default">
                  {t}
                </span>
              ))}
              <span className="font-mono text-[12px] text-muted-ink">{FIT.status}</span>
            </div>
            {openStory === FIT.id && (
              <dl
                id={`story-${FIT.id}`}
                className="mt-5 space-y-4 rounded-lg border border-line bg-surface/50 px-4 py-4"
              >
                {(
                  [
                    ["Problem", FIT.detail.problem],
                    ["Product hypothesis", FIT.detail.hypothesis],
                    ["What I owned", FIT.detail.owned],
                    ["Current stage", FIT.detail.stage],
                    ["Behind the product", FIT.detail.behind],
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-ink">
                      {k.toUpperCase()}
                    </dt>
                    <dd className="mt-1.5 text-[14px] leading-[22px]">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div id={MAAS.id} className="dotted-rule scroll-mt-16 pt-8">
            <h3 className="text-[15px] font-medium leading-6">{MAAS.name}</h3>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{MAAS.line}</p>
          </div>

          <div id={INDEPENDENT_GROK_BOTS.id} className="dotted-rule scroll-mt-16 pt-8">
            <h3 className="text-[15px] font-medium leading-6">
              <Link to="/bots" className="grow-underline inline-block text-ink no-underline">
                {INDEPENDENT_GROK_BOTS.name}
              </Link>
            </h3>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">
              {INDEPENDENT_GROK_BOTS.line}
            </p>
          </div>

          <div id={STUDIO_01.id} className="dotted-rule scroll-mt-16 pt-8">
            <h3 className="text-[15px] font-medium leading-6">
              <a href="#studio" className="grow-underline inline-block text-ink no-underline">
                {STUDIO_01.name}
              </a>
            </h3>
            <p className="mt-2 text-[15px] leading-6 text-muted-ink">{STUDIO_01.line}</p>
          </div>
        </div>

        <SectionLabel label="PRODUCT THINKING" id="thinking" />
        <ul className="mt-6 space-y-4">
          {PRINCIPLES.map(([title, line]) => (
            <li key={title} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="w-[172px] shrink-0 text-[15px] font-medium leading-6">{title}</span>
              <span className="flex-1 text-[15px] leading-6 text-muted-ink">{line}</span>
            </li>
          ))}
        </ul>
        <p className="dotted-rule mt-6 flex flex-wrap items-center gap-2 pt-5 font-mono text-[12px] text-muted-ink">
          {PROCESS.map((p, i) => (
            <span key={p} className="flex items-center gap-2">
              {i > 0 && <span className="text-line">→</span>}
              <span>{p}</span>
            </span>
          ))}
        </p>

        <SectionLabel label="CAREER JOURNEY" id="journey" />
        <ol className="mt-6 space-y-5">
          {JOURNEY.map(([step, lesson], i) => (
            <li key={step} className="flex gap-4">
              <span className="w-[18px] shrink-0 font-mono text-[12px] leading-6 text-muted-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium leading-6">{step}</p>
                <p className="mt-1 text-[15px] leading-6 text-muted-ink">{lesson}</p>
              </div>
            </li>
          ))}
        </ol>

        <SectionLabel label="WRITING" id="writing" />
        <ul className="mt-6 space-y-3">
          {WRITING.map((n) => (
            <li
              key={n}
              className="flex flex-col gap-0.5 text-muted-ink sm:flex-row sm:items-baseline sm:gap-4"
            >
              <span className="text-[15px] leading-6 sm:flex-1">{n}</span>
              <span className="font-mono text-[12px] sm:shrink-0">draft</span>
            </li>
          ))}
        </ul>

        <SectionLabel label="PRODUCT BOOK" id="book" />
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface/50">
          <div
            role="tablist"
            aria-label="Product Book chapters"
            className="flex flex-wrap gap-2 border-b border-line px-4 py-3"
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
          <div className="px-4 py-4" role="tabpanel" aria-label={currentChapter.title}>
            <div className="flex items-baseline gap-3">
              <h3 className="text-[15px] font-medium">{currentChapter.title}</h3>
              <span className="font-mono text-[12px] text-muted-ink">
                {currentChapter.done ? "ready to read" : "unfinished chapter"}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {currentChapter.body.map((p) => (
                <p key={p} className="text-[15px] leading-6 text-muted-ink">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        <SectionLabel label="ABOUT" id="about" />
        <div className="mt-6 space-y-4 text-[15px] leading-6">
          <p>
            I've spent over a decade working at the intersection of technology, people and complex
            enterprise challenges. Today, I engineer infrastructure, develop software, design
            digital products, and explore how AI can make those experiences more intelligent,
            intuitive and meaningful.
          </p>
          <p className="text-muted-ink">
            I'm also deeply interested in how people experience products and how those products
            improve over time. Through design critiques, product reviews and hands-on
            experimentation, I challenge assumptions, refine interactions and pay close attention to
            the details that transform functional technology into exceptional experiences.
          </p>
          <p className="text-muted-ink">
            I believe great products aren't just engineered to work. They're thoughtfully designed
            to make people want to use them.
          </p>
        </div>

        <footer id="footer" className="dotted-rule mt-20 pt-6 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="min-w-0 font-mono text-[12px] text-muted-ink">
              {stamp.footer || "—"}
            </span>
            <div className="flex items-center gap-3">
              <a
                href={GITHUB_PROFILE}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="icon-btn"
              >
                <Github size={14} />
              </a>
              <a
                href="mailto:febreazy@gmail.com"
                aria-label="Email"
                className="icon-btn"
                ref={mailRef}
              >
                <Mail size={14} />
              </a>
              {RESUME_HREF && (
                <a href={RESUME_HREF} aria-label="Download résumé" className="icon-btn">
                  <ArrowDownToLine size={14} />
                </a>
              )}
            </div>
          </div>
        </footer>

        <Command.Dialog
          open={open}
          onOpenChange={setOpen}
          label="Command menu"
          className="fixed inset-0 z-50"
        >
          <div
            className="absolute inset-0 bg-paper/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-1/2 top-[20%] w-[min(440px,92vw)] -translate-x-1/2 overflow-hidden rounded-xl border border-line bg-surface">
            <Command.Input
              placeholder="Type a command…"
              aria-label="Search commands"
              className="w-full border-b border-line bg-transparent px-4 py-3 font-mono text-[13px] text-ink outline-none placeholder:text-muted-ink"
            />
            <Command.List className="max-h-[320px] overflow-y-auto p-2">
              <Command.Empty className="px-2 py-3 font-mono text-[12px] text-muted-ink">
                no matches
              </Command.Empty>
              <Command.Group
                heading="run"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-ink"
              >
                {COMMANDS.map((c) => (
                  <Command.Item
                    key={c.cmd}
                    value={c.cmd}
                    onSelect={() => {
                      setOpen(false);
                      run(c.cmd);
                    }}
                    className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                  >
                    {c.cmd}
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group
                heading="jump"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-ink"
              >
                {PALETTE_JUMPS.map(([label, id]) => (
                  <Command.Item
                    key={id}
                    value={label}
                    onSelect={() => jump(id)}
                    className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                  >
                    {label}
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group
                heading="book"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-ink"
              >
                {BOOK.map((c) => (
                  <Command.Item
                    key={c.id}
                    value={`Open chapter ${c.title}`}
                    onSelect={() => {
                      setChapter(c.id);
                      jump("book");
                    }}
                    className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                  >
                    Open chapter · {c.title}
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group
                heading="actions"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-ink"
              >
                <Command.Item
                  value="Open studio"
                  onSelect={() => jump("studio")}
                  className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                >
                  Open studio
                </Command.Item>
                <Command.Item
                  value="Open bots"
                  onSelect={() => {
                    setOpen(false);
                    void navigate({ to: "/bots" });
                  }}
                  className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                >
                  Open bots
                </Command.Item>
                {STORIES.map((s) => (
                  <Command.Item
                    key={s.id}
                    value={`Open story ${s.name}`}
                    onSelect={() => {
                      setOpenStory(s.id);
                      jump("thats-my-fit");
                    }}
                    className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                  >
                    Open story · {s.name}
                  </Command.Item>
                ))}
                <Command.Item
                  value="Toggle theme"
                  onSelect={() => {
                    setOpen(false);
                    setLight((v) => !v);
                  }}
                  className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                >
                  Toggle theme
                </Command.Item>
                <Command.Item
                  value="Copy email"
                  onSelect={() => {
                    navigator.clipboard?.writeText("febreazy@gmail.com");
                    setOpen(false);
                  }}
                  className="cursor-pointer rounded-md px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/60 data-[selected=true]:text-ink"
                >
                  Copy email
                </Command.Item>
              </Command.Group>
            </Command.List>
          </div>
        </Command.Dialog>
      </FolioMain>
      <StudioSection forceLoad={locationHash.replace(/^#/, "") === "studio"} />
    </>
  );
}

const STUDIO_EMBED_SRC = "/studio-index.html?embed=1&v=about-home2";

function StudioSection({ forceLoad }: { forceLoad: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [src, setSrc] = useState<string | undefined>(() =>
    forceLoad ? STUDIO_EMBED_SRC : undefined,
  );

  useEffect(() => {
    if (forceLoad) setSrc(STUDIO_EMBED_SRC);
  }, [forceLoad]);

  useEffect(() => {
    if (src) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setSrc(STUDIO_EMBED_SRC);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSrc(STUDIO_EMBED_SRC);
        }
      },
      { root: null, rootMargin: "800px 0px", threshold: 0 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [src]);

  return (
    <section
      ref={sectionRef}
      id="studio"
      aria-label="Studio 01 interactive listening room"
      className="relative h-[min(92dvh,980px)] min-h-[560px] w-full bg-[#071025] max-md:h-[85dvh] max-md:min-h-[480px]"
    >
      {src ? (
        <iframe
          title="Studio 01 by Fabrice Fidel"
          src={src}
          allow="autoplay; fullscreen"
          allowFullScreen
          loading="lazy"
          className="block h-full w-full touch-none border-0 bg-[#071025]"
        />
      ) : null}
    </section>
  );
}
