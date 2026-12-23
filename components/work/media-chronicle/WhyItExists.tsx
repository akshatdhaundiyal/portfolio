"use client";

import React from "react";
import ChalkAnnotation from "@/components/chalk/ChalkAnnotation";

const ROWS = [
  { cloud: "Pay every year", mine: "Pay once (planned)" },
  { cloud: "Upload your photos", mine: "They stay on your drive" },
  { cloud: "Upload old drives first", mine: "Scanned where they sit" },
  { cloud: "Stops without internet", mine: "Works offline" },
];

/** The cloud way, struck through in chalk, beside what Media Chronicle does instead. */
export default function WhyItExists() {
  return (
    <ul className="space-y-3">
      {ROWS.map((row) => (
        <li key={row.cloud} className="grid grid-cols-2 items-center gap-4 text-center font-chalk text-lg sm:text-xl">
          <span className="text-neutral-500">
            <ChalkAnnotation type="strike" color="#d94e34" trigger="inView">{row.cloud}</ChalkAnnotation>
          </span>
          <span className="text-emerald-700 dark:text-emerald-300">{row.mine}</span>
        </li>
      ))}
    </ul>
  );
}
