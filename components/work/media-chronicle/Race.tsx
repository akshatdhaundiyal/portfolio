"use client";

import React, { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

// Measured seconds to index one photo (RTX 2060 against a 6-core CPU)
const GPU_SECONDS = 0.56;
const CPU_SECONDS = 12.7;
const GPU_PHOTOS = Math.floor(CPU_SECONDS / GPU_SECONDS);

/** Runs in real time: the graphics card ticks off photos while the processor finishes one. */
export default function Race() {
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const still = useReducedMotion();

  return (
    <div ref={ref}>
      {/* Keyed so "Race again" starts both from zero */}
      <div key={run} className="space-y-5">
        <div>
          <p className="font-chalk text-xl">Graphics card: {GPU_SECONDS} s a photo</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.from({ length: GPU_PHOTOS }, (_, i) => (
              <motion.span
                key={i}
                className="h-5 w-6 rounded-sm border-2 border-emerald-600 dark:border-emerald-300"
                initial={{ opacity: 0.15 }}
                animate={{ opacity: inView ? 1 : 0.15 }}
                transition={{ delay: still ? 0 : (i + 1) * GPU_SECONDS, duration: 0.1 }}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="font-chalk text-xl">Processor: {CPU_SECONDS} s a photo</p>
          <div className="mt-2 h-5 overflow-hidden rounded-sm border-2 border-rose-600 dark:border-rose-300">
            <motion.div
              className="h-full origin-left bg-rose-500/40"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: inView ? 1 : 0 }}
              transition={{ duration: still ? 0 : CPU_SECONDS, ease: "linear" }}
            />
          </div>
        </div>
      </div>
      <button type="button" onClick={() => setRun((n) => n + 1)} className="mt-3 cursor-pointer font-chalk text-lg underline">
        Race again
      </button>
    </div>
  );
}
