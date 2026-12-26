/* Public Grok Bots. Set `href` to a https://x.ai/bot/... share URL to go live. */

export const X_HANDLE = "4TechX";
export const X_PROFILE = `https://x.com/${X_HANDLE}`;

export type Bot = {
  id: string;
  name: string;
  headline: string;
  description: string;
  /** Public x.ai share URL. Null until the bot is exported (renders as coming soon). */
  href: string | null;
  tags: string[];
  kicker: string;
};

export const BOTS: Bot[] = [
  {
    id: "homepilot",
    name: "HomePilot",
    headline: "Apple Home health for your home.",
    description:
      "Apple Home health, troubleshooting, and safe automation design. Reads live Apple Home state via iPhone, catches unreachable or misnamed accessories early, audits Home app automations, and gives step-by-step native fixes.",
    href: "https://x.ai/bot/CShykAaCVsQA4m3C2wmY5",
    tags: ["Apple Home", "Automations", "iPhone"],
    kicker: "HomeKit · Health · Austin",
  },
  {
    id: "kilo",
    name: "Kilo",
    headline: "Apple Health fitness coach.",
    description:
      "Personal fitness and nutrition coach built around daily training, progressive-overload lift tracking, Apple Fitness+ Gym Strength support, meal photo/label logging, supplement audits, and native Apple Health.",
    href: "https://x.ai/bot/A26SuAqgUsZhJ9CtFmCsA",
    tags: ["Fitness", "Nutrition", "Apple Health"],
    kicker: "HealthKit · Fitness · Focus",
  },
  {
    id: "busysignal",
    name: "BusySignal",
    headline: "UniFi network monitor for real peace of mind.",
    description:
      "Personal home network operations engineer for UniFi networks. Read-only monitoring, layer-by-layer Wi-Fi and WAN diagnostics, daily health and hygiene checks, and approval-gated remediation steps.",
    href: "https://x.ai/bot/zfupvzSQnURW-YdnW781u",
    tags: ["UniFi", "Wi-Fi", "Networks"],
    kicker: "UniFi · Security · Observability",
  },
];

export function isLiveBot(bot: Bot): bot is Bot & { href: string } {
  return typeof bot.href === "string" && bot.href.length > 0;
}

export function formatBotNames(bots: Bot[]): string {
  const names = bots.map((b) => b.name);
  if (names.length === 0) return "";
  if (names.length === 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}
