"use client";

import React, { useRef, type ReactNode, type RefObject } from "react";
import { useAnimationFrame, useInView } from "framer-motion";

const STEP = 1000 / 60;

/** Calls `tick` with how many 60ths of a second have passed, while `running` and on screen. The same speed on any display. */
export function useTick(target: RefObject<Element | null>, running: boolean, tick: (steps: number) => void) {
  const inView = useInView(target);
  const owed = useRef(0);
  useAnimationFrame((_, delta) => {
    if (!running || !inView) return;
    owed.current += Math.min(delta, 100); // coming back to the tab must not fast-forward
    const steps = Math.floor(owed.current / STEP);
    if (!steps) return;
    owed.current -= steps * STEP;
    tick(steps);
  });
}

interface NowCardProps {
  verb: string;
  title: string;
  /** The line under the title. Read out when it changes. */
  note: string;
  drawing: ReactNode;
  /** The button or slider. */
  children?: ReactNode;
}

/** One small chalkboard in the "Right now" row. */
export default function NowCard({ verb, title, note, drawing, children }: NowCardProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border-4 border-[#8d6e52] bg-[#1a2220] p-4 text-center font-chalk text-[#f4ede2]">
      {drawing}
      <p className="mt-1 text-base text-[#ff8a70]">{verb}</p>
      <h3 className="text-xl font-bold leading-tight">{title}</h3>
      <p aria-live="polite" className="mb-2 mt-1 min-h-[2.75rem] text-base leading-snug text-white/80">{note}</p>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

export const nowButton = "cursor-pointer rounded-full border-2 border-dashed border-current px-4 py-0.5 text-lg transition-colors hover:text-[#f59e0b]";
