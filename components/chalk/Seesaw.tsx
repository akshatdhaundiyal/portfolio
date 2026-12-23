"use client";

import React, { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

export interface SeesawItem {
  decision: string;
  gain: string;
  cost: string;
}

const TILT_DEG = 7;
const DROP_PX = 18; // plank height under each box at max width

/** A chalk seesaw: pick a decision, watch it tip towards the gain. Tap an end to lean the other way. */
export default function Seesaw({ items }: { items: SeesawItem[] }) {
  const [index, setIndex] = useState(0);
  const [heavy, setHeavy] = useState<"gain" | "cost">("gain");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const still = useReducedMotion();

  const item = items[index];
  // -1 = left (gain) end is down, 1 = right (cost) end is down, 0 = level before it scrolls into view
  const lean = !inView ? 0 : heavy === "gain" ? -1 : 1;
  const spring = still ? { duration: 0 } : ({ type: "spring", stiffness: 120, damping: 7 } as const);

  const ends = [
    { side: "gain", title: "You gain", text: item.gain, direction: -1, color: "text-emerald-700 dark:text-emerald-300 border-emerald-600/60 dark:border-emerald-300/60" },
    { side: "cost", title: "The catch", text: item.cost, direction: 1, color: "text-rose-700 dark:text-rose-300 border-rose-600/60 dark:border-rose-300/60" },
  ] as const;

  return (
    <div ref={ref} className="whitespace-normal font-sans">
      <div className="flex flex-wrap gap-2">
        {items.map((entry, i) => (
          <button
            key={entry.decision}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setHeavy("gain");
            }}
            className={`font-chalk text-base px-3 py-1 rounded-full border-2 border-dashed transition-colors cursor-pointer ${
              i === index
                ? "border-amber-500 text-neutral-900 dark:text-amber-200 bg-amber-500/15"
                : "border-black/20 dark:border-white/20 text-neutral-600 dark:text-neutral-400 hover:border-amber-500/70"
            }`}
          >
            {entry.decision}
          </button>
        ))}
      </div>

      {/* Keyed by decision so each pick starts level and swings again */}
      <div key={index} className="mx-auto mt-8 max-w-xl" aria-live="polite">
        <div className="grid grid-cols-2 gap-6 sm:gap-12 items-end pb-7">
          {ends.map((end) => (
            <motion.button
              key={end.side}
              type="button"
              aria-pressed={heavy === end.side}
              onClick={() => setHeavy(end.side)}
              initial={{ y: 0 }}
              animate={{ y: lean * end.direction * DROP_PX }}
              transition={spring}
              className={`min-w-0 min-h-[7rem] rounded-2xl border-2 p-3 text-center cursor-pointer bg-black/[0.02] dark:bg-white/[0.03] ${end.color}`}
            >
              <span className="block font-chalk text-xl font-bold">{end.title}</span>
              <span className="mt-1 block font-handwritten text-xl leading-snug text-neutral-800 dark:text-neutral-200">{end.text}</span>
            </motion.button>
          ))}
        </div>

        <div className="text-neutral-700 dark:text-[#f4ede2]" aria-hidden="true">
          <motion.svg initial={{ rotate: 0 }} animate={{ rotate: lean * TILT_DEG }} transition={spring} viewBox="0 0 400 12" preserveAspectRatio="none" className="block w-full h-3">
            <path d="M3 7 C 80 4, 150 9, 210 6 S 340 4, 397 7" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          </motion.svg>
          <svg viewBox="0 0 60 40" className="mx-auto -mt-1 w-14 h-10">
            <path d="M30 3 L 56 37 Q 30 34 4 37 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
