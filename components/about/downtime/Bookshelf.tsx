"use client";

import React, { useEffect, useRef, useState } from "react";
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

// Doodles for the title page: a planet, a lightbulb and a magnifier. The title picks one.
const DOODLES: Shape[][] = [
  [{ path: "M 40,20 C 52,20 60,28 60,40 C 60,52 52,60 40,60 C 28,60 20,52 20,40 C 20,28 28,20 40,20 Z" }, { path: "M 6,52 C 30,34 60,30 76,26" }, { path: "M 12,14 L 14,18 M 68,62 L 70,66" }],
  [{ path: "M 40,14 C 56,14 62,34 50,46 L 50,54 H 30 L 30,46 C 18,34 24,14 40,14 Z" }, { path: "M 32,60 H 48 M 34,66 H 46" }, { path: "M 40,4 V 8 M 14,20 L 18,23 M 66,20 L 62,23" }],
  [{ path: "M 34,14 C 48,14 56,24 56,36 C 56,48 46,58 34,58 C 22,58 12,48 12,36 C 12,24 22,14 34,14 Z" }, { path: "M 50,52 L 70,72" }, { path: "M 26,30 C 30,24 38,24 42,28" }],
];

const PAGE ="border-2 border-neutral-700/60 bg-[#fcfbf9] text-neutral-800 dark:border-[#ece5d8]/60 dark:bg-[#1a1d28] dark:text-[#ece5d8]";
const FACE = `absolute inset-0 flex flex-col gap-2 overflow-hidden p-3 [backface-visibility:hidden] sm:p-4 ${PAGE}`;
const LEAF = "absolute right-0 top-0 h-full w-1/2 origin-left transition-transform duration-[900ms] ease-in-out [transform-style:preserve-3d] motion-reduce:transition-none";

/** Writes a text in sentence by sentence */
const WriteIn = ({ text, delay }: { text: string; delay: number }) => (
  <p className="font-sans text-[11px] leading-relaxed sm:text-sm">
    {(text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]).map((sentence, i) => (
      <span key={i} className="write-in" style={{ animationDelay: `${delay + i * 0.45}s` }}>
        {sentence}
      </span>
    ))}
  </p>
);

/**
 * A book pulled off the shelf: it flies to the middle, its cover swings open onto a title page and the blurb, and
 * turning the page shows your own note (if the book has one).
 */
function OpenBook({ book, origin, onClose }: { book: Book; origin: { dx: number; dy: number }; onClose: () => void }) {
  const [opened, setOpened] = useState(false);
  const [turned, setTurned] = useState(false);
  const [closing, setClosing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const status = activeStatus(book.status);
  const s = spine(book);

  useEffect(() => {
    ref.current?.focus();
    const t = setTimeout(() => setOpened(true), 650);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setClosing(true);
    setTimeout(onClose, 300);
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
      tabIndex={-1}
      onKeyDown={(e) => e.key === "Escape" && close()}
      onClick={close}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 outline-none"
    >
      <div onClick={(e) => e.stopPropagation()} style={{ "--dx": `${origin.dx}px`, "--dy": `${origin.dy}px` } as React.CSSProperties} className={`relative ${closing ? "book-out" : "book-pull"}`}>
        <button type="button" onClick={close} aria-label="Close" className="absolute -top-9 right-0 font-chalk text-3xl text-white/80 hover:text-[#ff7860]">
          ×
        </button>
        <div style={{ perspective: 1600 }}>
          <div
            style={{ transform: opened ? "none" : "translateX(-25%)" }}
            className="relative h-[min(60vh,360px)] w-[min(88vw,540px)] transition-transform duration-700 ease-out [transform-style:preserve-3d] motion-reduce:transition-none"
          >
            {/* Right-hand page underneath: your note */}
            <div className={`absolute right-0 top-0 h-full w-1/2 rounded-r-md p-3 sm:p-4 ${PAGE}`}>
              {turned && book.note && <WriteIn text={book.note} delay={0.5} />}
            </div>

            {/* Leaf 1: the cover (front) and the title page (back) */}
            <div className={`${LEAF} rounded-r-md`} style={{ transform: `translateZ(${opened ? 1 : 3}px) rotateY(${opened ? -180 : 0}deg)` }}>
              <div className={`${FACE} items-center justify-center rounded-r-md text-center`} style={{ background: `${s.color}22`, borderColor: s.color }}>
                <Sketch vw={100} vh={140} shapes={[{ rect: [8, 8, 84, 124] }, { path: "M 50,40 L 70,62 L 50,84 L 30,62 Z" }]} stroke={s.color} fill={`${s.color}66`} seed={s.seed} stretch className="pointer-events-none absolute inset-0 h-full w-full" />
                <h4 className="relative mt-24 font-chalk text-lg font-bold leading-tight text-neutral-900 dark:text-white sm:text-2xl">{book.title}</h4>
                <span className="relative font-handwritten text-xs sm:text-sm">{book.author}</span>
              </div>
              <div className={`${FACE} rounded-l-md [transform:rotateY(180deg)]`}>
                <div className="flex flex-wrap items-center gap-2 font-handwritten text-xs font-bold text-[#d94e34] dark:text-[#ff7860]">
                  <span>{book.shelf}</span>
                  {status && <span className="rounded-full bg-[#d94e34]/15 px-2 py-0.5">{status.state === "reading" ? "reading now" : status.state}</span>}
                </div>
                <h4 className="font-chalk text-lg font-bold leading-tight text-neutral-900 dark:text-white sm:text-2xl">{book.title}</h4>
                <span className="font-handwritten text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">by {book.author}</span>
                {book.rating && <span className="font-chalk text-lg text-amber-500">{"★".repeat(book.rating)}</span>}
                <Sketch vw={80} vh={80} shapes={DOODLES[s.seed % DOODLES.length]} stroke={s.color} seed={s.seed} className="sway pointer-events-none mt-auto h-20 w-20 self-center sm:h-24 sm:w-24" />
              </div>
            </div>

            {/* Leaf 2: the blurb (front) and a "my take" heading (back), turned by the button */}
            <div className={`${LEAF} rounded-r-md`} style={{ transform: `translateZ(${turned ? 3 : 2}px) rotateY(${turned ? -180 : 0}deg)` }}>
              <div className={`${FACE} rounded-r-md`}>
                <span className="font-handwritten text-xs font-bold text-neutral-500 dark:text-neutral-400">The story</span>
                {opened && <WriteIn text={book.blurb} delay={0.3} />}
                {book.note && (
                  <button type="button" onClick={() => setTurned(true)} className="mt-auto self-end font-handwritten text-sm font-bold text-[#d94e34] hover:underline dark:text-[#ff7860]">
                    my take →
                  </button>
                )}
              </div>
              <div className={`${FACE} rounded-l-md [transform:rotateY(180deg)]`}>
                <h4 className="font-chalk text-lg font-bold text-neutral-900 dark:text-white sm:text-2xl">My take</h4>
                <Sketch vw={60} vh={20} shapes={[{ line: [2, 10, 58, 10] }]} stroke="#d94e34" seed={s.seed} className="h-4 w-24" />
                <Sketch vw={80} vh={80} shapes={[{ path: "M 14,66 L 20,48 L 58,10 L 70,22 L 32,60 Z M 20,48 L 32,60 M 14,66 L 22,64" }, { path: "M 44,72 C 52,66 58,76 66,70 C 70,67 72,70 74,72" }]} stroke="#d94e34" seed={s.seed} className="sway pointer-events-none my-auto h-20 w-20 self-center sm:h-24 sm:w-24" />
                <button type="button" onClick={() => setTurned(false)} className="self-start font-handwritten text-sm font-bold text-[#d94e34] hover:underline dark:text-[#ff7860]">
                  ← back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The downtime bookshelf: one shelf per `shelf` name in the data, drawn in chalk. Hover wiggles a book, a bookmark
 * marks the one you are reading, and clicking pulls it off the shelf and opens it. `onInteract` tells the room you
 * went to the shelf.
 */
export default function Bookshelf({ onInteract }: { onInteract?: () => void }) {
  const [open, setOpen] = useState<{ book: Book; dx: number; dy: number } | null>(null);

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
              // The slot of the book that is out stays as a dashed outline
              if (open?.book.title === book.title) {
                return <span key={book.title} aria-hidden="true" style={{ width: s.width, height: s.height }} className="shrink-0 rounded-t-sm border-2 border-dashed border-current opacity-30" />;
              }
              return (
                <button
                  key={book.title}
                  type="button"
                  aria-label={`${book.title} by ${book.author}`}
                  onClick={(e) => {
                    onInteract?.();
                    const r = e.currentTarget.getBoundingClientRect();
                    setOpen({ book, dx: r.left + r.width / 2 - innerWidth / 2, dy: r.top + r.height / 2 - innerHeight / 2 });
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

      {open && <OpenBook book={open.book} origin={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
