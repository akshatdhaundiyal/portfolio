"use client";

import React, { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import NowCard, { nowButton, useTick } from "./NowCard";

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: string[];
}
interface World {
  suns: Body[];
  planet: Body;
  seconds: number;
  end?: "swallowed" | "flung";
}

const SUN_COLORS = ["#f59e0b", "#ffd166", "#ff8a70"];
const PULL = 9; // how strongly a sun pulls
const TRAIL = 70;
const CENTRE = { x: 100, y: 70 };
const PAGE = { left: 14, right: 186, top: 14, bottom: 126 }; // leave the book and the planet is lost
const TOO_CLOSE = 4.2;

const point = (b: { x: number; y: number }) => `${b.x.toFixed(1)} ${b.y.toFixed(1)}`;

/** Three suns circling the middle, with a planet in orbit around the first. */
function createWorld(): World {
  const turn = Math.random() * 2 * Math.PI;
  const suns = [0, 1, 2].map((i): Body => {
    const a = turn + (i * 2 * Math.PI) / 3;
    const r = 21 + Math.random() * 9;
    const speed = 0.52 + Math.random() * 0.2;
    return { x: CENTRE.x + Math.cos(a) * r, y: CENTRE.y + Math.sin(a) * r, vx: -Math.sin(a) * speed, vy: Math.cos(a) * speed, trail: [] };
  });
  const [home] = suns;
  const orbit = 9;
  const speed = Math.sqrt(PULL / orbit);
  const planet = { x: home.x + orbit * Math.cos(turn), y: home.y + orbit * Math.sin(turn), vx: home.vx - Math.sin(turn) * speed, vy: home.vy + Math.cos(turn) * speed, trail: [] };
  return { suns, planet, seconds: 0 };
}

/** Speeds a body up by the suns' gravity. `soft` stops near misses between suns from slinging them away. */
function attract(body: Body, suns: Body[], soft: number, dt: number) {
  for (const sun of suns) {
    if (sun === body) continue;
    const [dx, dy] = [sun.x - body.x, sun.y - body.y];
    const force = PULL / (Math.hypot(dx, dy) + soft) ** 3;
    body.vx += dx * force * dt;
    body.vy += dy * force * dt;
  }
}

/** Moves the world on by a 60th of a second, in four small steps so close passes stay accurate. */
function advance(world: World) {
  const { suns, planet } = world;
  const bodies = [...suns, planet];
  for (let i = 0; i < 4; i++) {
    const dt = 0.22;
    suns.forEach((sun) => attract(sun, suns, 3, dt));
    attract(planet, suns, 0.6, dt);
    for (const b of bodies) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    // The suns bounce softly off the page's edges
    for (const s of suns) {
      if (s.x < 24 || s.x > 176) [s.x, s.vx] = [Math.max(24, Math.min(176, s.x)), s.vx * -0.8];
      if (s.y < 26 || s.y > 112) [s.y, s.vy] = [Math.max(26, Math.min(112, s.y)), s.vy * -0.8];
    }
    if (world.seconds < 0.6) continue; // everyone gets a moment to look first
    if (suns.some((s) => Math.hypot(s.x - planet.x, s.y - planet.y) < TOO_CLOSE)) world.end = "swallowed";
    else if (planet.x < PAGE.left || planet.x > PAGE.right || planet.y < PAGE.top || planet.y > PAGE.bottom) world.end = "flung";
    if (world.end) break;
  }
  world.seconds += 1 / 60;
  for (const b of bodies) b.trail = [...b.trail, point(b)].slice(-TRAIL);
}

/** For The Three-Body Problem: the problem itself. Every world is different, and none of them lasts. */
export default function ThreeBodies({ title }: { title: string }) {
  const reduceMotion = useReducedMotion();
  const page = useRef<SVGSVGElement>(null);
  const world = useRef<World | null>(null);
  const best = useRef(0);
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState("How long can one last?");
  const [, redraw] = useState(0);

  const run = (steps: number) => {
    const w = world.current!;
    for (let i = 0; i < steps && !w.end; i++) advance(w);
    if (w.end) {
      best.current = Math.max(best.current, w.seconds);
      setNote(`${w.end === "flung" ? "Flung into space" : "Swallowed by a sun"} after ${w.seconds.toFixed(1)}s. Best: ${best.current.toFixed(1)}s.`);
      setRunning(false);
    }
    redraw((n) => n + 1);
  };
  useTick(page, running, run);

  const begin = () => {
    world.current = createWorld();
    if (reduceMotion) return run(60 * 60); // straight to how it ends
    setNote("Three suns. One nervous planet.");
    setRunning(true);
  };

  const w = world.current;
  return (
    <NowCard
      verb="reading"
      title={title}
      note={note}
      drawing={
        <svg ref={page} viewBox="0 0 200 140" aria-hidden="true" className="mx-auto w-full max-w-60" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M100 24 Q60 8 14 18 V124 Q60 114 100 130 Q140 114 186 124 V18 Q140 8 100 24 V130" stroke="#8c9691" strokeWidth="2.5" />
          {w ? (
            <>
              {[...w.suns, w.planet].map((b, i) => <path key={i} d={`M${b.trail.join(" L")}`} stroke={SUN_COLORS[i] ?? "#7fd4ff"} />)}
              {w.suns.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r="6" fill={SUN_COLORS[i]} />)}
              {!w.end && <circle cx={w.planet.x} cy={w.planet.y} r="3" fill="#7fd4ff" />}
              {w.end === "swallowed" && <path d={`M${point(w.planet)} m-6 -6 l12 12 m0 -12 l-12 12`} stroke="#7fd4ff" strokeWidth="2.4" />}
            </>
          ) : (
            <>
              {[[70, 66], [126, 56], [116, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={SUN_COLORS[i]} />)}
              <circle cx="90" cy="84" r="3" fill="#7fd4ff" />
            </>
          )}
        </svg>
      }
    >
      <button type="button" onClick={begin} className={nowButton}>{w ? "Another world" : "Make a world"}</button>
    </NowCard>
  );
}
