"use client";

import React from "react";

// The score line runs from 0.5 to 0.8, enough room around a similarity cutoff
const place = (score: number) => `${((score - 0.5) / 0.3) * 100}%`;

/** A "Setting | Value | Status" table as big chalk numbers, with a score line where two scores collide. */
export default function NumberCharts({ rows }: { rows: string[][] }) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      {rows.map(([setting, value, status]) => {
        // e.g. "Two different people ... score 0.67" against a cutoff of "0.65 similarity"
        const collision = status.match(/score (0\.\d+)/);
        const cutoff = parseFloat(value);
        return (
          <div key={setting} className={`rounded-xl border-2 border-dashed border-current/30 p-3 text-center ${collision ? "sm:col-span-2" : ""}`}>
            <p className="font-chalk text-3xl text-amber-700 dark:text-amber-200">{value}</p>
            <p className="font-chalk text-lg">{setting}</p>
            {collision && (
              <div aria-hidden="true" className="relative mx-6 my-9 border-t-4 border-current/40">
                <span className="absolute -top-8 -translate-x-1/2 whitespace-nowrap text-sm" style={{ left: place(cutoff) }}>
                  cutoff {cutoff}
                </span>
                <span className="absolute -top-3 h-5 w-1 -translate-x-1/2 bg-amber-500" style={{ left: place(cutoff) }} />
                <span className="absolute -top-3 h-5 w-1 -translate-x-1/2 bg-rose-500" style={{ left: place(Number(collision[1])) }} />
                <span className="absolute top-3 -translate-x-1/2 whitespace-nowrap text-sm text-rose-600 dark:text-rose-300" style={{ left: place(Number(collision[1])) }}>
                  {collision[1]}: two different people
                </span>
              </div>
            )}
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{status}</p>
          </div>
        );
      })}
    </div>
  );
}
