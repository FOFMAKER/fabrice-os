import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, Github, Mail } from "lucide-react";

import { FolioMain, SectionLabel, SiteHeader } from "@/components/folio";
import { useFolioTheme } from "@/hooks/use-folio-theme";
import { BOTS, formatBotNames, isLiveBot, X_HANDLE, X_PROFILE } from "@/lib/bots";
import { GITHUB_PROFILE, RESUME_HREF } from "@/lib/career-os";

const TITLE = "Bots · Fabrice Fidel";
const DESCRIPTION =
  "Public Grok Bots from Fabrice Fidel: HomePilot, Kilo, and BusySignal. Open a live bot on x.ai.";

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

function BotsPage() {
  const { light, setLight } = useFolioTheme();
  const live = BOTS.filter(isLiveBot);
  const soon = BOTS.filter((b) => !isLiveBot(b));

  return (
    <FolioMain>
      <SiteHeader light={light} onToggleTheme={() => setLight((v) => !v)} />

      <section className="mt-12 space-y-5 text-[15px] leading-6">
        <p>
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
        <p className="text-muted-ink">
          Each bot is a specialist. Open a live one in a new tab
          {soon.length > 0 ? ", or check back when the next share link is exported." : "."}
        </p>
      </section>

      <SectionLabel label="BOTS" id="bots" />
      <div className="mt-6 space-y-8">
        {BOTS.map((bot, idx) => {
          const live = isLiveBot(bot);
          return (
            <article key={bot.id} className={idx > 0 ? "dotted-rule pt-8" : ""}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-[15px] font-medium leading-6">{bot.name}</h2>
                {live ? (
                  <span className="font-mono text-[12px] text-positive">live</span>
                ) : (
                  <span className="chip cursor-default opacity-70">coming soon</span>
                )}
              </div>
              <p className="mt-3 text-[15px] leading-6 text-muted-ink">{bot.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {bot.tags.map((t) => (
                  <span key={t} className="chip cursor-default">
                    {t}
                  </span>
                ))}
              </div>
              {live ? (
                <a
                  href={bot.href}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline mt-5 inline-block py-1 font-mono text-[12px] coarse:py-2"
                >
                  open on x.ai ↗
                </a>
              ) : (
                <p className="mt-5 font-mono text-[12px] text-muted-ink">
                  Public share link not exported yet.
                </p>
              )}
            </article>
          );
        })}
      </div>

      <footer id="footer" className="dotted-rule mt-20 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 font-mono text-[12px] text-muted-ink">
            <Link to="/" className="link-underline">
              home
            </Link>
            <span className="mx-2 text-line">·</span>
            Grok Bots from @{X_HANDLE}
          </p>
          <div className="flex items-center gap-3">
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
      </footer>
    </FolioMain>
  );
}
