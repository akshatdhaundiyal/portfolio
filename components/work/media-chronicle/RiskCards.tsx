"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const RISKS = [
  { worry: "The first caption takes minutes", fix: "It's a one-time warm-up, and the waits are sized for it." },
  { worry: "Faces get mixed up", fix: "You name a group once, and matching has a strict cutoff." },
  { worry: "No graphics card", fix: "Everything still runs on the processor, just slower." },
  { worry: "Someone bypasses the licence", fix: "Accepted. Not worth a server or a new dependency." },
  { worry: "A reinstall uses up an activation", fix: "I can free a slot by hand." },
];

/** Tap a worry to flip it over to the fix. */
export default function RiskCards() {
  const [flipped, setFlipped] = useState<string[]>([]);
  const still = useReducedMotion();

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {RISKS.map((risk) => {
        const back = flipped.includes(risk.worry);
        return (
          <motion.button
            // A new key per side replays the turn
            key={`${risk.worry}-${back}`}
            type="button"
            aria-pressed={back}
            autoFocus={false}
            onClick={() => setFlipped((f) => (back ? f.filter((w) => w !== risk.worry) : [...f, risk.worry]))}
            initial={still ? false : { rotateY: 90 }}
            animate={{ rotateY: 0 }}
            transition={{ duration: 0.3 }}
            className={`min-h-[7rem] w-52 cursor-pointer rounded-xl border-2 p-3 text-center ${
              back
                ? "border-emerald-600/60 font-handwritten text-xl dark:border-emerald-300/60"
                : "border-dashed border-rose-600/60 font-chalk text-xl dark:border-rose-300/60"
            }`}
          >
            {back ? risk.fix : risk.worry}
          </motion.button>
        );
      })}
    </div>
  );
}
