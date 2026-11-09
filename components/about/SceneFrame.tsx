"use client";

import React, { useRef } from "react";
import { useInView } from "framer-motion";

// Where the walker stands is marked with zero-size elements the walker hook measures (see walker/sceneConfig.ts):
// "cab", then "act", "act2", "act3", "act4" for the stations in visiting order. Positions are in the 440x280 viewBox.
const marker = (name: string, x: number, y: number) => (
  <div key={name} data-stand={name} className="absolute h-0 w-0" style={{ left: `${(x / 440) * 100}%`, top: `${(y / 280) * 100}%` }} />
);

/** The common frame of a chalk scene: a 440x280 drawing that only animates while on screen, plus the stand markers. */
export default function SceneFrame({
  cab,
  stations,
  children,
}: {
  cab?: [number, number];
  stations: { x: number; y: number }[];
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { margin: "100px" });

  return (
    <div ref={ref} data-live={live || undefined} className="scene relative text-neutral-700 dark:text-[#ece5d8]">
      <svg
        viewBox="0 0 440 280"
        aria-hidden="true"
        className="w-full overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
      {cab && marker("cab", cab[0], cab[1])}
      {stations.map((s, i) => marker(i ? `act${i + 1}` : "act", s.x, s.y))}
    </div>
  );
}
