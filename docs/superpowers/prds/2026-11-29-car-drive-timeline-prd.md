# Product Requirements Document (PRD): Continuous Car-Driven Hero Orbit & GitHub-Grid Vertical Timeline

**Document Version:** 2.0  
**Date:** 2026-11-29  

---

## 1. Problem Statement & Product Vision

### Current State
- Static portfolio sections separate the Hero contribution-grid car animation from the timeline and project listings, breaking visual continuity once the user scrolls down.

### Product Vision
Deliver one continuous, scroll-driven motorsport experience paired with a **floating dark glassmorphism navbar** and an **agent-readable `llms.txt` plain-text route**:
1. **Floating Black Glassmorphism Nav & Agent Route:** A frosted dark pill navbar (`Nav`) floats at the top with quick sector links and a `FOR AGENTS` button opening a clean semantic & raw Markdown (`llms.txt`-compatible) view (`/?view=agent`, `/agent`, `/llms.txt`).
2. **Center Stage Hero:** The hero identity card (driver ribbon, full name, `Full-Stack & AI Engineer` subtitle, resume summary bio, `View Work`, and `Resume` CTAs) sits centered while the top-down supercar orbits around its perimeter, igniting GitHub grid tiles.
2. **Center Stage Hero:** The hero identity card (bold dark `FULL-STACK & AI ENGINEER` header, full name, resume summary bio, `View Work`, and `Resume` CTAs) sits centered while the top-down supercar orbits around its perimeter, igniting GitHub grid tiles.
3. **Seamless Car Transition (No Smoke Curtain):** As soon as the user scrolls down from Hero (or clicks `View Work`), there is **no screen-blocking smoke veil or scroll lock** — the exact same Hero car smoothly peels out of its orbit, steers to face downward, and drives continuously down into the next section.
4. **GitHub-Grid Vertical Timeline & Headlight Tech Stack:** Instead of an asphalt road, the GitHub contribution heatmap grid continues down through **Experience** (descending order, emphasized company headings) -> **Hacks & Wins** (headings + photos + short project summaries, no dates or inspect modal) -> **Projects** (with YouTube demo embeds) -> **Tech Stack** (`logo.dev` categories illuminated in the car's forward headlight cones) -> **Contact** (checkered finish gate + staggered multi-colored highway direction signpost). As the car drives vertically down the corridor, the GitHub grid tiles fill dynamically inside the lane without colliding with flanking card prose.

---

## 2. Goals & Success Metrics

| Goal | Measurable Outcome |
|---|---|
| **Unobstructed Centerpiece Identity** | Hero card sits centered in the viewport; orbital car waypoints maintain >= 34px (mobile) / >= 64px (desktop) clearance outside the card bounding box. |
| **Zero-Friction Continuous Transition** | Scrolling down never locks or obscures the screen with smoke; the Hero car smoothly blends (`0 -> 1`) into vertical driving heading directly into `#experience`. |
| **GitHub Grid Replaces Asphalt Road** | Full-journey contribution heatmap grid spans Hero through Contact; tiles fill with light-mode heatmap colors (`#bae6fd` → `#ea580c`) along the car's trajectory (including fast-scroll path interpolation), while colorful flowing ASCII waves render softly behind the timeline/stack corridor only. |
| **Clear Sector Progression** | Vertical drive displays **Sector 01: Experience (3, descending)** -> **Sector 02: Hacks & Wins (5, curated order, no dates)** -> **Sector 03: Projects (3, including `03 Caliper [IN PROGRESS]`)** -> **Sector 04: Tech Stack (4 `logo.dev` groups)** -> **Contact 5-Plank Signpost** in sequence. |
| **Clean Asset Bundling & Embedded Demos** | `public/` removed; photos and resume PDF bundled in `src/assets/`; Torrentia & AirLink feature responsive `16:9` YouTube demo embeds. |
| **60fps Sticky Canvas Performance** | Bounded `100vh` sticky `<canvas>` draws only visible grid rows (`O(1)` neighborhood activation), achieving smooth 60fps across desktop (`1440×900`) and mobile (`375×812`). |

---

## 3. Functional Requirements

### FR-1: Centered Hero & Orbital Perimeter
- **FR-1.1:** Center the F1 driver card (ribbon, name, role, bio, `View Work`, `Resume`) vertically and horizontally in `#hero`.
- **FR-1.1:** Center the F1 driver card (role eyebrow, name, bio, `View Work`, `Resume`) vertically and horizontally in `#hero`.
- **FR-1.2:** Keep `Resume` wired to the bundled PDF in `src/assets/` (no `public/` folder).
- **FR-1.3:** Dynamically compute the closed Catmull-Rom racing loop outside the centered card's bounding box.
- **FR-1.4:** Preserve hover contribution tooltips (`contributions on date`) and click-to-boost turbo speed (`boostFrames`).
- **FR-1.5:** Clicking `View Work` smoothly scrolls directly to `#drive-timeline`.

### FR-2: Seamless Car Continuity (Hero Orbit -> Vertical Drive)
- **FR-2.1:** Remove any full-screen smoke curtain overlay or scroll-locking gate.
- **FR-2.2:** Use one continuous car instance across `#hero` and `#drive-timeline`. As `window.scrollY` progresses across `[0, heroHeight * 0.72]`, smoothly blend the car's position and heading from its live Hero orbit pose to the vertical timeline lane facing downward (`Math.PI / 2`), and smoothly back into orbit when scrolling back up to the top.

### FR-3: GitHub Contribution Grid Highway
- **FR-3.1:** Replace the asphalt road and lane dashes in `#drive-timeline` with the GitHub contribution heatmap grid extending continuously down the drive world.
- **FR-3.2:** Fill grid tiles with heatmap colors as the car and rear tire smoke pass over them (interpolating along `prevY -> currY` so fast scrolling never leaves uncolored gaps).
- **FR-3.3:** Drive the car vertically down the center corridor (desktop) or left rail (mobile) with subtle lane sway toward the active milestone or Tech Stack category, twin warm/cyan headlight beams (`drawCar`), and fading tire skid marks/smoke.
- **FR-3.4:** Continue `#drive-world` seamlessly through **Sector 04: Tech Stack (`#skills`)** (illuminating `logo.dev` badges inside the car's headlight beam) and conclude at `#contact` with the Checkered Finish Gate and 4-Way Direction Signpost above `Footer`.

### FR-4: Ordered Sector & Content Inventory
1. **Sector 01 // Experience (`#experience` — descending chronological order)**
   - Astryx.ai (`June 2026 – August 2026`)
   - GarunaCDX (`March 2026 – April 2026`)
   - Zeu at riidl (`January 2026 – March 2026`)
2. **Sector 02 // Hacks & Wins (`#hacks` — curated order, NO dates)**
   - Heading + badge + project label + photo showcase (where available) + concise project summary directly on the entry; zero `dateLabel` and no `Inspect details` modal button.
3. **Sector 03 // Projects (`#projects`)**
   - `01` **Torrentia** — High-Throughput P2P Content Distribution Network (YouTube embed `ugdvt36h2M0` + GitHub repo link)
   - `02` **AirLink** — Remote Execution Harness & Safety Gateway (YouTube embed `Mmmnd_X7pFs` + GitHub repo link)
   - `03` **Caliper** `[IN PROGRESS]` — Local-First LLM Inference Load Tester (TTFT/TPS/p99 latency, GitHub repo link, no video placeholder)

- **FR-5 (Borderless Light Mode, Smoothed Triangle Cursor, Timeline ASCII Waves & F1 Typography):** Render the entire site in warm cream light mode (`#FAF9F6` / `#F3F1EB`, `#111111` ink) with a pitch-black `#0A0A0A` elevated `Footer` and `overflow: clip` on `#drive-world`, F1 `Geist` (bold/black italic display) + `Geist Mono` fonts (including F1 display typography for the `Contact Me` header), a single smoothed Recordly-style triangle pointer cursor (`Cursor.tsx`), borderless entries (no card boxes), subtle oversized F1 italic background watermark numbering (`01`, `02`...) replacing diamond icons, emphasized company headings & full inline technical bullets on Experience/Project cards (no inspect modal trigger), product-focused Hack descriptions paired with exact GitHub repository URLs and no redundant `"Special"` prefix, animated colorful ASCII glyph waves exclusively below Hero (`#drive-timeline` onward), thick corridor-clamped heatmap tile activation (`trackHalfW = 86px` desktop / `34px` mobile) paired with 2026-only contribution tooltip dates, and white `logo.dev` / verified brand badges (including official Fhenix Protocol imagery). Desktop (`>= 768px`) alternates left/right around a `176px` corridor; mobile (`< 768px`) uses a `56px` left car rail.

### FR-6: Floating Navbar, Plain Agent Route & Lower-Section Sync
- Render a fixed black frosted glassmorphism capsule navbar (`Nav.tsx`) with brand mark, anchor navigation (`Experience`, `Hacks`, `Projects`, `Stack`, `Contact`), and `FOR AGENTS` mode switcher; provide semantic HTML + toggleable/copyable raw Markdown (`AgentView.tsx` + `src/lib/agentMarkdown.ts`) reachable via `/?view=agent`, `?format=plain`, `/agent`, or `/llms.txt` plus `<link rel="alternate" type="text/markdown">`.
- Keep all achievement images and updated resume PDF bundled in `src/assets/` with `public/` removed.
- Populate **Sector 04: Tech Stack (`#skills`)** from the resume's Technical Skills categories (`Languages`, `Systems & Backend`, `Security & Infrastructure`, `Frontend & Mobile`) with highway-green directional plaques and `LogoPill` (`logo.dev`) badges lit by the car's headlights; remove `About` and `Certifications`; and render unique resume contact routes (Email, Phone, GitHub, LinkedIn, X) cleanly without duplicate email planks on a staggered multi-colored **Destination Direction Signpost** in `#contact` followed cleanly by pitch-black `Footer`.

---

## 4. Non-Functional Requirements
- **NFR-1 Performance:** Bounded `100vh` sticky canvas (`dpr <= 2`), viewport row culling, lazy hover date formatting, `O(1)` spatial grid lookup.
- **NFR-2 Accessibility & Hygiene:** Zero new npm dependencies; strict TypeScript & ESLint; keyboard focus rings across all signpost destinations, semantic external links (`rel="noopener noreferrer"`), and clean inline content without modal traps.
