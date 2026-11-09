"use client";

import React, { useState } from "react";
import rough from "roughjs";
import { BOOKS, activeStatus, shelvesInUse, type Book } from "@/lib/data/interests";

const PALETTE = ["#a855f7", "#f97316", "#06b6d4", "#10b981", "#ef4444", "#eab308", "#6366f1"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// A spine's look comes from its title, so a new book needs no artwork
const spine = (b: Book) => {
  const h = hash(b.title);
  return { color: PALETTE[h % PALETTE.length], width: 32 + (h % 10), height: 98 + ((h >> 3) % 28), seed: (h % 9000) + 1 };
};

// ---- Hand-drawn shapes (shared with the room): Rough.js paths, seeded so they never jitter on re-render ----
export type Shape = { rect: [number, number, number, number] } | { line: [number, number, number, number] } | { path: string };
type Stroke = { d: string; stroke: string; strokeWidth: number; fill?: string };
const cache = new Map<string, Stroke[]>();

function sketch(shape: Shape, seed: number, stroke: string, fill?: string): Stroke[] {
  const key = JSON.stringify([shape, seed, stroke, fill]);
  let strokes = cache.get(key);
  if (!strokes) {
    const g = rough.generator();
    const o = { seed, roughness: 1.3, bowing: 1.2, stroke, strokeWidth: 2, ...(fill ? { fill, fillStyle: "hachure", hachureGap: 5, fillWeight: 1 } : {}) };
    const drawable = "rect" in shape ? g.rectangle(...shape.rect, o) : "line" in shape ? g.line(...shape.line, o) : g.path(shape.path, o);
    strokes = g.toPaths(drawable).map((p) => ({ d: p.d, stroke: p.stroke, strokeWidth: p.strokeWidth, fill: p.fill }));
    cache.set(key, strokes);
  }
  return strokes;
}

/** Sketchy SVG shapes on a vw x vh canvas. `boil` redraws them as two alternating variants for a hand-drawn shimmer. */
export function Sketch({ vw, vh, shapes, seed = 1, stroke = "currentColor", fill, boil, stretch, className = "" }: {
  vw: number;
  vh: number;
  shapes: Shape[];
  seed?: number;
  stroke?: string;
  fill?: string;
  boil?: boolean;
  stretch?: boolean;
  className?: string;
}) {
  const variants = boil ? [seed, seed + 7] : [seed];
  return (
    <svg
      viewBox={`0 0 ${vw} ${vh}`}
      preserveAspectRatio={stretch ? "none" : undefined}
      aria-hidden="true"
      className={`overflow-visible ${className}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {variants.map((s, i) => (
        <g key={s} className={boil ? (i ? "boil-b" : "boil-a") : undefined}>
          {shapes.map((shape, n) =>
            sketch(shape, s + n, stroke, fill).map((p, j) => (
              <path key={`${n}-${j}`} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill ?? "none"} vectorEffect={stretch ? "non-scaling-stroke" : undefined} />
            ))
          )}
        </g>
      ))}
    </svg>
  );
}

/**
 * The downtime bookshelf: one shelf per `shelf` name in the data, drawn in chalk. Hover wiggles a book, a bookmark
 * marks the one you are reading, and clicking opens it to show your blurb. `onInteract` tells the room you went
 * to the shelf.
 */
export default function Bookshelf({ onInteract }: { onInteract?: () => void }) {
  const [open, setOpen] = useState<Book | null>(null);
  const openStatus = open && activeStatus(open.status);

  return (
    <div className="relative px-3 pb-1 pt-3 text-neutral-700 dark:text-[#ece5d8]/80">
      <Sketch vw={100} vh={100} shapes={[{ rect: [1, 1, 98, 98] }]} seed={11} stretch boil className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* A plant and a stack of books on top */}
      <Sketch
        vw={44}
        vh={44}
        shapes={[{ path: "M 14,44 L 16,32 H 30 L 32,44 Z" }, { path: "M 22,32 C 20,20 12,16 8,6 M 22,32 C 22,18 26,10 30,2 M 22,32 C 26,22 34,20 40,12" }]}
        stroke="#10b981"
        seed={5}
        className="sway pointer-events-none absolute -top-10 right-4 h-11 w-11"
      />
      <Sketch vw={60} vh={22} shapes={[{ rect: [2, 12, 52, 8] }, { rect: [6, 3, 44, 8] }]} stroke="#f97316" seed={9} className="pointer-events-none absolute -top-5 left-4 h-5 w-14" />

      {shelvesInUse().map((shelf) => (
        <div key={shelf} className="mb-1">
          <span className="block pl-1 font-handwritten text-xs font-bold text-neutral-500 dark:text-neutral-400">{shelf}</span>
          <div className="relative flex min-h-[128px] items-end gap-1 px-1.5 pb-1.5">
            {BOOKS.filter((b) => b.shelf === shelf).map((book) => {
              const s = spine(book);
              const reading = !!activeStatus(book.status);
              return (
                <button
                  key={book.title}
                  type="button"
                  aria-label={`${book.title} by ${book.author}`}
                  onClick={() => {
                    onInteract?.();
                    setOpen(book);
                  }}
                  style={{ width: s.width, height: s.height }}
                  className="spine group relative shrink-0 origin-bottom focus-visible:-translate-y-2"
                >
                  <Sketch vw={s.width} vh={s.height} shapes={[{ rect: [2, 2, s.width - 4, s.height - 4] }]} stroke={s.color} fill={`${s.color}88`} seed={s.seed} className="pointer-events-none absolute inset-0 h-full w-full" />
                  <span className="relative block max-h-full overflow-hidden px-1 py-1.5 font-chalk text-xs leading-[1.15] text-neutral-900 [text-orientation:mixed] [writing-mode:vertical-rl] dark:text-[#f4ede2]">
                    {book.title}
                  </span>
                  {reading && (
                    <span aria-hidden="true" className="absolute -bottom-2 right-1.5 h-4 w-2 animate-pulse bg-[#d94e34]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 70%, 0 100%)" }} />
                  )}
                </button>
              );
            })}
            {/* The plank */}
            <Sketch vw={100} vh={6} shapes={[{ line: [0, 3, 100, 3] }]} seed={shelf.length + 3} stretch className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 w-full" />
          </div>
        </div>
      ))}

      {/* The opened book */}
      {open && (
        <div
          role="dialog"
          aria-label={open.title}
          className="book-open absolute inset-x-2 bottom-2 z-10 space-y-1.5 rounded-lg border-2 border-neutral-700/70 bg-[#fcfbf9] p-3 shadow-xl dark:border-[#ece5d8]/70 dark:bg-[#1a1d28]"
        >
          <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute right-2 top-1 font-chalk text-lg text-neutral-500 hover:text-[#d94e34]">
            ×
          </button>
          <div className="flex items-center gap-2 font-handwritten text-xs font-bold text-[#d94e34] dark:text-[#ff7860]">
            <span>{open.shelf}</span>
            {openStatus && <span className="rounded-full bg-[#d94e34]/15 px-2 py-0.5">{openStatus.state === "reading" ? "reading now" : openStatus.state}</span>}
          </div>
          <h4 className="pr-5 font-chalk text-xl font-bold leading-tight text-neutral-900 dark:text-white">{open.title}</h4>
          <div className="flex items-center justify-between font-handwritten text-sm text-neutral-500 dark:text-neutral-400">
            <span>by {open.author}</span>
            {open.rating && <span className="font-chalk text-amber-500">{"★".repeat(open.rating)}</span>}
          </div>
          <p className="font-sans text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">{open.blurb}</p>
        </div>
      )}
    </div>
  );
}
