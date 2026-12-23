"use client";

import React, { useState } from "react";

/** A "Decision | Options I weighed | I chose | The cost" table as tap-to-open cards. */
export default function DecisionCards({ rows }: { rows: string[][] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="my-6 grid items-start gap-3 sm:grid-cols-2">
      {rows.map(([decision, options, chose, cost], i) => {
        const shown = open === i;
        // Where the cost compares two download sizes, draw them to scale
        const sizes = cost.match(/(\d+) MB download instead of (\d+) MB/);
        return (
          <button
            key={decision}
            type="button"
            aria-expanded={shown}
            onClick={() => setOpen(shown ? null : i)}
            className={`cursor-pointer rounded-xl border-2 p-3 text-left ${shown ? "border-amber-500 bg-amber-500/10" : "border-dashed border-current/30"}`}
          >
            <span className="block font-chalk text-xl">{decision}</span>
            {shown ? (
              <span className="mt-2 block space-y-1.5 text-sm">
                <span className="block text-neutral-500 dark:text-neutral-400">Weighed: {options}</span>
                <span className="block text-emerald-700 dark:text-emerald-300">✓ {chose}</span>
                <span className="block text-rose-700 dark:text-rose-300">The cost: {cost}</span>
                {sizes &&
                  [Number(sizes[1]), Number(sizes[2])].map((mb) => (
                    <span key={mb} className="flex items-center gap-2">
                      <span className="h-3 rounded-sm bg-amber-500/70" style={{ width: `${(mb / Number(sizes[2])) * 70}%` }} />
                      {mb} MB
                    </span>
                  ))}
              </span>
            ) : (
              <span className="text-sm text-neutral-500">Tap to see what I weighed</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
