"use client";

import React, { useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import NowCard, { useTick } from "./NowCard";

// One line per notch on the dial, from 0
const LOUDNESS = [
  "Silence. The neighbours like you.",
  "Elevator music.",
  "Polite.",
  "Warming up.",
  "Head nodding.",
  "Now we're working.",
  "Desk drumming.",
  "That riff!",
  "The neighbours are awake.",
  "The neighbours are knocking.",
  "The windows are shaking.",
  "It goes to eleven.",
];
const BARS = ["#10b981", "#10b981", "#10b981", "#10b981", "#ffd166", "#ffd166", "#ffd166", "#ff8a70", "#ff8a70"];

/** Turn it up and he bangs his head harder. It makes no sound. */
export default function Headphones({ title }: { title: string }) {
  const reduceMotion = useReducedMotion();
  const stage = useRef<SVGSVGElement>(null);
  const [volume, setVolume] = useState(3);
  const [ms, setMs] = useState(400);
  useTick(stage, volume > 0 && !reduceMotion, (steps) => setMs((t) => t + (steps * 1000) / 60));

  // Rounded, so the server and the browser agree on the first picture
  const nod = Math.max(0, Math.round(Math.sin(ms / (volume > 7 ? 70 : 110)) * volume * 21) / 10);
  const bar = (i: number) => (volume ? Math.round(6 + volume * 8.2 * Math.abs(Math.sin(ms / (130 + i * 23) + i * 1.7))) : 3);
  const [x, y] = [52 + nod * 0.5, 48 + nod * 0.55];
  const armsUp = volume > 8;
  const shaking = volume > 9;

  return (
    <MotionConfig reducedMotion="user">
      {/* No key here: a remount would drop the slider in the middle of a drag */}
      <motion.div
        className="h-full"
        animate={shaking ? { x: [-1, 1] } : { x: 0 }}
        transition={shaking ? { duration: 0.07, repeat: Infinity, repeatType: "mirror" } : { duration: 0.1 }}
      >
        <NowCard
          verb="listening to"
          title={title}
          note={LOUDNESS[volume]}
          drawing={
            <svg ref={stage} viewBox="0 0 200 140" aria-hidden="true" className="mx-auto w-full max-w-60" fill="none" stroke="#f4ede2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 132 H192" stroke="#6d7773" strokeWidth="2.5" />
              {BARS.map((color, i) => <rect key={i} x={98 + i * 10.4} y={130 - bar(i)} width="7.6" height={bar(i)} rx="2" fill={color} stroke="none" />)}
              <path d={`M50 104 V${y + 15} M50 104 L38 130 M50 104 L62 130 M50 ${y + 24} L${armsUp ? 30 : 34} ${armsUp ? y - 4 : 88} M50 ${y + 24} L${armsUp ? 71 : 68} ${armsUp ? y - 8 : 88}`} />
              <g transform={`translate(${x} ${y})`}>
                <circle r="13" fill="#1a2220" />
                <path d="M-12 -4 q2 -14 13 -13 t11 12" stroke="#8b8a82" strokeWidth="4" />
                <path d={volume > 6 ? "M-5 1 h4 M3 1 h4" : "M-3 1 h0.01 M5 1 h0.01"} strokeWidth={volume > 6 ? 2 : 3.6} />
                <path d="M-15 2 q-2 -21 15 -21 t15 21" stroke="#f59e0b" />
                <path d="M-15.5 0 v6 M15.5 0 v6" stroke="#f59e0b" strokeWidth="7" />
              </g>
            </svg>
          }
        >
          <input
            type="range"
            min={0}
            max={11}
            value={volume}
            aria-label="Volume (a drawing, it makes no sound)"
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-8 w-full cursor-pointer accent-[#f59e0b]"
          />
        </NowCard>
      </motion.div>
    </MotionConfig>
  );
}
