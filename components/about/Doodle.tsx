"use client";

import React, { useRef } from "react";
import { useInView } from "framer-motion";

const PATHS = {
  backpack:
    "M 9,12 C 9,8 12,6 16,6 C 20,6 23,8 23,12 L 23,26 L 9,26 Z M 12,19 L 20,19 L 20,24 L 12,24 Z M 14,6 C 14,3 18,3 18,6",
  chip:
    "M 9,9 L 23,9 L 23,23 L 9,23 Z M 13,13 L 19,13 L 19,19 L 13,19 Z M 12,9 L 12,5 M 16,9 L 16,5 M 20,9 L 20,5 M 12,23 L 12,27 M 16,23 L 16,27 M 20,23 L 20,27 M 9,12 L 5,12 M 9,16 L 5,16 M 9,20 L 5,20 M 23,12 L 27,12 M 23,16 L 27,16 M 23,20 L 27,20",
  chart: "M 5,5 L 5,27 L 27,27 M 8,22 L 14,15 L 19,19 L 27,8 M 21,8 L 27,8 L 27,14",
  briefcase:
    "M 5,11 L 27,11 L 27,25 L 5,25 Z M 12,11 L 12,7 L 20,7 L 20,11 M 5,17 L 27,17 M 15,17 L 15,20 L 17,20 L 17,17",
  cap: "M 16,7 L 28,13 L 16,19 L 4,13 Z M 9,16 L 9,22 C 12,25 20,25 23,22 L 23,16 M 28,13 L 28,21",
  headphones:
    "M 6,19 L 6,15 C 6,9 10,5 16,5 C 22,5 26,9 26,15 L 26,19 M 6,17 L 10,17 L 10,26 L 6,26 Z M 26,17 L 22,17 L 22,26 L 26,26 Z",
  runner:
    "M 20,6 A 2.5,2.5 0 1 0 25,6 A 2.5,2.5 0 1 0 20,6 M 22,11 L 17,17 L 21,21 L 20,27 M 17,17 L 11,19 M 22,11 L 16,12 L 13,15 M 17,17 L 12,23 L 7,23",
  bike: "M 3,22 A 6,6 0 1 0 15,22 A 6,6 0 1 0 3,22 M 17,22 A 6,6 0 1 0 29,22 A 6,6 0 1 0 17,22 M 9,22 L 14,12 L 23,12 L 23,22 M 14,12 L 17,22 M 12,10 L 16,10 M 23,12 L 21,8 L 25,8",
  shuttle:
    "M 7,25 A 3,3 0 1 0 13,25 A 3,3 0 1 0 7,25 M 11,22 L 19,6 L 26,12 L 14,26 M 15,17 L 21,18",
  tv: "M 4,9 L 28,9 L 28,24 L 4,24 Z M 11,4 L 16,9 L 21,4 M 9,27 L 23,27",
  book: "M 16,8 C 12,5 7,5 4,6 L 4,24 C 7,23 12,23 16,26 C 20,23 25,23 28,24 L 28,6 C 25,5 20,5 16,8 Z M 16,8 L 16,26",
  camera:
    "M 4,11 L 10,11 L 12,7 L 20,7 L 22,11 L 28,11 L 28,25 L 4,25 Z M 12,18 A 4,4 0 1 0 20,18 A 4,4 0 1 0 12,18",
  sun: "M 12,16 A 4,4 0 1 0 20,16 A 4,4 0 1 0 12,16 M 16,4 L 16,8 M 16,24 L 16,28 M 4,16 L 8,16 M 24,16 L 28,16 M 7,7 L 10,10 M 22,22 L 25,25 M 7,25 L 10,22 M 22,10 L 25,7",
  bolt: "M 18,3 L 7,18 L 15,18 L 13,29 L 25,13 L 17,13 Z",
  coffee:
    "M 6,12 L 22,12 L 22,21 C 22,25 19,27 14,27 C 9,27 6,25 6,21 Z M 22,14 C 28,14 28,22 22,21 M 11,9 C 9,7 13,6 11,3 M 16,9 C 14,7 18,6 16,3",
  sparkle: "M 16,4 C 16,12 20,16 28,16 C 20,16 16,20 16,28 C 16,20 12,16 4,16 C 12,16 16,12 16,4 Z",
  pulse: "M 3,17 H 9 L 12,9 L 16,25 L 20,13 L 22,17 H 29",
  sword: "M 6,26 L 22,10 L 24,6 L 26,8 L 22,10 M 9,20 L 12,23 M 5,27 L 8,24",
  film: "M 5,12 H 27 V 26 H 5 Z M 5,12 L 8,6 H 27 L 24,12 M 11,12 L 14,6 M 18,12 L 21,6",
  controller: "M 7,11 H 25 C 28,11 29,22 26,23 C 24,24 22,21 20,20 H 12 C 10,21 8,24 6,23 C 3,22 4,11 7,11 Z M 10,14 V 18 M 8,16 H 12 M 21,14.5 L 21,14.6 M 24,17 L 24,17.1",
  play: "M 4,8 H 28 V 24 H 4 Z M 13,12 L 21,16 L 13,20 Z",
  pin: "M 16,28 C 10,20 8,17 8,12 C 8,7 12,4 16,4 C 20,4 24,7 24,12 C 24,17 22,20 16,28 Z M 13,12 A 3,3 0 1 0 19,12 A 3,3 0 1 0 13,12",
};

export type DoodleName = keyof typeof PATHS;

// Single-stroke chalk icon: draws itself when scrolled into view, then idles with a gentle sway.
export default function Doodle({ name, className = "w-6 h-6" }: { name: DoodleName; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  return (
    <svg
      ref={ref}
      viewBox="0 0 32 32"
      aria-hidden="true"
      data-in={inView || undefined}
      className={`doodle-icon shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} pathLength={1} />
    </svg>
  );
}
