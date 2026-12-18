---
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
created: 2026-11-05
revised: 2026-11-05
title: "The Architect's Field Journal & Personal Journey for /about"
---

# Unified Plan: The Architect's Field Journal & Personal Journey

## Goal Capsule
- **Objective**: Transform the static 3-column "Institutional Chapters" on `/about` into an immersive, scroll-scrubbed "Architect's Field Journal". It traces a continuous chalk line path across 4 career and personal milestones with smooth 2.5D camera framing, tactile artifacts, and a dynamic spotlight focus.
- **Means**: A 300vh scroll wrapper containing a `sticky top-0 h-screen` stage, driven by one GSAP `ScrollTrigger` scrub timeline (`useGSAP()` from `@gsap/react`), Rough.js vector artifacts, and transform-only camera movement. Design choices follow the repo's `frontend-design` skill (one memorable moment, restraint, no generic defaults). Design specs are consolidated in [`docs/design/SHOWCASE_DESIGN.md`](../design/SHOWCASE_DESIGN.md).
- **Stop Conditions**: The journal scrubs smoothly on desktop (`>= 768px`), falls back to a clean vertical chalk-stepper below 768px and under `prefers-reduced-motion`, `tsc`/`lint`/`prisma validate`/`build` all pass, and zero dependencies are added.

---

## Product Contract

### Problem Frame
`/about` presents career history as three static, uniform slate cards (`institutionalMilestones`). It lacks the tactile depth and storytelling of reference experiences like `bajkamalsingh.me`. Visitors miss the narrative arc: DSP at MIT Manipal, enterprise actuarial ML at EXL Service, tech product strategy in business school, and off-duty rituals.

### Requirements
- **R1 (Design doc first)**: Visual tokens, camera presets, and artifact schemas are documented in `docs/design/SHOWCASE_DESIGN.md` (new Section 7) **before** any component code is written (U1 is a gate for U2–U4).
- **R2 (Dedicated scope)**: The experience lives only on `/about` (`app/about/page.tsx`), replacing the milestone grid without altering other sections or SEO metadata. `page.tsx` stays a server component and imports the client viewer.
- **R3 (4-stop arc)**: The chalk path visits, in order:
  1. *Stop 01*: MIT Manipal (B.Tech ECE / DSP & Hardware)
  2. *Stop 02*: EXL Service (Lead Analytics Architect / Enterprise ML & Actuarial GLMs)
  3. *Stop 03*: MBA Candidate (Tech Strategy, Unit Economics & AI PRDs)
  4. *Stop 04*: Field Notes & Off-Duty (10k running, planar audio, V60 pour-over)
- **R4 (Tactile artifacts)**: Each stop shows **at most two** unique artifacts (Fourier sketch, ink stamp, 2×2 strategy matrix, metric tags) with Rough.js borders. Monospace is used only where literal (the GLM code snippet); other annotations use the chalk/handwritten face already defined in the design doc.
- **R5 (2.5D camera)**: The stage sits at a subtle 10–15° tilt (`perspective` set on the stage parent, `rotationX` on the canvas). The scrub timeline pans (`xPercent`, `yPercent`) and scales (`1.0 → 1.25`) to frame the active stop as the chalk tip arrives. The chalk line drawing plus camera pan is the one memorable moment; keep tilt subtle and add no other kinetic effects.
- **R6 (Focus contrast)**: The active artifact is full opacity; other nodes rest dimmed (opacity only). No radial spotlight.
- **R9 (Opening frame)**: At scroll 0 the board is not empty: the chalk tip sits at Stop 1 and its title and artifacts are already visible.
- **R10 (Copy and type)**: Stop titles are plain, specific and active (what was done, not a label like "Stop 04 · Field Notes"). No all-caps eyebrow labels (ink stamps are the only all-caps, as stamps are). Body text lines stay under 80 characters. Numbering is allowed only for the three career stops; the off-duty stop is not numbered as a career step.
- **R7 (Adaptive + a11y)**: Below 768px or with `prefers-reduced-motion: reduce`, the pinned scene is not shown; a vertical chalk-stepper is shown instead. All journal text must be real DOM text in reading order, not only SVG.
- **R8 (Content sign-off)**: Specific public claims (`+$12M RECOVERED`, `sub-100ms inference`, coordinates `13.34°N, 74.78°E`) must be confirmed by the owner before merge. Implementer: leave them as named constants at the top of the data block so they are trivial to edit, and flag them in the PR/summary.

### Scope Boundaries
- **In-Scope**: `docs/design/SHOWCASE_DESIGN.md`, `components/about/ChalkJournalViewer.tsx`, `components/about/JournalTactileNode.tsx`, `app/about/page.tsx`.
- **Out-of-Scope**: `/`, `/work`, `/resume`, `/blog`; new npm packages; audio libraries.

---

## Planning Contract

### Key Technical Decisions (KTDs)
- **KTD 1 (Single design doc)**: Section 7 of `SHOWCASE_DESIGN.md`; no new design files. Use correct repo-relative paths in any links (existing links in that doc point to a stale `portfolio_platform` path; do not copy them).
- **KTD 2 (One scrubbed timeline, one pinning mechanism)**: Outer wrapper is `h-[300vh]`; inside it a `sticky top-0 h-screen overflow-hidden` stage. One `gsap.timeline` with `ScrollTrigger { trigger: wrapper, start: "top top", end: "bottom bottom", scrub: 1.8 }`. **Do not use ScrollTrigger `pin` or `anticipatePin`**, since sticky already pins and mixing them fights. Do not use `quickSetter`; the timeline owns camera keyframes (one tween per stop transition) and the chalk `strokeDashoffset`.
- **KTD 3 (Compositor-friendly animation)**: Animate only `transform` (`xPercent`, `yPercent`, `scale`, `rotationX`), `opacity`, and `strokeDashoffset`. Do not update CSS variables that feed a `background` gradient per frame. Set `perspective` on the stage parent and `will-change: transform` only on the canvas.
- **KTD 4 (SSR-safe responsive switch)**: Render both layouts. Show the stage with `hidden md:block` and the stepper with `md:hidden`. Create the timeline inside `gsap.matchMedia()` within `useGSAP`, with conditions `(min-width: 768px) and (prefers-reduced-motion: no-preference)`, so it builds and reverts live on resize or preference change. Do not read `window.matchMedia` during render. When reduced motion is on at desktop width, the stepper must also show (add the `motion-reduce:` variants so CSS agrees with the matchMedia condition).
- **KTD 5 (Plugin and refresh hygiene)**: `gsap.registerPlugin(ScrollTrigger, useGSAP)` at module scope of the client component. Call `ScrollTrigger.refresh()` after `document.fonts.ready` so pin offsets don't drift. `useGSAP({ scope })` handles cleanup on unmount.
- **KTD 6 (Rough.js stability)**: Generate Rough.js shapes with fixed seeds, memoized with `useMemo`, over **fixed `viewBox` sizes** (no `ResizeObserver`; YAGNI).
- **KTD 7 (Zero new dependencies)**: Reuse `gsap`, `@gsap/react`, `roughjs`, `lucide-react`, `framer-motion` only.
- **KTD 8 (Single data source)**: Reuse the existing `institutionalMilestones`-style content for the stepper where it overlaps with the stops; define the 4 stops once (array in `ChalkJournalViewer.tsx`) and feed both the stage and the stepper. Do not duplicate copy.

---

## Implementation Units

Keep each checkpoint under ~150 changed lines (AGENTS.md diff budget). U2 should be split into two checkpoints (stops 1–2, then stops 3–4).

### U1. Design document (gate)
- **File**: `docs/design/SHOWCASE_DESIGN.md`
- Add **Section 7: The Architect's Field Journal & Personal Journey**:
  - Slate binder tokens (`#14161f`, chalk grid `rgba(255,255,255,0.05)`, brass fasteners `#d97706`).
  - 4-stop camera table (`xPercent`, `yPercent`, `scale`, `rotationX`) with concrete numbers chosen by the implementer.
  - Artifact schemas: polaroid, ink stamp, formula card, 2×2 matrix.
  - Mobile rule (< 768px uses stepper) and reduced-motion contract.
  - **Layout concept**: ASCII wireframes of (a) the desktop canvas showing where the four stops sit, the chalk path shape and text alignment, and (b) the mobile stepper. Include the opening frame (R9).
  - **Type roles**: read existing Section 4 first and reuse its faces; state which face is used for stop titles, body, annotations, and the one monospace use.
  - **Copy rules**: R10, plus the final stop titles and one-line descriptions.
  - Note that the `frontend-design` skill's anti-default checklist (no cream+terracotta, no identical card kit, no tracked all-caps eyebrows, no scattered entrance animations) applies to this work.
  - Update the design doc's Anti-Patterns (Section 6) only if something new applies.

### U2. Tactile artifacts
- **File**: `components/about/JournalTactileNode.tsx` (`"use client"` only if needed)
- Artifacts (max two per stop, R4):
  - MIT Manipal: polaroid with masking tape and coordinates; Fourier wave doodle.
  - EXL Service: GLM snippet card (the one monospace use); emerald `+$12M RECOVERED` stamp. Fold the sub-100ms figure into the card text rather than a third artifact.
  - MBA: 2×2 strategy matrix card; PRD sticky note.
  - Off-duty: 10k split badge plus V60 brew ratio on one card; planar headphone sketch.
- Memoized, seeded Rough.js borders on fixed `viewBox`es (KTD 6). Text is real DOM text (R7).

### U3. Viewer
- **File**: `components/about/ChalkJournalViewer.tsx` (`"use client"`)
- Stage per KTD 2/3: sticky stage, perspective parent, canvas with `rotationX`, SVG chalk path (stops 1→2→3→4) animated via `strokeDashoffset`, camera tweens per stop, non-active nodes dimmed via opacity. Opening frame per R9.
- Responsive and reduced-motion handling per KTD 4; stepper markup shares the stop data (KTD 8). The stepper uses real headings and a semantic list, and all interactive elements have visible keyboard focus.
- Registration, refresh and cleanup per KTD 5.

### U4. Page integration
- **File**: `app/about/page.tsx`
- Replace the `institutionalMilestones` grid section with `<ChalkJournalViewer />`. Remove the now-unused constant/imports if nothing else uses them. Keep intro, bookshelf, contact and metadata untouched. No layout bleed: the 300vh wrapper must not leave extra scroll space after the journal ends.

---

## Verification Contract

### Automated (run all; all must exit 0)
```bash
npx tsc --noEmit
npm run lint
npx prisma validate
npm run build
```
Note: `build` must not depend on a live database for `/about`. If it fails for DB reasons unrelated to this change, report that rather than patching around it.

### Manual matrix
1. **Desktop scrubbing**: scroll `/about` at ≥768px. The journal stays pinned, tilts, draws the path, and frames stops 1→4 in order, then releases to the next section with no dead scroll space.
2. **Focus contrast and opening frame**: at scroll 0 stop 1 is already visible (not an empty board); the active node is full opacity, others dimmed; no other motion plays on load or scroll.
3. **Resize**: drag across 768px in both directions. The scrubbed scene tears down and rebuilds (no stuck transforms, no horizontal overflow); the stepper shows below 768px.
4. **Reduced motion**: enable `prefers-reduced-motion: reduce` (including toggling while the page is open). The stepper shows immediately, with no scrubbing.
5. **Navigation cleanup**: `/about` → `/work` → back. No console errors, no duplicate triggers (`ScrollTrigger.getAll().length` is stable).
6. **Accessibility and copy**: tab and keyboard-scroll (Space/PageDown/End) work with visible focus; anchor jumps land correctly; text is selectable and in reading order; contrast is acceptable on the slate background; stepper has real headings and list semantics; titles follow R10 (no all-caps eyebrows, lines under 80 characters).
7. **Performance**: record a Chrome Performance trace while scrolling; no long layout/paint spikes from the journal and frame rate stays near 60fps on desktop.
8. **Content**: owner has confirmed the R8 claims.

There is no automated UI test unit in this repo; the manual matrix is the acceptance test.

---

## Definition of Done
- [ ] `docs/design/SHOWCASE_DESIGN.md` has Section 7 including wireframes, type roles and copy rules (merged before component work).
- [ ] `components/about/JournalTactileNode.tsx` implemented per U2.
- [ ] `components/about/ChalkJournalViewer.tsx` implemented per U3 (sticky + single scrub timeline, `gsap.matchMedia`, stepper fallback).
- [ ] `app/about/page.tsx` integrated per U4.
- [ ] `tsc`, `lint`, `prisma validate`, `build` all pass.
- [ ] Manual matrix items 1–7 verified; R8 flagged for owner confirmation.
