import { Link, useRouterState } from "@tanstack/react-router";
import { Command } from "cmdk";
import { Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";

import { BOOK, CONTENT_MAX_PX, RESUME_HREF, STORIES } from "@/lib/career-os";
import { cn } from "@/lib/utils";

export function FolioMain({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("min-h-screen bg-paper text-ink", className)}>{children}</div>;
}

export function PageBody({ children }: { children: ReactNode }) {
  return (
    <main
      className="mx-auto w-full min-w-0 px-5 pb-4 pt-[5.5rem] sm:px-8 sm:pt-[6.25rem]"
      style={{ maxWidth: CONTENT_MAX_PX }}
    >
      {children}
    </main>
  );
}

export function SectionLabel({ label, id }: { label: string; id: string }) {
  return (
    <div id={id} className="flex items-center gap-4 scroll-mt-24 pt-24">
      <span className="font-mono text-[11px] tracking-[0.16em] text-muted-ink uppercase">
        {label}
      </span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

type NavItem = {
  label: string;
  to: "/" | "/bots";
  hash?: string;
};

const NAV: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Work", to: "/", hash: "work" },
  { label: "Bots", to: "/bots" },
  { label: "Notes", to: "/", hash: "writing" },
];

export function SiteNav({
  light,
  onToggleTheme,
  onOpenCommand,
}: {
  light: boolean;
  onToggleTheme: () => void;
  onOpenCommand: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });

  return (
    <header className="nav-glass fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/70 backdrop-blur-xl backdrop-saturate-150">
      <div
        className="mx-auto flex h-14 w-full items-center justify-between gap-3 px-5 sm:h-16 sm:px-8"
        style={{ maxWidth: CONTENT_MAX_PX }}
      >
        <Link
          to="/"
          aria-label="Fabrice Fidel, home"
          className="font-display text-[17px] font-semibold tracking-[-0.03em] text-ink no-underline"
        >
          fabrice
        </Link>

        <nav aria-label="Site" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => {
            const active =
              item.to === "/bots"
                ? pathname === "/bots"
                : item.hash
                  ? pathname === "/" && hash.replace("#", "") === item.hash
                  : pathname === "/" && !hash;
            return (
              <Link
                key={item.label}
                to={item.to}
                hash={item.hash}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative text-[13px] tracking-[-0.01em] no-underline transition-colors",
                  active ? "text-ink" : "text-muted-ink hover:text-ink",
                )}
              >
                {item.label}
                {active && <span className="absolute inset-x-1 -bottom-1 h-px bg-ink/80" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <nav aria-label="Mobile" className="flex items-center gap-3 md:hidden">
            <Link
              to="/"
              className={cn(
                "text-[13px] no-underline",
                pathname === "/" ? "text-ink" : "text-muted-ink",
              )}
            >
              Home
            </Link>
            <Link
              to="/bots"
              className={cn(
                "text-[13px] no-underline",
                pathname === "/bots" ? "text-ink" : "text-muted-ink",
              )}
            >
              Bots
            </Link>
          </nav>
          {RESUME_HREF && (
            <a
              href={RESUME_HREF}
              aria-label="Download résumé"
              className="icon-btn hidden rounded-full px-2 py-1 font-mono text-[11px] sm:inline"
            >
              résumé
            </a>
          )}
          <button
            onClick={onToggleTheme}
            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
            className="icon-btn rounded-full p-2"
          >
            {light ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button
            onClick={onOpenCommand}
            aria-label="Open command menu"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-2.5 py-1 font-mono text-[11px] text-muted-ink transition-colors hover:text-ink"
          >
            <span className="hidden sm:inline">⌘K</span>
            <span className="sm:hidden">K</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export type CommandEntry = {
  cmd: string;
  out: string;
  target: string | null;
};

export function CommandMenu({
  open,
  onOpenChange,
  commands,
  jumps,
  onRun,
  onJump,
  onTheme,
  onNavigateBots,
  onOpenStory,
  onOpenChapter,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: readonly CommandEntry[];
  jumps: readonly [string, string][];
  onRun: (cmd: string) => void;
  onJump: (id: string) => void;
  onTheme: () => void;
  onNavigateBots: () => void;
  onOpenStory: (id: string) => void;
  onOpenChapter: (id: string) => void;
}) {
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Command menu"
      className="fixed inset-0 z-[80]"
    >
      <div
        className="absolute inset-0 bg-paper/70 backdrop-blur-md"
        onClick={() => onOpenChange(false)}
      />
      <div className="absolute left-1/2 top-[18%] w-[min(440px,92vw)] -translate-x-1/2 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_80px_rgb(0_0_0_/_45%)]">
        <Command.Input
          placeholder="Type a command…"
          aria-label="Search commands"
          className="w-full border-b border-line bg-transparent px-4 py-3.5 font-mono text-[13px] text-ink outline-none placeholder:text-muted-ink"
        />
        <Command.List className="max-h-[320px] overflow-y-auto p-2">
          <Command.Empty className="px-2 py-3 font-mono text-[12px] text-muted-ink">
            no matches
          </Command.Empty>
          <Command.Group
            heading="run"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-ink"
          >
            {commands.map((c) => (
              <Command.Item
                key={c.cmd}
                value={c.cmd}
                onSelect={() => {
                  onOpenChange(false);
                  onRun(c.cmd);
                }}
                className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
              >
                {c.cmd}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group
            heading="jump"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted-ink"
          >
            {jumps.map(([label, id]) => (
              <Command.Item
                key={id}
                value={label}
                onSelect={() => onJump(id)}
                className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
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
                onSelect={() => onOpenChapter(c.id)}
                className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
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
              value="Open bots"
              onSelect={() => {
                onOpenChange(false);
                onNavigateBots();
              }}
              className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
            >
              Open bots
            </Command.Item>
            {STORIES.map((s) => (
              <Command.Item
                key={s.id}
                value={`Open story ${s.name}`}
                onSelect={() => onOpenStory(s.id)}
                className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
              >
                Open story · {s.name}
              </Command.Item>
            ))}
            <Command.Item
              value="Toggle theme"
              onSelect={() => {
                onOpenChange(false);
                onTheme();
              }}
              className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
            >
              Toggle theme
            </Command.Item>
            <Command.Item
              value="Copy email"
              onSelect={() => {
                navigator.clipboard?.writeText("febreazy@gmail.com");
                onOpenChange(false);
              }}
              className="cursor-pointer rounded-lg px-2 py-2 font-mono text-[13px] text-muted-ink data-[selected=true]:bg-paper/70 data-[selected=true]:text-ink"
            >
              Copy email
            </Command.Item>
          </Command.Group>
        </Command.List>
      </div>
    </Command.Dialog>
  );
}
