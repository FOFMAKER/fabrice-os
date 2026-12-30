// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  nitro: {
    preset: "vercel",
    routeRules: {
      "/assets/**": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/badges/**": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/mascot/**": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/og-image.png": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-art.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-couch.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-desk.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-listening.js": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-lounge.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-max.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-pano.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-parkr.jpg": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-room.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-tmf.png": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-tour.js": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/studio-trackpad.webp": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
    },
  },
});
