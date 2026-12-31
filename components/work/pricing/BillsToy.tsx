"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { MotionConfig, animate, motion, useReducedMotion } from "framer-motion";

// Invented cut-offs, in thousands of dollars: what a bill must be likely to win back before it earns each step
const STEPS = [
  { from: 0, action: "Leave it alone", why: "Checking would cost more than it finds." },
  { from: 5, action: "Give them a call", why: "Worth a phone call." },
  { from: 25, action: "Send someone", why: "Worth a visit." },
];
const HEAVIEST = 95; // 95% of $100k, the most the sliders can make
const FLOOR = 228;

const money = (k: number) => `$${k >= 9.5 ? Math.round(k) : Math.round(k * 10) / 10}k`;

/** An arm or leg: two bones of the same length, bent so the end reaches as near (tx, ty) as it can. */
function limb(x: number, y: number, tx: number, ty: number, bone: number, bend: 1 | -1) {
  const far = Math.hypot(tx - x, ty - y);
  const d = Math.min(far, 2 * bone - 0.1);
  const [ux, uy] = [(tx - x) / far, (ty - y) / far];
  const h = Math.sqrt(bone * bone - (d * d) / 4) * bend;
  return `M${x} ${y} L${x + (ux * d) / 2 - uy * h} ${y + (uy * d) / 2 + ux * h} L${x + ux * d} ${y + uy * d}`;
}

/** The stickman holding up a sack worth `k` thousand dollars. He sinks as it grows, and ends up sitting. */
function Lifter({ k }: { k: number }) {
  const load = Math.sqrt(k / HEAVIEST); // so the sack's area, not its width, follows the money
  const sitting = load > 0.93;
  const straining = load > 0.55;
  const r = 16 + 45 * load;
  const hip = sitting ? 214 : 176 + load * 24;
  const shoulder = hip - 40;
  const hands = shoulder - 35;
  const sack = hands - r + 3;
  const stance = 16 + load * 16;
  const grip = 13 + load * 8;
  const size = Math.max(21, r * 0.46);

  return (
    <svg viewBox="0 0 200 234" aria-hidden="true" className="mx-auto h-44 sm:h-52" fill="none" stroke="#f4ede2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M6 ${FLOOR + 1} Q100 ${FLOOR - 2} 194 ${FLOOR + 1}`} stroke="#6d7773" strokeWidth="2.5" />
      <motion.g
        key={straining ? "straining" : "steady"}
        animate={straining ? { x: [-1.5, 1.5] } : { x: 0 }}
        transition={straining ? { duration: 0.07, repeat: Infinity, repeatType: "mirror" } : undefined}
      >
        {sitting ? (
          <path d={`M48 ${FLOOR} L66 ${FLOOR - 6} L100 ${hip} L134 ${FLOOR - 6} L152 ${FLOOR}`} />
        ) : (
          <path d={`${limb(100, hip, 100 - stance, FLOOR, 29, -1)} ${limb(100, hip, 100 + stance, FLOOR, 29, -1)}`} />
        )}
        <path d={`M100 ${hip} V${shoulder}`} />
        <g transform={`translate(100 ${shoulder - 12})`}>
          <circle r="12" fill="#1a2220" />
          <path d="M-11 -3 q1 -13 11 -13 t11 13" stroke="#8b8a82" strokeWidth="4" />
          {straining ? (
            <>
              <path d="M-6 -1 l5 3 M7 -1 l-5 3" strokeWidth="2" />
              <path d="M17 -10 q4 6 0 8 M-18 -6 q-4 6 0 8" stroke="#7fd4ff" strokeWidth="2.4" />
            </>
          ) : (
            <path d="M1 1 h0.01 M7 1 h0.01" strokeWidth="3.8" />
          )}
        </g>
        <path d={`${limb(100, shoulder + 6, 100 - grip, hands, 21, 1)} ${limb(100, shoulder + 6, 100 + grip, hands, 21, -1)}`} />
        <g stroke="#f59e0b">
          <ellipse cx="100" cy={sack} rx={r * 1.08} ry={r} fill="#3a3222" />
          <path d={`M91 ${sack - r - 1} l-5 -9 h28 l-5 9`} />
        </g>
        <text x="100" y={sack + size * 0.35} textAnchor="middle" fontSize={size} fill="#ffd166" stroke="none" className="font-chalk">
          {money(k)}
        </text>
      </motion.g>
    </svg>
  );
}

/** Weighs an insurance bill the way the audit project does: chance it is wrong × money at stake decides who gets checked. */
export default function BillsToy() {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [chance, setChance] = useState(30);
  const [stake, setStake] = useState(20);
  const worth = (chance * stake) / 100;
  const step = worth >= STEPS[2].from ? 2 : worth >= STEPS[1].from ? 1 : 0;

  // The sack swells and shrinks towards what the sliders say
  const [shown, setShown] = useState(worth);
  const latest = useRef(worth);
  useEffect(() => {
    const swell = animate(latest.current, worth, {
      duration: reduceMotion ? 0 : 0.35,
      ease: "easeOut",
      onUpdate: (k) => {
        latest.current = k;
        setShown(k);
      },
    });
    return () => swell.stop();
  }, [worth, reduceMotion]);

  const sliders = [
    { label: "Chance it's wrong", value: chance, set: setChance, min: 5, max: 95, step: 5, text: `${chance}%` },
    { label: "Money at stake", value: stake, set: setStake, min: 2, max: 100, step: 2, text: `$${stake}k` },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-2xl border-4 border-[#8d6e52] bg-[#1a2220] p-4 font-chalk text-[#f4ede2]">
        <p className="text-center text-2xl">Which bill is worth checking?</p>
        <div className="mx-auto grid max-w-lg grid-cols-2 items-center gap-3">
          <Lifter k={shown} />
          <ul className="space-y-2 text-center text-lg leading-tight sm:text-xl">
            {STEPS.map(({ action }, i) => (
              <li
                key={action}
                className={`rounded border-2 px-2 py-1.5 transition-colors ${i === step ? "border-[#f4ede2] bg-[#f4ede2] text-[#1a2220]" : "border-white/25 text-white/60"}`}
              >
                {action}
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto mt-2 max-w-lg space-y-1 text-lg">
          {sliders.map((s, i) => (
            // On a phone the slider drops below its label, so it gets the full width
            <div key={s.label} className="flex flex-wrap items-center justify-between gap-x-3 sm:flex-nowrap">
              <label htmlFor={`${id}-${i}`} className="w-32 shrink-0">{s.label}</label>
              <input
                id={`${id}-${i}`}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                aria-valuetext={s.text}
                onChange={(e) => s.set(Number(e.target.value))}
                className="order-last h-8 w-full min-w-0 cursor-pointer accent-[#f59e0b] sm:order-none sm:w-auto sm:flex-1"
              />
              <span className="w-12 shrink-0 text-right">{s.text}</span>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="mt-2 min-h-[3.5rem] text-center text-xl leading-snug">
          {chance}% × ${stake}k = about {money(worth)} back. {STEPS[step].why}
        </p>
        <p className="text-center font-handwritten text-sm text-white/60">Made-up numbers. The real one ranked insurance audits.</p>
      </div>
    </MotionConfig>
  );
}
