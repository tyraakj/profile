# Design Specification: Warm-Cream Name-Only Open Graph Image (`og.jpg`) & GitHub-Grid `T` Favicon

**Date:** 2026-12-02  
**Dimensions:** `1200×630` JPEG under 300 KB (`src/assets/og.jpg`, served at `/og.jpg`) + `64×64` SVG / `180×180` PNG GitHub-grid `T` favicon (`src/assets/favicon.svg`, `src/assets/favicon.png`)  
**Scope:** Custom light-mode Open Graph card, GitHub contribution-grid `T` favicon, and SEO/social `<meta>` tags in `index.html` with zero new npm dependencies.

---

## 1. Visual Architecture
Translates the layered engineering collage structure directly into Tyra KJ's warm-cream light-mode portfolio visual system (`#FAF9F6`, `#111111` ink, `Geist`, `Geist Mono`, and `HEATMAP_COLORS`) without dark card overlays or graph labels/numbers:

1. **Warm-Cream Light Mode GitHub Grid:** Full-bleed `#FAF9F6` canvas overlaid edge-to-edge with `#EEECE5` rounded grid squares and an orbital heatmap ring in `#BAE6FD`, `#60A5FA`, `#818CF8`, `#FBBF24`, and `#EA580C` (zero dark card wrapper, zero contribution numbers, zero axis legends).
2. **Translucent Corner Code & Math Watermarks:** Crisp Go/MCP snippet top-left, mathematical expressions (`f(x, n)`, `h(x)`, `sin(...)`) top-right, HTML/OG snippet bottom-left, and `buildHighwayStops` / `evaluateAsciiWaveCell` bottom-right over soft cream readability cushions.
3. **Typography Centerpiece (`Geist` & `Geist Mono`):**
   - Tracked `Geist Mono` eyebrow (`FULL-STACK & AI ENGINEER`)
   - F1 oblique `Geist` 900 display headline (`TYRA KJ`) centered cleanly over a soft `#FAF9F6` radial cushion (no cartoon stroke outline)
   - Concise one-line engineering summary (`Building web, mobile, and AI agent architectures across TypeScript, Go, and Python.`).
4. **Foreground Stack Stickers & Mini Telemetry Car:** Tilted white-framed stickers displaying authentic official `logo.dev` marks (`TypeScript`, `React`, `Go`, `Python`, `Docker`, `Next.js`) across the lower tier plus a subtle top-down telemetry car gliding along the upper-right heatmap curve.

---

## 2. Asset Delivery & Meta Tags
- Store `1200×630` compressed JPEG (<300 KB for WhatsApp compatibility) at `src/assets/og.jpg` alongside 5×5 GitHub-grid `T` favicon assets `src/assets/favicon.svg` and `src/assets/favicon.png` (keeping `public/` absent).
- Serve `/og.jpg`, `/favicon.svg`, `/favicon.png`, and `/apple-touch-icon.png` in Vite dev/preview middleware and emit them at `dist/` root during `vite build` via `rootAssetsPlugin()` in `vite.config.ts`.
- Declare Open Graph (`og:type`, `og:url`, `og:title`, `og:description`, `og:image`, `og:image:secure_url`, `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`) and Twitter (`summary_large_image`, `@tyraaakj`) tags in `index.html` pointing to `https://tyrakj.vercel.app/og.jpg`.
