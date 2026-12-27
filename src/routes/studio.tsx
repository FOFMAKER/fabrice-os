import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Studio 01 — Fabrice Fidel" },
      { name: "description", content: "Explore Fabrice’s interactive studio, projects, career and listening room." },
    ],
  }),
  component: Studio,
});

function Studio() {
  return (
    <iframe
      title="Studio 01 by Fabrice Fidel"
      src="/studio-index.html"
      allow="fullscreen; autoplay"
      allowFullScreen
      className="fixed inset-0 z-50 h-dvh w-full border-0 bg-[#071025]"
    />
  );
}
