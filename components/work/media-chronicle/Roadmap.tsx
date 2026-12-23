import React from "react";

const BUILT = ["Index photos where they are", "Find and group faces", "Search by words and people", "Spot blur, blinks and bursts", "Lightroom-friendly files"];
const PLANNED = ["Search by date and place", "Export your catalog", "One-click installer", "macOS, later"];

/** A chalk path: solid for what's built, dashed for what's still planned. */
type Leg = { title: string; items: string[]; line: string; mark: string };

export default function Roadmap({ custom }: { custom?: Leg[] }) {
  const legs: Leg[] = custom ?? [
    { title: "Built", items: BUILT, line: "border-solid border-emerald-600 dark:border-emerald-300", mark: "✓" },
    { title: "Planned", items: PLANNED, line: "border-dashed border-amber-600 dark:border-amber-300", mark: "○" },
  ];

  return (
    <div className={`grid gap-8 ${legs.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {legs.map((leg) => (
        <div key={leg.title} className={`border-l-4 pl-4 ${leg.line}`}>
          <h3 className="font-chalk text-2xl font-bold">{leg.title}</h3>
          <ul className="mt-2 space-y-1.5 font-handwritten text-xl">
            {leg.items.map((item) => (
              <li key={item}>
                <span aria-hidden="true">{leg.mark}</span> {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
