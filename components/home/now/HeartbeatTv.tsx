"use client";

import React, { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import NowCard, { nowButton, useTick } from "./NowCard";

const WIDTH = 76; // points across the screen
const BEAT = [0, 2, 4, 2, 0, -6, 34, -16, -4, 0, 3, 7, 8, 5, 1, 0]; // one heartbeat, a point per tick
const REST = 30; // ticks between beats
const LAST_GASP = 60; // ticks between the last beat and the flat line
const FLAT: number[] = Array(WIDTH).fill(0);
const STEADY = FLAT.map((_, i) => BEAT[i % REST] ?? 0); // the still picture, for reduced motion
const DIAGNOSES = ["Sarcoidosis? No.", "Vasculitis? No.", "Lupus? It's never lupus.", "Everybody lies."];

/** For a medical drama: switch the TV on and there is a patient, who needs you to press the button now and then. */
export default function HeartbeatTv({ title }: { title: string }) {
  const reduceMotion = useReducedMotion();
  const screen = useRef<SVGSVGElement>(null);
  const [state, setState] = useState<"off" | "alive" | "flat">("off");
  const [saved, setSaved] = useState(0);
  const [note, setNote] = useState("Someone should turn that on.");
  const [trace, setTrace] = useState(FLAT);
  // What the monitor still has to draw, the beats he has left, and the ticks until the next thing happens
  const heart = useRef({ queue: [] as number[], beats: 0, wait: 0 });

  useTick(screen, state !== "off" && !reduceMotion, (steps) => {
    const h = heart.current;
    const drawn: number[] = [];
    for (let i = 0; i < steps; i++) {
      if (!h.queue.length && state === "alive" && --h.wait <= 0) {
        if (h.beats > 0) {
          h.beats--;
          h.queue.push(...BEAT);
          h.wait = h.beats ? REST : LAST_GASP;
        } else {
          setState("flat");
          setNote("We're losing him! Quick, press it!");
        }
      }
      drawn.push(h.queue.shift() ?? 0);
    }
    setTrace((old) => [...old, ...drawn].slice(-WIDTH));
  });

  const press = () => {
    if (state === "flat") {
      setNote(`${DIAGNOSES[saved % DIAGNOSES.length]} Saved ${saved + 1}.`);
      setSaved(saved + 1);
    } else {
      setNote(state === "off" ? "Stable. For now." : "He was fine! Stop that.");
    }
    heart.current = { queue: [...BEAT], beats: 5, wait: REST };
    setState("alive");
    if (reduceMotion) setTrace(STEADY);
  };

  return (
    <NowCard
      verb="watching"
      title={title}
      note={note}
      drawing={
        <svg ref={screen} viewBox="0 0 200 140" aria-hidden="true" className="mx-auto w-full max-w-60" fill="none" stroke="#f4ede2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 22 Q100 16 180 22 Q184 68 180 112 Q100 118 20 112 Q16 68 20 22 Z M70 116 L58 134 M130 116 L142 134 M82 18 L62 2 M112 18 L136 3" />
          {state !== "off" && <path d={`M${trace.map((v, i) => `${(26 + i * 1.97).toFixed(1)} ${76 - v}`).join(" L")}`} stroke={state === "flat" ? "#ff8a70" : "#10b981"} />}
          {state !== "alive" && (
            <text x="100" y={state === "off" ? 74 : 46} textAnchor="middle" fontSize="20" fill="#f4ede2" stroke="none" className="font-chalk">
              {state === "off" ? "z z z" : "beeeeeep"}
            </text>
          )}
        </svg>
      }
    >
      <button type="button" onClick={press} className={nowButton}>{state === "off" ? "Switch it on" : "Clear!"}</button>
    </NowCard>
  );
}
