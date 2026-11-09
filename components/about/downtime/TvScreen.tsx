"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import Doodle, { type DoodleName } from "@/components/about/Doodle";
import Poster from "@/components/about/downtime/posters";
import { SHOWS, accentOf, activeStatus, categoriesInUse, type Show, type StatusState } from "@/lib/data/interests";

const FOR_YOU = "For you";
const CHIP_ICONS: Record<string, DoodleName> = {
  [FOR_YOU]: "sparkle",
  "Medical Mystery": "pulse",
  Anime: "sword",
  Movies: "film",
  Games: "controller",
  YouTube: "play",
};
const STATUS_LABEL: Record<StatusState, string> = {
  watching: "watching now",
  rewatching: "rewatching",
  playing: "playing now",
  reading: "reading",
  queued: "up next",
};

const IDLE_MS = 5000; // the idle demo moves focus on this often
const PAUSE_AFTER_TOUCH_MS = 15000;

/**
 * The downtime TV: a streaming-box home screen. Category chips along the top, a hero banner for the focused
 * show, and a row of poster tiles that tilt and glow when focused. Left alone it demos itself, moving focus
 * along the row; clicking a chip or tile takes over. `onInteract` tells the room you used the TV.
 */
export default function TvScreen({ onInteract }: { onInteract?: () => void }) {
  const [tab, setTab] = useState(FOR_YOU);
  const [focus, setFocus] = useState(0);
  const lastTouch = useRef(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const onScreen = useInView(screenRef, { margin: "0px" });
  const reduceMotion = useReducedMotion();

  const categories = categoriesInUse();
  const list: Show[] = tab === FOR_YOU ? [...SHOWS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)) : SHOWS.filter((s) => s.category === tab);
  const current = list[Math.min(focus, list.length - 1)];
  const accent = accentOf(current);
  const status = activeStatus(current.status);

  // Idle demo: move focus along the row every few seconds while on screen and untouched
  useEffect(() => {
    if (!onScreen || reduceMotion) return;
    const timer = setInterval(() => {
      if (Date.now() - lastTouch.current > PAUSE_AFTER_TOUCH_MS) setFocus((f) => (f + 1) % list.length);
    }, IDLE_MS);
    return () => clearInterval(timer);
  }, [onScreen, reduceMotion, list.length]);

  const touch = () => {
    lastTouch.current = Date.now();
    onInteract?.();
  };

  // tvOS-style tilt: the tile leans towards the pointer
  const tilt = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    e.currentTarget.style.transform = `perspective(300px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.1)`;
  };

  return (
    <div ref={screenRef} className="space-y-3 overflow-hidden rounded-lg bg-[#0b0c12] p-3 text-white sm:p-4">
      {/* Category chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[FOR_YOU, ...categories.map((c) => c.name)].map((name) => {
          const on = tab === name;
          const chipAccent = categories.find((c) => c.name === name)?.accent ?? "#f4ede2";
          return (
            <button
              key={name}
              type="button"
              onClick={() => {
                touch();
                setTab(name);
                setFocus(0);
              }}
              aria-pressed={on}
              style={on ? { borderColor: chipAccent, color: chipAccent } : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3 py-1 font-chalk text-xs transition ${
                on ? "bg-white/10 font-bold" : "border-white/15 text-white/60 hover:text-white"
              }`}
            >
              <Doodle name={CHIP_ICONS[name] ?? "tv"} className="h-4 w-4" />
              {name}
            </button>
          );
        })}
      </div>

      {/* Hero banner: the focused show */}
      <div
        key={current.title}
        className="hero-rise grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl border border-white/10 p-3"
        style={{ background: `linear-gradient(110deg, ${accent}30, transparent 70%)` }}
      >
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-handwritten text-xs" style={{ color: accent }}>
            <span className="font-bold">{current.category}</span>
            {status && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-white/85">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: accent }} />
                {STATUS_LABEL[status.state]}
              </span>
            )}
            {current.platform === "steam" && <span className="rounded bg-white/10 px-1.5 py-0.5 font-chalk text-[10px] text-white/80">on Steam</span>}
          </div>
          <h4 className="font-chalk text-2xl font-bold leading-tight">{current.title}</h4>
          <p className="line-clamp-3 font-sans text-[11px] leading-snug text-white/70 sm:text-xs">{current.note}</p>
        </div>
        <Poster show={current} active className="w-20 sm:w-24" />
      </div>

      {/* Poster row */}
      <div>
        <span className="mb-1.5 block font-handwritten text-xs font-bold text-white/60">
          {tab === FOR_YOU ? "Picked for you" : `More ${tab}`}
        </span>
        <div className="flex gap-3 overflow-x-auto px-1 pb-2 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {list.map((show, i) => {
            const focused = i === Math.min(focus, list.length - 1);
            return (
              <button
                key={show.title}
                type="button"
                onClick={() => {
                  touch();
                  setFocus(i);
                }}
                onMouseMove={tilt}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "")}
                aria-label={show.title}
                aria-pressed={focused}
                style={focused ? { boxShadow: `0 0 0 2px #f4ede2, 0 0 18px ${accentOf(show)}99` } : undefined}
                className={`relative w-[68px] shrink-0 rounded-lg text-left transition-transform duration-200 sm:w-[76px] ${focused ? "scale-110" : "opacity-80 hover:opacity-100"}`}
              >
                <Poster show={show} active={focused} className="w-full" />
                <span className="mt-1 block truncate font-chalk text-[10px] text-white/80">{show.title}</span>
                {show.platform === "steam" && <span className="absolute left-1 top-1 rounded bg-black/60 px-1 font-chalk text-[8px] text-white/80">STEAM</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Idle-demo timer: restarts every time focus moves */}
      <div className="h-0.5 overflow-hidden rounded bg-white/10" aria-hidden="true">
        <div key={`${tab}-${focus}`} className="tv-progress h-full" style={{ background: accent }} />
      </div>
    </div>
  );
}
