"use client";

import React, { useState } from "react";
import { FlowDiagram, type FlowSpec } from "@/components/chalk/flow/Flow";
import { filingFlow, searchFlow } from "@/lib/data/mediaChronicle";

const CHARTS = [
  { name: "Filing", spec: filingFlow },
  { name: "Searching", spec: searchFlow },
];

/** The two flow charts, one at a time. */
export default function HowItWorks({ charts = CHARTS }: { charts?: { name: string; spec: FlowSpec }[] }) {
  const [index, setIndex] = useState(0);

  return (
    <div>
      <div className="mb-4 flex justify-center gap-2">
        {charts.map((chart, i) => (
          <button
            key={chart.name}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={`cursor-pointer rounded-full border-2 border-dashed px-4 py-1 font-chalk text-lg ${
              i === index ? "border-amber-500 bg-amber-500/15 dark:text-amber-200" : "border-current/30 text-neutral-500"
            }`}
          >
            {chart.name}
          </button>
        ))}
      </div>
      {/* Keyed so the chart draws itself again on each switch */}
      <FlowDiagram key={index} spec={charts[index].spec} />
    </div>
  );
}
