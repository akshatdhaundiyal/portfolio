"use client";

import React, { useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";

// Invented incidents: how sure the copilot is of its fix (50 to 100), and whether the fix is any good
const INCIDENTS = [
  { sure: 54, good: false }, { sure: 60, good: false }, { sure: 63, good: true }, { sure: 69, good: false },
  { sure: 72, good: true }, { sure: 77, good: false }, { sure: 81, good: false }, { sure: 87, good: true },
  { sure: 89, good: true }, { sure: 92, good: true }, { sure: 95, good: true }, { sure: 98, good: true },
];
const TOO_MANY = 9; // woken more often than this and nobody is sleeping
// Where "50% sure" sits on the 412-wide scale, and how far apart each point is. Leaves room for the handle at both ends
const START = 26;
const GAP = 7.2;
const toX = (sure: number) => START + (sure - 50) * GAP;
type Night = "asleep" | "broken" | "worn out";

const HAIR = "q2 -14 13 -13 t11 12";

/** The engineer's night: asleep, woken by something that broke, or up again with a coffee. */
function Bed({ night }: { night: Night }) {
  return (
    <svg viewBox="14 46 186 130" aria-hidden="true" className="mx-auto h-32" fill="none" stroke="#f4ede2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 172 V112 M24 150 H190 M190 150 V172" />
      <path d="M24 134 q16 -12 30 0" strokeWidth="2.5" />
      {night === "asleep" && (
        <>
          <circle cx="50" cy="126" r="13" />
          <path d={`M38 122 ${HAIR}`} stroke="#8b8a82" strokeWidth="4" />
          <path d="M43 127 q3 2 5 0 M53 127 q3 2 5 0" strokeWidth="1.8" />
          <path d="M66 136 Q110 112 188 142 V150" />
          <motion.text x="78" y="100" fontSize="22" fill="#ffd166" stroke="none" className="font-chalk" animate={{ y: [0, -6, 0], opacity: [1, 0.4, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
            z z z
          </motion.text>
        </>
      )}
      {night === "broken" && (
        <>
          <circle cx="52" cy="122" r="13" />
          <path d={`M40 118 ${HAIR}`} stroke="#8b8a82" strokeWidth="4" />
          <path d="M48 122 h0.01 M57 122 h0.01" strokeWidth="6" />
          <path d="M66 134 L120 134 L128 148 M66 128 L84 104 M66 136 L92 122" />
          <path d="M100 80 L88 94" stroke="#ff8a70" strokeWidth="2" />
          <text x="104" y="72" fontSize="21" fill="#ff8a70" stroke="none" className="font-chalk">it broke?!</text>
        </>
      )}
      {night === "worn out" && (
        <>
          <circle cx="92" cy="84" r="13" />
          <path d={`M80 80 ${HAIR}`} stroke="#8b8a82" strokeWidth="4" />
          <path d="M88 84 h0.01 M97 84 h0.01" strokeWidth="6" />
          <path d="M92 97 V136 L124 138 L126 150 M92 106 L74 124 M92 106 L112 124" />
          <path d="M114 118 h12 v11 h-12 z M126 121 q6 2 0 6" stroke="#ffd166" strokeWidth="2.4" />
          <text x="116" y="72" fontSize="21" fill="#f59e0b" stroke="none" className="font-chalk">again?</text>
        </>
      )}
    </svg>
  );
}

/** How careful should an IT copilot be? Right of the bar it fixes things itself; left of it, it wakes someone. */
export default function WakeToy() {
  const scale = useRef<SVGSVGElement>(null);
  const [bar, setBar] = useState(70);

  const woken = INCIDENTS.filter((i) => i.sure < bar).length;
  const bad = INCIDENTS.filter((i) => i.sure >= bar && !i.good).length;
  const night: Night = bad ? "broken" : woken > TOO_MANY ? "worn out" : "asleep";
  const verdict = {
    broken: `${bad} bad ${bad === 1 ? "fix" : "fixes"} went live while they slept.`,
    "worn out": `Safe, but woken ${woken} times. Nobody can work like this.`,
    asleep: `Woken ${woken} times, and nothing bad got through.`,
  }[night];

  const drag = (e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { x } = new DOMPoint(e.clientX, e.clientY).matrixTransform(scale.current!.getScreenCTM()!.inverse());
    setBar(Math.round(Math.max(50, Math.min(100, (x - START) / GAP + 50))));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-2xl border-4 border-[#8d6e52] bg-[#1a2220] p-4 font-chalk text-[#f4ede2]">
        <p className="text-center text-2xl">When should it wake someone?</p>
        <div className="mx-auto max-w-lg">
          <Bed night={night} />
          <svg ref={scale} viewBox="0 0 412 128" aria-hidden="true" className="w-full select-none" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 118 H404" stroke="#f4ede2" strokeWidth="2.5" />
            {INCIDENTS.map(({ sure, good }, i) => (
              <g key={sure} transform={`translate(${toX(sure)} ${i % 2 ? 58 : 92})`}>
                {sure < bar ? (
                  <>
                    <circle r="12" stroke="#f59e0b" />
                    <path d="M-3.5 -3 a3.6 3.6 0 1 1 3.6 4.4 v1.4 M0.1 6.6 v0.01" stroke="#f59e0b" strokeWidth="2.4" />
                  </>
                ) : (
                  <>
                    <circle r="13" fill={good ? "#10b981" : "#ff8a70"} />
                    <path d={good ? "M-5 0 L-1 4 L6 -4" : "M-4 -4 L4 4 M4 -4 L-4 4"} stroke="#1a2220" />
                  </>
                )}
              </g>
            ))}
            <g
              transform={`translate(${toX(bar)} 0)`}
              className="cursor-ew-resize touch-none"
              onMouseDown={(e) => e.preventDefault()} // or the browser may take it for a text selection and cancel the drag
              onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
              onPointerMove={drag}
            >
              <rect x="-24" width="48" height="126" fill="transparent" />
              <path d="M0 26 V126" stroke="#ffd166" strokeWidth="4" />
              <rect x="-22" y="2" width="44" height="26" rx="6" fill="#ffd166" />
              <path d="M-5 9 L-11 15 L-5 21 M5 9 L11 15 L5 21" stroke="#1a2220" strokeWidth="2.6" />
            </g>
          </svg>
          <div aria-hidden="true" className="flex justify-between text-base text-white/70">
            <span>unsure: wake someone</span>
            <span>sure: just fix it</span>
          </div>
          <div className="mt-1 flex items-center gap-3 text-lg">
            <span aria-hidden="true">Trusting</span>
            <input
              type="range"
              min={50}
              max={100}
              value={bar}
              aria-label="How careful the copilot is"
              aria-valuetext={bar < 70 ? "trusting" : bar < 90 ? "balanced" : "careful"}
              onChange={(e) => setBar(Number(e.target.value))}
              className="h-8 min-w-0 flex-1 cursor-pointer accent-[#f59e0b]"
            />
            <span aria-hidden="true">Careful</span>
          </div>
        </div>
        <p aria-live="polite" className="mt-1 min-h-[3.5rem] text-center text-xl leading-snug sm:min-h-0">{verdict}</p>
        <p className="mt-1 text-center font-handwritten text-sm text-white/60">Twelve made-up incidents, one night.</p>
      </div>
    </MotionConfig>
  );
}
