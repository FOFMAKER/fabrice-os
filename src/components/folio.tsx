import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowDownToLine, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";

import { CONTENT_MAX_PX, RESUME_HREF } from "@/lib/career-os";
import { cn } from "@/lib/utils";

export function FolioMain({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      className={cn(
        "mx-auto w-full min-w-0 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-12 sm:px-8 sm:pt-24",
        className,
      )}
      style={{ maxWidth: CONTENT_MAX_PX }}
    >
      {children}
    </main>
  );
}

export function AnimatedName({ text, as: Tag = "h1" }: { text: string; as?: "h1" | "p" }) {
  return (
    <Tag
      aria-label={text}
      className="group m-0 text-[18px] font-semibold leading-none tracking-[-0.02em]"
    >
      <span aria-hidden="true" className="flex">
        {text.split("").map((ch, i) => (
          <span key={i} className="relative block h-[20px] overflow-hidden">
            <span
              className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
              style={{ transitionDelay: `${i * 18}ms` }}
            >
              <span className="block h-[20px] leading-[20px]">{ch === " " ? "\u00A0" : ch}</span>
              <span className="block h-[20px] leading-[20px]">{ch === " " ? "\u00A0" : ch}</span>
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}

export function SectionLabel({ label, id }: { label: string; id: string }) {
  return (
    <div id={id} className="flex items-center gap-3 scroll-mt-16 pt-14">
      <h2 className="m-0 font-mono text-[12px] font-normal tracking-[0.08em] text-muted-ink">
        ## {label}
      </h2>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function SiteHeader({
  light,
  onToggleTheme,
  actions,
  nameAs = "h1",
  pageTitle,
}: {
  light: boolean;
  onToggleTheme: () => void;
  actions?: ReactNode;
  nameAs?: "h1" | "p";
  pageTitle?: string;
}) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <Link
          to="/"
          aria-label="Fabrice Fidel, home"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface no-underline"
        >
          <div className="h-4 w-4 rounded-[3px] border border-ink/70">
            <div className="m-[3px] h-1.5 w-1.5 rounded-[1px] bg-ink/80" />
          </div>
        </Link>
        <div className="min-w-0">
          {pageTitle ? <h1 className="sr-only">{pageTitle}</h1> : null}
          <Link to="/" className="-my-0.5 inline-block py-0.5 text-ink no-underline">
            <AnimatedName text="Fabrice Fidel" as={nameAs} />
          </Link>
          <p className="mt-1.5 text-[13px] leading-[18px] text-muted-ink">
            Product Designer · Product Builder · Technical Innovator
          </p>
          <p className="mt-1.5 font-mono text-[12px] leading-none text-muted-ink">
            Updated Jan 2027
          </p>
          <nav aria-label="Site" className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <NavLink to="/" label="home" />
            <NavLink to="/bots" label="bots" />
            <NavLink to="/" hash="studio" label="studio" />
          </nav>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {RESUME_HREF && (
          <a
            href={RESUME_HREF}
            aria-label="Download résumé"
            className="icon-btn hidden items-center gap-1 rounded-md bg-surface px-2 py-1.5 font-mono text-[12px] sm:flex"
          >
            résumé <ArrowDownToLine size={11} />
          </a>
        )}
        {actions}
        <button
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="icon-btn rounded-md p-1.5"
        >
          {light ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </header>
  );
}

function NavLink({ to, label, hash }: { to: "/" | "/bots"; label: string; hash?: string }) {
  const { pathname, locHash } = useRouterState({
    select: (s) => ({
      pathname: s.location.pathname,
      locHash: s.location.hash.replace(/^#/, ""),
    }),
  });
  const active = hash
    ? pathname === to && locHash === hash
    : pathname === to && (to !== "/" || locHash !== "studio");
  return (
    <Link
      to={to}
      hash={hash}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex min-h-6 items-center py-1.5 font-mono text-[12px] leading-none no-underline transition-colors hover:text-ink fine:-my-1.5 coarse:min-h-9 coarse:py-0 ${
        active ? "text-ink" : "text-muted-ink"
      }`}
    >
      {label}
    </Link>
  );
}
