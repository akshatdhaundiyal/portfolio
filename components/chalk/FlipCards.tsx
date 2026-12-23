"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** A question-and-answer table as cards: the first column on the front, the rest on the back. */
export default function FlipCards({ rows }: { rows: string[][] }) {
  const [flipped, setFlipped] = useState<number[]>([]);
  const [touched, setTouched] = useState(false); // nothing turns until the first tap
  const still = useReducedMotion();

  return (
    <div className="my-6 grid items-start gap-3 sm:grid-cols-2">
      {rows.map(([front, ...back], i) => {
        const turned = flipped.includes(i);
        return (
          <button
            key={front}
            type="button"
            aria-pressed={turned}
            onClick={() => {
              setTouched(true);
              setFlipped((f) => (turned ? f.filter((n) => n !== i) : [...f, i]));
            }}
            className="cursor-pointer text-left"
          >
            {/* A new key per side replays the turn; the button keeps keyboard focus */}
            <motion.span
              key={String(turned)}
              initial={still || !touched ? false : { rotateY: 90 }}
              animate={{ rotateY: 0 }}
              transition={{ duration: 0.3 }}
              className={`block min-h-[5rem] rounded-xl border-2 p-3 ${
                turned ? "border-emerald-600/70 bg-emerald-500/10 dark:border-emerald-300/60" : "border-dashed border-current/30"
              }`}
            >
              {turned ? (
                back.map((text) => (
                  <span key={text} className="block text-sm">
                    {text}
                  </span>
                ))
              ) : (
                <span className="block font-chalk text-xl">{front}</span>
              )}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
