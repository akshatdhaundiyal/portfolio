"use client";

import React, { useRef } from "react";
import { useInView } from "framer-motion";

const COLUMNS = [
  {
    title: "Goals",
    mark: "M4 13l5 6L20 5",
    color: "text-emerald-600 dark:text-emerald-300",
    items: ["Find any photo in seconds, in plain words", "Keep every photo private", "Work with the drives you already own"],
  },
  {
    title: "Not trying to be",
    mark: "M5 5l14 14M19 5L5 19",
    color: "text-rose-600 dark:text-rose-300",
    items: ["A cloud service", "A pro culling tool", "A place for share links", "Tamper-proof licensing"],
  },
];

/** Goals and non-goals: ticks and crosses draw themselves when scrolled into view. */
export default function GoalsBoard({ goals, nonGoals }: { goals?: string[]; nonGoals?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div ref={ref} className="grid gap-8 sm:grid-cols-2">
      {COLUMNS.map((column) => (
        <div key={column.title}>
          <h3 className="font-chalk text-2xl font-bold">{column.title}</h3>
          <ul className="mt-2 space-y-2 font-handwritten text-xl">
            {((column.title === "Goals" ? goals : nonGoals) ?? column.items).map((item, i) => (
              <li key={item} className="flex items-start gap-2">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className={`mt-1 h-5 w-5 shrink-0 ${column.color}`}>
                  {inView && <path d={column.mark} pathLength={1} className="mascot-draw" style={{ "--d": `${i * 0.35}s` } as React.CSSProperties} />}
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
