"use client";

import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";
import { along, arcAt, jumpArc, measureGeometry, type Geometry, type Point } from "./routes";
import { ISLAND, ISLANDS, stationsOf } from "./sceneConfig";
import { AT, getTarget, type Loc } from "./targets";
import { createTruck } from "./truck";

const WALK = 150; // px/s along a scene's ground route
const RUN = 450; // px/s along the trail, so he keeps up with the chalk tip
const DWELL_MS = 6000; // time at one station before he walks to the next
const HOP_MS = 320;

interface WalkerRefs {
  /** The page-level wrapper everything is measured against. */
  stage: RefObject<HTMLElement | null>;
  walker: RefObject<HTMLElement | null>;
}

const toward = (cur: number, goal: number, v: number) => (cur < goal ? Math.min(goal, cur + v) : Math.max(goal, cur - v));

/**
 * Drives the stick figure down the page as you scroll:
 *  - he starts perched on the hero's underline, and jumps into the truck once the journey appears;
 *  - the truck drives, stops, and he gets out and follows the chalk trail into each chapter scene;
 *  - after the last scene he jumps onto the next section's heading and perches there.
 * The page marks the pieces with data attributes: data-journey, data-trail, data-trail-path, data-stub,
 * data-scene (+ data-stand markers, see sceneConfig.ts) and data-anchor (perch-hero, perch-next).
 */
export function useWalker({ stage, walker }: WalkerRefs) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const stageEl = stage.current!;
    const walkerEl = walker.current!;
    const journeyEl = stageEl.querySelector<HTMLElement>("[data-journey]")!;
    const trailEl = stageEl.querySelector<HTMLElement>("[data-trail]")!;
    const pathEl = stageEl.querySelector<SVGPathElement>("[data-trail-path]")!;
    const stubEl = stageEl.querySelector<HTMLElement>("[data-stub]")!;
    const scenes = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-scene]"));
    const islandEls = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-island]"));
    const len = pathEl.getTotalLength();
    const measure = () => measureGeometry(stageEl, trailEl, pathEl, scenes, islandEls);

    // Some islands let the page choose his station (data-station), e.g. the downtime row follows its tab
    const forcedStation = (k: number) => (k >= ISLAND && ISLANDS[k - ISLAND]?.followTab ? Number(islandEls[k - ISLAND]?.dataset.station ?? 0) : null);

    let geo: Geometry = measure();
    let raf = 0;
    let lastT = 0;
    let loc: Loc = { k: AT.UNPLACED, d: 0, s: 0 };
    let prev: Point = { x: 0, y: 0 };
    let air: { from: Point; to: Point; t0: number; dur: number; peak: number; land: Loc } | null = null;
    let station = 0; // which of the current scene's stations he is at
    let stationTimer: ReturnType<typeof setTimeout> | undefined;
    const stationFor = (k: number) => forcedStation(k) ?? station;
    let hopTimer: ReturnType<typeof setTimeout>;
    let walkOffTimer: ReturnType<typeof setTimeout> | undefined;
    let faceAcc = 0; // sideways travel, clamped: he only turns after ~20px of real reverse movement
    let armed = false; // set by a real scroll, so merely loading the page never starts the truck

    const truck = createTruck(scenes[0], () => kick());

    // Progress is 0 when the journey's top reaches 60% of the viewport, 1 when its bottom does
    const progress = () => {
      const rect = journeyEl.getBoundingClientRect();
      if (!rect.height) return 0; // not laid out (hidden), nothing to measure
      return Math.min(1, Math.max(0, (innerHeight * 0.6 - rect.top) / rect.height));
    };

    const drawTrail = (p: number) => {
      const here = pathEl.getPointAtLength(len * p);
      pathEl.style.strokeDashoffset = String(1 - p);
      stubEl.style.left = `${here.x}%`;
      stubEl.style.top = `${here.y / 10}%`;
    };

    // Hop when stepping between a ground route and the trail
    const hop = () => {
      walkerEl.classList.remove("hopping");
      void walkerEl.offsetWidth; // restart the animation
      walkerEl.classList.add("hopping");
      clearTimeout(hopTimer);
      hopTimer = setTimeout(() => walkerEl.classList.remove("hopping"), HOP_MS);
    };

    // Jump along an arc, then continue from `land`
    const jump = (from: Point, to: Point, land: Loc) => {
      air = { from, to, t0: lastT, land, ...jumpArc(from, to) };
    };

    // Toggling the "walking" class restarts the limb swing, which twitches if it happens every frame (fast
    // scrolling makes him chase the chalk tip in short bursts). On the trail, switch it off 200ms late.
    const setWalking = (on: boolean, withGrace: boolean) => {
      if (on || !withGrace) {
        clearTimeout(walkOffTimer);
        walkOffTimer = undefined;
        walkerEl.classList.toggle("walking", on);
      } else {
        walkOffTimer ??= setTimeout(() => {
          walkerEl.classList.remove("walking");
          walkOffTimer = undefined;
        }, 200);
      }
    };

    // Put him at pos, facing the way he moved; returns how far that was. On the trail he faces by vertical
    // direction (right going down, left going up): the trail winds sideways, and facing the sideways
    // direction would flip him every few hundred pixels. Elsewhere (a winding route, a jump) facing follows
    // sideways travel with a little hysteresis, so each bend does not turn him round.
    const render = (pos: Point, onTrail = false) => {
      const dx = pos.x - prev.x;
      const dy = pos.y - prev.y;
      const moved = Math.hypot(dx, dy);
      if (onTrail) {
        if (Math.abs(dy) > 0.15) walkerEl.dataset.facing = dy > 0 ? "right" : "left";
      } else {
        faceAcc = Math.max(-10, Math.min(10, faceAcc + dx));
        if (faceAcc === 10) walkerEl.dataset.facing = "right";
        else if (faceAcc === -10) walkerEl.dataset.facing = "left";
      }
      walkerEl.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
      prev = pos;
      return moved;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      raf = 0;

      // Mid-jump: follow the arc, then land
      if (air) {
        const x = Math.min(1, (now - air.t0) / air.dur);
        render(arcAt(air.from, air.to, air.peak, x));
        walkerEl.classList.remove("walking");
        walkerEl.dataset.pose = "jump";
        if (x === 1) {
          loc = air.land;
          air = null;
        }
        raf = requestAnimationFrame(frame);
        return;
      }

      const rs = geo.routes;
      const isIsland = (k: number) => k >= ISLAND;
      const routeOf = (k: number) => (isIsland(k) ? geo.islands[k - ISLAND] : geo.routes[k]);

      // The scene he was in can disappear (window resized below the desktop layout): back to the trail
      if (loc.k >= 0 && !routeOf(loc.k)) loc = { k: AT.TRAIL, d: 0, s: len * progress() };

      let T = getTarget(geo, progress(), len, stationFor);
      const cab = rs[0] ? { k: 0, d: rs[0].total, s: 0 } : null;
      const inCab = !!cab && loc.k === 0 && loc.d === cab.d;
      const atPerch = (k: number) => k === AT.HERO || k === AT.NEXT;

      // The truck pulls away once he is in it and its scene is on screen, and must finish pulling in before he gets out
      if (cab && inCab && armed && truck.state === "idle" && truck.inView()) truck.startDriving();
      if (cab && inCab && truck.state !== "parked") {
        const wantsAway = T.k === AT.TRAIL || T.k === AT.NEXT || (T.k >= 0 && !(T.k === 0 && T.d === cab.d));
        if (truck.state === "driving" && (wantsAway || T.k === AT.HERO)) {
          truck.startStop();
          T = cab;
        } else if (truck.state === "stopping") {
          T = cab;
        } else if (truck.state === "idle" && wantsAway) {
          truck.startDriving();
          T = cab;
        }
      }

      // Where to walk to: the perches are reached by jumping from the cab or the trail's end, and the island
      // scenes by jumping from the next-section perch (or from another island)
      const trailEnd: Loc = { k: AT.TRAIL, d: 0, s: len };
      const viaTrailEnd = T.k === AT.NEXT || (isIsland(T.k) && !isIsland(loc.k) && loc.k !== AT.NEXT);
      const M: Loc = T.k === AT.HERO && cab ? cab : viaTrailEnd ? trailEnd : T;

      // Move one step
      if (loc.k === AT.UNPLACED) {
        loc = { ...T };
        if (cab) truck.set(loc.k === 0 && loc.d === cab.d ? "idle" : loc.k === AT.HERO ? "idle" : "parked");
      } else if (loc.k === AT.HERO && T.k !== AT.HERO && cab) {
        jump(geo.perches[0]!, along(rs[0]!, cab.d), { k: 0, d: cab.d, s: 0 });
      } else if (loc.k === AT.NEXT && isIsland(T.k)) {
        jump(geo.perches[1]!, along(routeOf(T.k)!, 0), { k: T.k, d: 0, s: 0 });
      } else if (loc.k === AT.NEXT && T.k !== AT.NEXT) {
        jump(geo.perches[1]!, geo.spine(len), { k: AT.TRAIL, d: 0, s: len });
      } else if (isIsland(loc.k) && T.k !== loc.k) {
        // leave an island by jumping to another island, or back up to the next-section perch
        const from = along(routeOf(loc.k)!, loc.d);
        if (isIsland(T.k)) jump(from, along(routeOf(T.k)!, 0), { k: T.k, d: 0, s: 0 });
        else jump(from, geo.perches[1]!, { k: AT.NEXT, d: 0, s: 0 });
      } else if (inCab && T.k === AT.HERO) {
        jump(along(rs[0]!, cab!.d), geo.perches[0]!, { k: AT.HERO, d: 0, s: 0 });
      } else if (loc.k === AT.TRAIL && loc.s === len && (T.k === AT.NEXT || isIsland(T.k))) {
        jump(geo.spine(len), geo.perches[1]!, { k: AT.NEXT, d: 0, s: 0 });
      } else if (cab && inCab && !(M.k === 0 && M.d === cab.d)) {
        // climb out of the cab window onto the road, rather than walking through the truck
        const road = rs[0]!.stops[0];
        jump(along(rs[0]!, cab.d), along(rs[0]!, road), { k: 0, d: road, s: 0 });
      } else if (cab && loc.k === 0 && loc.d === rs[0]!.stops[0] && M.k === 0 && M.d === cab.d) {
        // and back in through it
        jump(along(rs[0]!, rs[0]!.stops[0]), along(rs[0]!, cab.d), { k: 0, d: cab.d, s: 0 });
      } else if (loc.k >= 0 && loc.k !== M.k) {
        // walk back along the ground route to the trail
        loc.d = toward(loc.d, 0, WALK * dt);
        if (loc.d === 0) {
          loc = { k: AT.TRAIL, d: 0, s: rs[loc.k]!.js };
          hop();
        }
      } else if (loc.k === AT.TRAIL && M.k >= 0) {
        // run along the trail to the junction, then step onto the ground route
        const js = rs[M.k]!.js;
        loc.s = toward(loc.s, js, (RUN * dt) / geo.px);
        if (loc.s === js) {
          loc = { k: M.k, d: 0, s: 0 };
          hop();
        }
      } else if (loc.k === AT.TRAIL) {
        loc.s = toward(loc.s, M.s, (RUN * dt) / geo.px);
      } else if (loc.k >= 0) {
        // the cab is entered through its window from the road spot, never by walking through the truck
        const intoCab = !!cab && loc.k === 0 && M.d === cab.d && loc.d < rs[0]!.stops[0];
        const speed = isIsland(loc.k) ? (ISLANDS[loc.k - ISLAND].speed ?? WALK) : WALK;
        loc.d = toward(loc.d, intoCab ? rs[0]!.stops[0] : M.d, speed * dt);
      }

      if (cab && loc.k === 0 && loc.d === cab.d && truck.state === "parked" && T.k === 0 && T.d === cab.d) truck.startDriving();

      // Arrived? (perches are reached by jumping, so being at a perch is arriving)
      const done = atPerch(T.k)
        ? loc.k === T.k
        : isIsland(T.k)
          ? loc.k === T.k && loc.d === T.d
          : loc.k === M.k && (loc.k === AT.TRAIL ? loc.s === M.s : loc.d === M.d);

      // Position, facing and walking
      const pos = atPerch(loc.k)
        ? geo.perches[loc.k === AT.HERO ? 0 : 1]!
        : loc.k === AT.TRAIL
          ? geo.spine(loc.s)
          : along(routeOf(loc.k)!, loc.d);
      const moved = render(pos, loc.k === AT.TRAIL);
      const moving = !done && moved > 0.15;
      setWalking(moving, loc.k === AT.TRAIL);
      if (atPerch(loc.k)) walkerEl.dataset.facing = "right";

      // After a while at one station he walks to the next (and round again) while he stays in the scene
      const stationCount = loc.k >= 0 ? (routeOf(loc.k)?.stops.length ?? 0) : 0;
      if (done && stationCount > 1 && forcedStation(loc.k) === null) {
        stationTimer ??= setTimeout(() => {
          station = (station + 1) % stationCount;
          stationTimer = undefined;
          kick();
        }, DWELL_MS);
      } else if (!(T.k >= 0 && (routeOf(T.k)?.stops.length ?? 0) > 1)) {
        clearTimeout(stationTimer);
        stationTimer = undefined;
        station = 0;
      }

      // Pose
      const riding = loc.k === 0 && !!cab && loc.d === cab.d && truck.state !== "parked";
      const stationPose = stationsOf(loc.k)?.[stationFor(loc.k)]?.pose ?? "stand";
      const movePose = (isIsland(loc.k) && ISLANDS[loc.k - ISLAND].movePose) || "walk";
      walkerEl.dataset.pose = moving
        ? movePose
        : atPerch(loc.k)
          ? "sit"
          : riding
            ? "drive"
            : done && loc.k >= 1
              ? stationPose
              : "stand";
      // At a station he faces what he is working on, whichever way he walked in; in the cab he faces left
      if (riding) walkerEl.dataset.facing = "left";
      else if (done && loc.k >= 0) walkerEl.dataset.facing = stationsOf(loc.k)?.[stationFor(loc.k)]?.facing ?? "right";

      stubEl.style.opacity = loc.k === AT.TRAIL ? "0" : "1";
      raf = done ? 0 : requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) {
        lastT = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    // Reduced motion: no walking, just the finished trail and him perched in the hero
    if (reduceMotion) {
      truck.set("parked");
      drawTrail(1);
      const rest = geo.perches[0] ?? geo.spine(len);
      walkerEl.dataset.pose = geo.perches[0] ? "sit" : "stand";
      walkerEl.style.transform = `translate3d(${rest.x}px,${rest.y}px,0)`;
      return;
    }

    const update = () => {
      drawTrail(progress());
      kick();
    };
    const onScroll = () => {
      armed = true;
      update();
    };
    const ro = new ResizeObserver(() => {
      geo = measure();
      update();
    });
    ro.observe(stageEl);

    // A route scene's path can change after load (the activity data arrives): re-measure so he follows the new shape
    const mo = new MutationObserver(() => {
      geo = measure();
      update();
    });
    stageEl.querySelectorAll("[data-route]").forEach((p) => mo.observe(p, { attributes: true, attributeFilter: ["d"] }));
    islandEls.forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ["data-station"] })); // a tab changed

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(hopTimer);
      clearTimeout(walkOffTimer);
      clearTimeout(stationTimer);
      truck.destroy();
    };
  }, [reduceMotion, stage, walker]);
}
