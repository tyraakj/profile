# Technical Specification: Continuous Car-Driven Hero Orbit & GitHub-Grid Vertical Timeline

**Spec Version:** 2.0  
**Date:** 2026-11-29  
**PRD Reference:** [2026-11-29-car-drive-timeline-prd.md](../prds/2026-11-29-car-drive-timeline-prd.md)  
**Stack:** React 19, TypeScript, Vite, HTML5 2D Canvas, CSS (`src/index.css`) — zero new external dependencies.

---

## 1. Unified Drive World Architecture

Wrap `<Hero />`, `<VerticalDriveTimeline />`, `<Skills />`, and `<Contact />` inside a single `<div id="drive-world" className="drive-world">` (`overflow: clip`) container inside a dedicated `DrivePortfolio` view component in `src/App.tsx`, topped by a fixed `<Nav />` black frosted glassmorphism pill navbar (`z-index: 9998`) and switched cleanly with `<AgentView />` when `isAgentViewLocation(pathname, search)` is active:
- A single sticky `<canvas id="car-grid-canvas" className="drive-world-canvas" />` (`position: sticky; top: 0; height: 100vh; width: 100%; z-index: 2; pointer-events: none; margin-bottom: -100vh;`) sits at the top of `.drive-world` and travels with the viewport from the top of `#hero` all the way down through `#skills` to `#contact`, clipped cleanly at `#drive-world`'s bottom edge above `.eof-footer` (`position: relative; z-index: 5; background: #0A0A0A`).
- `.drive-world` provides `#FAF9F6` warm-cream light-mode background (`background: var(--bg)`); `.drive-world-canvas` renders transparently over it:
  1. World-locked GitHub contribution grid cells (only rows visible in the current viewport slice `[0, H]`),
  2. Animated colorful flowing ASCII glyph waves rendered exclusively below Hero (`worldY >= timelineWorldTop`, never behind Hero),
  3. Fading light-slate tire skid marks & volumetric smoke puffs,
  4. One continuous top-down supercar (`drawCar`) with twin warm/cyan headlight cones transitioning seamlessly from Hero orbit -> vertical timeline -> Tech Stack -> Contact signpost!
- Borderless editorial content (`.hero-editorial` at `z-index: 4` inside `.hero-ui`, open `.drive-entry` blocks, `.drive-skills-section`, split `.drive-sector-gate`, and `.contact-signpost-section` at `z-index: 3`) sits cleanly above the canvas while leaving the orbital perimeter and vertical highway corridor clear.
- Hover tooltips and click-to-boost on `#hero` listen on `heroEl` / `worldEl` and ignore events originating inside interactive cards/buttons/links/iframes (`!(target.closest(".hero-editorial, .drive-entry, button, a, iframe"))`).

---

## 2. Continuous Car & GitHub Grid Engine (`src/lib/carRenderer.ts` & `src/hooks/useDriveWorldCanvas.ts`)

### 2.1 Pure Math Additions (`src/lib/carRenderer.ts`)
- `smoothstep(edge0: number, edge1: number, x: number): number` — smooth `t * t * (3 - 2 * t)` clamp `[0, 1]`.
- `blendCarPose(orbit: { x: number; y: number; angle: number }, drive: { x: number; y: number; angle: number }, blend: number)` — linearly blends `x`, `y` and shortest-arc `lerpAngle(orbit.angle, drive.angle, blend)`.

### 2.2 Continuous Scroll-Linked Car (`src/hooks/useDriveWorldCanvas.ts`)
- **World-to-Viewport Coordinates:**
  - Measures `worldRect = worldEl.getBoundingClientRect()` and `heroRect = heroEl.getBoundingClientRect()`.
  - `scrollProgress = Math.max(0, -worldRect.top)` (equals `window.scrollY` while `#drive-world` starts at top).
  - `orbitBlend = smoothstep(0, heroRect.height * 0.72, scrollProgress)`:
    - `0.0`: Hero resting state — car follows the 12-waypoint Catmull-Rom orbital loop around `cardRef` (`orbitWorldY + worldRect.top` in viewport coords).
    - `0.0 -> 1.0`: Smooth exit peel — car steers smoothly from its current orbital coordinates into the vertical drive track `(roadX, driveY, Math.PI / 2)`.
    - `1.0`: Timeline & Tech Stack cruise — car drives along `roadX = isMobile ? 42 : W / 2` (aligned to the `14px` left padding + `56px` mobile rail center, with desktop lateral sway `±16px` toward the active milestone or Tech Stack category `activeStop.side`), clamped vertically between `#drive-timeline` start (`timelineRect.top + 125`) and the `#contact` terminus (`contactRect.top + 145`).
- **World-Locked GitHub Heatmap Grid (Replaces Asphalt Road):**
  - Covers full `.drive-world` width & height (`cols = Math.ceil(W / step) + 1`, `rows = Math.ceil(worldH / step) + 1`).
  - Uses clustered procedural contribution densities (`level 1..5` mapped to light-mode `HEATMAP_COLORS` from sky blue `#bae6fd` to flame orange `#ea580c`).
  - Only renders visible rows intersecting `[worldOffset - step, worldOffset + H + step]` in batched per-level `beginPath()`/`fill()`/`stroke()` calls.
  - Activates cells in an `O(1)` neighborhood (`radius = 115px` desktop Hero / `90px` desktop timeline, `85px` mobile Hero / `40px` mobile timeline) along interpolated steps between `(prevCarWorldX, prevCarWorldY)` and `(carWorldX, carWorldY)` plus active smoke particle positions, clamped vertically below Hero (`cellWorldY >= timelineWorldTop - step * 2`) inside `Math.abs(cellWorldX - roadX) <= trackHalfW` (`isMobile ? 34 : 86`) so the thicker corridor track fills vividly without colliding with side card prose!
  - Timeline band (`worldY >= timelineWorldTop`) layers colorful multi-harmonic ASCII waves (`evaluateAsciiWaveCell` / `ASCII_WAVE_COLORS`) softly behind `.drive-entry` items (`pointer-events: none`) with subtle cream radial text cushions behind cards, keeping `#hero` visually crisp above.
  - Preserves Hero hover tooltip (`${contributions} contributions on ${cellDateFormatter.format(timestamp)}` restricted strictly to UTC 2026 dates) and click turbo boost (`boostFrames = 75`).

---

## 3. Data, Projects & Cleanups

- **Visual System:** Warm cream light mode (`#FAF9F6` / `#F3F1EB`, `#111111` ink) across all visual sections (`Hero`, `VerticalDriveTimeline`, `Skills`, `Contact`) paired with a black `#0A0A0A` elevated `Footer` and floating dotless black frosted glassmorphism capsule `Nav`, F1 `Geist` bold/black italic + `Geist Mono` typography (including F1 display treatment on `.contact-signpost-section .section-label`), single smoothed Recordly-style triangle pointer cursor (`Cursor.tsx`), borderless open timeline & Tech Stack entries (`#skills` Sector 04 groups lit dynamically in the car's twin headlight cones with highway-green directional plaques and `LogoPill` badges from `src/lib/logos.ts`; `#about` & `#certifications` removed), a staggered multi-colored **Destination Direction Signpost** at `#contact`, colorful ASCII waves behind the scroll track below Hero, and `src/lib/logos.ts` + `src/components/LogoPill.tsx` (`logo.dev` badges plus verified official brand marks such as Fhenix Protocol, with graceful dot fallback).
- **Navigation & Agent-Readable Plain View (`src/components/Nav.tsx`, `src/components/AgentView.tsx`, `src/lib/agentMarkdown.ts`):** Fixed top black glassmorphism pill navbar (`background: rgba(14, 14, 17, 0.78); backdrop-filter: blur(18px)`) exposing dotless brand label, anchor links (`#experience`, `#hacks`, `#projects`, `#skills`, `#contact`), and a `FOR AGENTS` button pushing `/?view=agent`. `AgentView` (also matched at `?format=plain`, `/agent`, and `/llms.txt`) renders structured semantic HTML with table-of-contents anchors, `[IN PROGRESS]` project badges, direct repository URLs, raw Markdown toggle, clipboard copy helper (`buildAgentMarkdown`), and external `<link rel="alternate" type="text/markdown">` discovery metadata in `index.html`.
- **AirLink YouTube Embed & Caliper In-Progress Entry (`src/data/portfolio.ts`):**
  Update AirLink `youtubeEmbedUrl` to `"https://www.youtube.com/embed/Mmmnd_X7pFs?si=yhW1Obb1pO0ze_co"` (normalized via `toYouTubeEmbedUrl` -> `https://www.youtube-nocookie.com/embed/Mmmnd_X7pFs?rel=0`), wire exact repository URLs on `Torrentia`, `AirLink`, `fheENV`, `MelodyPay`, and `Caliper` (`03 Caliper`, `status: "IN PROGRESS"`, `youtubeEmbedUrl: null`).
- **Removed Modules:**
  - Delete `src/components/SmokeTransitionOverlay.tsx`
  - Delete `src/hooks/useSmokeTransition.ts`
  - Delete `src/hooks/useCarGridCanvas.ts` & `src/hooks/useVerticalDriveCanvas.ts` (unified into `src/hooks/useDriveWorldCanvas.ts`)
- **`Hero.tsx`:**
  - `Full-Stack & AI Engineer` subtitle with concise resume summary bio, `View Work` smoothly scrolling (`document.getElementById("drive-timeline")?.scrollIntoView({ behavior: "smooth" })`), and `Resume` CTA wired to bundled `meta.resumeUrl`.
- **`VerticalDriveTimeline.tsx`:**
  - Receives `activeStopId` and `sectionRef` from `DrivePortfolio` / `useDriveWorldCanvas` (no second car canvas inside `VerticalDriveTimeline`).
  - Split `.drive-sector-gate` grid (`minmax(0, 1fr) 176px minmax(0, 1fr)` on desktop so `SECTOR 01` and `EXPERIENCE` flank the thicker center corridor cleanly; left-offset on `56px` mobile rail).
  - Uses visible subtle oversized F1 italic background watermark numbering (`01`, `02`...) instead of diamond icon badges, emphasizes Experience organization headings (`.drive-entry-company-row`), renders `.drive-status-pill` (`IN PROGRESS`) when set, omits video placeholders when `youtubeEmbedUrl` is `null`, renders Experience (descending) & Projects (`01 Torrentia`, `02 AirLink` with normalized YouTube embeds, `03 Caliper`) full technical bullets directly inline (no modal trigger / inspect button), and keeps Hacks & Wins date-free & product-focused with exact repo links and no repeated `"Special"` qualifiers.
- **`Skills.tsx` & `Contact.tsx`:**
  - `Skills` renders Sector 04 (`buildSkillStops(skills)`) along the same alternating corridor inside `#drive-world` with reflective highway-green white-bordered category plaques (`.skill-highway-plaque`) pointing into the center lane, registering each `[data-stop-id]` card with `cardRefs` so `useDriveWorldCanvas` illuminates its `LogoPill` (`logo.dev`) badges when the car's headlights pass beside it.
  - `Contact` sits at `#contact` (`contactRef`) inside `#drive-world` with the Checkered Finish Gate, circular route cap, central timber signpost pole, and 5 non-duplicate multi-colored staggered swallowtail direction planks (`EMAIL`, `PHONE`, `GITHUB`, `LINKEDIN`, and `X // SOCIAL`).
