---
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
created: 2026-11-05
revised: 2026-11-05
title: "Personal Dossier: Playful Chalk Doodle Redesign & Motion Animations"
---

# Unified Plan: Playful Chalk Doodle Redesign & Motion Animations

## Goal Capsule
- **Objective**: Transform `/about` from a static, developer-heavy layout into a vibrant, playful chalkboard experience bursting with hand-drawn SVG doodle animations, matching the playful energy of the site's header (`:)`, spiky hair avatars, radiant sunbursts, and sketchy ovals). Correct biography copy (remove Ambala, use Maharashtra, mention B.Tech ECE plainly, clarify Networth Corp as an analytics service company).
- **Means**: Implement hand-drawn animated SVG doodles across all components:
  1. **Spotify**: Rotating vinyl record doodle with floating animated music notes (`♪`, `♫`), vibrating electric guitar / bass subwoofer squiggles.
  2. **Strava**: Sketched runner with speed lines (`💨`), animated rotating bicycle wheels, badminton shuttlecock smash arc, and an animated chalk GPS route trail.
  3. **Polaroids**: Taped corner doodles (sun, shuttlecock, rock horn `🤘`, coffee steam) with fluid hover-spring reaction doodles (`animate-doodle-bounce`).
  4. **Chapters & Bio**: Pinned sticky notes with washi tape, hand-drawn annotations, corrected locations (Haryana, West Bengal, Maharashtra, Delhi; APS Shankar Vihar; B.Tech in Electronics & Communication; Networth Corp analytics services).
- **Stop Conditions**: All 3 verification checks (`tsc`, `lint`, `prisma validate`) pass with zero errors; no new npm dependencies; buttery 60fps animations that respect `prefers-reduced-motion`.

---

## Product Contract

### Problem Frame
The user noted:
1. **Copy inaccuracies**:
   - "remove ambala"
   - "instead of pune, state maharashtra"
   - "instead of focusing DSP, just mention Btech in Eletronics and communication"
   - "networth corp is basically an analytics service company"
2. **Missing Doodle Life & Motion**:
   - The Spotify and Strava cards felt dead, stiff, and static.
   - The Polaroids lacked doodle animations.
   - The overall page lacked the playful chalkboard doodle animations seen in the header and navigation flyouts.

### Requirements
- **R1 (Corrected Bio Copy)**:
  - Intro & Chapter 1: States lived in are **Haryana, West Bengal, Maharashtra, and Delhi**; high school at **Army Public School Shankar Vihar**. No mention of Ambala or Pune.
  - Chapter 2: **B.Tech in Electronics and Communication** at MIT Manipal (no heavy jargon about DSP).
  - Chapter 3: **Networth Corp** described accurately as an **analytics services company** in Bengaluru where Akshat worked as a Data Scientist.
- **R2 (Animated Spotify Doodle Console)**:
  - Rotating hand-drawn vinyl record SVG with tonearm that spins continuously when playing (or on hover).
  - Floating animated musical notes (`♪`, `♫`, `♩`) drifting upwards using `@keyframes doodleFloatUp`.
  - Wavy chalk frequency squiggles `〰〰〰` that dance across the card.
  - Sketched rock guitar doodle with acoustic vibration lines when "Heavy Rock" is active, and wobbly bass speaker doodle when "Midtempo" is active.
- **R3 (Animated Strava & Active Life Doodles)**:
  - Hand-drawn runner with sketched motion wind lines (`💨`).
  - Hand-drawn bicycle with gently spinning spoke wheels.
  - Hand-drawn badminton racket and shuttlecock with a curved flight streak arc and impact spark (`✦`).
  - Animated hand-drawn GPS route path that draws itself with `stroke-dashoffset` (`animate-oval-draw`).
  - Sketched pulsing heart-rate scribble (`ﮩـﮩـ/ \_ﮩـﮩـ`).
- **R4 (Playful Polaroid Scrapbook with Hover Spring Doodles)**:
  - Custom hand-drawn chalk margin doodles on each photo:
    - Photo 1 (Cycling): Sketched smiling sun (`☀️`) with radiant rays in the corner.
    - Photo 2 (Badminton): Sketched shuttlecock with speed trail.
    - Photo 3 (Rock Music): Rock hand horn (`🤘`) & lightning spark (`⚡`).
    - Photo 4 (Masters' Union): Steaming coffee cup (`☕~`) & graduate cap.
  - On hover: Washi tape wiggles, photo straightens, and a playful hand-drawn reaction badge pops up with bouncy spring physics (`animate-doodle-bounce`).
- **R5 (Accessibility & Reduced Motion)**:
  - All rotating and floating doodle animations respect `prefers-reduced-motion: reduce`.
  - Zero new dependencies added.

---

## High-Level Technical Design

```mermaid
flowchart TD
    subgraph Doodles ["Hand-Drawn Animated SVG Doodles"]
        D1["Vinyl Turntable: Continuous CSS Spin + Floating Notes"]
        D2["Active Sports: Runner speed lines, rotating bike wheels, shuttlecock smash arc"]
        D3["GPS Route: SVG stroke-dashoffset draw-in"]
        D4["Polaroids: Corner chalk doodles + hover spring reactions"]
    end

    subgraph Copy ["Corrected Personal Narrative"]
        C1["Nomad Roots: Haryana, West Bengal, Maharashtra, Delhi (APS Shankar Vihar)"]
        C2["MIT Manipal: B.Tech in Electronics and Communication"]
        C3["Networth Corp: Analytics Services Company in Bengaluru"]
    end

    D1 --> MusicConsole
    D2 --> PinnedStravaCard
    D3 --> PinnedStravaCard
    D4 --> PolaroidRoll
    C1 --> Hero & Trajectory
    C2 --> Trajectory
    C3 --> Trajectory
```

---

## Atomic Implementation Units

### U1: Correct Biography & Narrative Copy
- Update `app/about/page.tsx` and `components/about/PersonalTrajectory.tsx`:
  - Replace locations with: Haryana, West Bengal, Maharashtra, Delhi (APS Shankar Vihar). Remove Ambala and Pune.
  - MIT Manipal: State "B.Tech in Electronics and Communication" without DSP emphasis.
  - Networth Corp: State "Analytics services company in Bengaluru".

### U2: Animated Doodle Music Console (`components/about/MusicConsole.tsx`)
- Embed hand-drawn animated vinyl turntable SVG that rotates smoothly.
- Add floating SVG musical notes (`♪`, `♫`) drifting upwards with `doodleFloatUp` animation.
- Add sketched guitar vibration doodle and bass speaker bounce.

### U3: Animated Doodle Sports & Movement Card (`components/about/PinnedStravaCard.tsx`)
- Embed sketched runner with speed lines.
- Embed rotating bicycle wheel spoke doodle and badminton smash arc.
- Embed animated chalk GPS running route path that draws itself on view/hover.
- Embed pulsing heartbeat doodle.

### U4: Interactive Doodle Polaroid Roll (`components/about/PolaroidRoll.tsx`)
- Add tactile corner doodles (Sun, Shuttlecock, Rock horns, Steaming coffee).
- Add hover micro-interaction: washi tape wiggles, photo straightens, and bouncy reaction doodle pops up (`animate-doodle-bounce`).

### U5: Page Assembly Verification
- Run `npx tsc --noEmit`, `npm run lint`, and verify all animations run smoothly at 60fps.

---

## Verification Contract
- `npx tsc --noEmit`
- `npm run lint`
- Verify animations pause when `prefers-reduced-motion` is active.
