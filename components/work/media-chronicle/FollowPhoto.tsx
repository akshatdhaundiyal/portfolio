"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { WalkerMascot } from "@/components/about/Mascot";

const STOPS = [
  { name: "Your drive", line: "The photo stays where it is. Nothing is copied." },
  { name: "Faces", line: "Faces are spotted, and the same person is grouped." },
  { name: "Meaning", line: "The picture is read, so “beach” can find it." },
  { name: "Library", line: "It's filed on your PC, ready to search." },
];

/** The mascot walks one photo through its four stops; tap a stop to jump there. */
export default function FollowPhoto() {
  const [stop, setStop] = useState(0);
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const still = useReducedMotion();
  const walking = inView && !touched && !still && stop < STOPS.length - 1;

  useEffect(() => {
    if (!walking) return;
    const timer = setTimeout(() => setStop((s) => s + 1), 2000);
    return () => clearTimeout(timer);
  }, [walking, stop]);

  return (
    <div ref={ref}>
      {/* A full-width layer, so 25% of x is exactly one stop */}
      <motion.div aria-hidden="true" initial={false} animate={{ x: `${stop * 25}%` }} transition={{ duration: still ? 0 : 1, ease: "easeInOut" }}>
        <div className="flex w-1/4 justify-center">
          <WalkerMascot className={`h-16 w-10 ${walking ? "walker walking" : ""}`} />
        </div>
      </motion.div>
      <div className="grid grid-cols-4 border-t-2 border-dashed border-current/30 pt-2">
        {STOPS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={i === stop}
            onClick={() => {
              setTouched(true);
              setStop(i);
            }}
            className={`cursor-pointer px-1 font-chalk text-base sm:text-xl ${i <= stop ? "text-amber-700 dark:text-amber-200" : "text-neutral-500"}`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 min-h-[3.5rem] text-center font-handwritten text-xl">{STOPS[stop].line}</p>
    </div>
  );
}
