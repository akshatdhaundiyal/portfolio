"use client";

import React, { useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { WalkerMascot } from "@/components/about/Mascot";

// Invented for the demo: the alert, the past tickets, the plan and the score
const INCIDENTS = [
  { alert: "Disk almost full on a server", evidence: ["Past ticket: old logs filled the disk", "Past ticket: log cleanup on this server"], plan: "Rotate and compress the old logs", score: 92 },
  { alert: "Database keeps refusing new connections", evidence: ["Past ticket: a connection leak", "Past ticket: pool limit too low"], plan: "Restart the service holding them", score: 71 },
  { alert: "Logins failing after a settings change", evidence: ["Past ticket: an expired certificate", "Only a weak match"], plan: "Roll back the last settings change", score: 58 },
];
const GATE = 85;
type Stage = "alert" | "scored" | "approved" | "rejected";

/** The engineer sleeps unless the copilot is less than 85% sure. */
export default function NightShiftGame() {
  const [turn, setTurn] = useState(0);
  const [stage, setStage] = useState<Stage>("alert");
  const [handled, setHandled] = useState(0);
  const [woken, setWoken] = useState(0);

  const incident = INCIDENTS[turn % INCIDENTS.length];
  const sure = incident.score >= GATE;
  const scored = stage !== "alert";
  const awake = stage === "scored" && !sure;

  const ask = () => {
    setStage("scored");
    if (sure) setHandled((n) => n + 1);
    else setWoken((n) => n + 1);
  };
  const decide = (next: Stage) => {
    setStage(next);
    setHandled((n) => n + 1);
  };
  const nextAlert = () => {
    setTurn((n) => n + 1);
    setStage("alert");
  };

  const headline = {
    alert: `Alert: ${incident.alert}`,
    scored: sure ? "Sure enough. Fixed while they slept." : "Not sure enough. Wake up, your call.",
    approved: "Approved and on record. Back to sleep.",
    rejected: "Rejected and on record. A person takes it from here.",
  }[stage];

  const button = "cursor-pointer rounded-full border-2 border-dashed border-white/40 px-4 py-1 font-chalk text-lg hover:bg-white/10";

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-2xl border-4 border-[#8d6e52] bg-[#1d2421] p-3 text-center text-[#f4ede2] sm:mx-auto sm:max-w-2xl">
        <p className="text-sm text-white/60">Night shift, 3 a.m. A demo with made-up incidents.</p>

        <div className="flex h-[72px] items-end justify-center">
          {awake ? (
            <motion.div initial={{ y: 16 }} animate={{ y: [16, -10, 0] }} className="flex items-end gap-1">
              <WalkerMascot className="h-[68px] w-11 !text-[#f4ede2]" />
              <span aria-hidden="true" className="mb-10 font-chalk text-3xl text-rose-300">!</span>
            </motion.div>
          ) : (
            <svg viewBox="0 0 200 70" aria-hidden="true" className="h-[70px] w-[200px]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M30 58h130M30 44v24M160 52v16M60 50q40-18 92 4" />
              <circle cx="50" cy="44" r="10" />
              <motion.text x="68" y="24" fill="#ffd166" stroke="none" fontSize="18" animate={{ opacity: [0.3, 1, 0.3], y: [2, -4, 2] }} transition={{ duration: 2.5, repeat: Infinity }}>
                z z z
              </motion.text>
            </svg>
          )}
        </div>

        <p aria-live="polite" className="min-h-[3.5rem] font-chalk text-xl sm:text-2xl">{headline}</p>

        {/* Evidence, pinned like notes */}
        <div className="flex min-h-[4.5rem] flex-wrap items-center justify-center gap-3">
          {scored &&
            incident.evidence.map((note, i) => (
              <motion.span key={note} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1, rotate: i ? 2 : -2 }} transition={{ delay: i * 0.25 }} className="rounded-sm bg-[#f4ede2] px-2 py-1 text-sm text-[#1d2421]">
                📌 {note}
              </motion.span>
            ))}
        </div>

        {/* The confidence dial, with the 85% gate marked */}
        <svg viewBox="0 0 120 68" role="img" aria-label={scored ? `${incident.score}% sure` : "Waiting for a score"} className="mx-auto h-24" fill="none" strokeLinecap="round">
          <path d="M10 60a50 50 0 01100 0" stroke="rgba(255,255,255,0.25)" strokeWidth="8" />
          {scored && <motion.path d="M10 60a50 50 0 01100 0" stroke={sure ? "#9fe1a0" : "#ff9db1"} strokeWidth="8" initial={{ pathLength: 0 }} animate={{ pathLength: incident.score / 100 }} transition={{ duration: 0.9 }} />}
          <path d="M98 36l10-7" stroke="#ffd166" strokeWidth="3" />
          <text x="60" y="56" textAnchor="middle" fill="#f4ede2" fontSize="20">{scored ? `${incident.score}%` : "?"}</text>
          <text x="112" y="24" textAnchor="middle" fill="#ffd166" fontSize="8">{GATE}%</text>
        </svg>
        <p className="min-h-[1.5rem] text-sm text-white/70">{scored ? `Plan: ${incident.plan}` : "The yellow mark is 85%: above it, the copilot goes ahead."}</p>

        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {stage === "alert" && <button type="button" onClick={ask} className={button}>Ask the copilot</button>}
          {awake && (
            <>
              <button type="button" onClick={() => decide("approved")} className={button}>Approve the plan</button>
              <button type="button" onClick={() => decide("rejected")} className={button}>Reject it</button>
            </>
          )}
          {scored && !awake && <button type="button" onClick={nextAlert} className={button}>Next alert</button>}
        </div>
        <p className="mt-1 min-h-[1.5rem] text-sm text-white/60">{handled || woken ? `${handled} handled, woken ${woken} ${woken === 1 ? "time" : "times"}` : ""}</p>
      </div>
    </MotionConfig>
  );
}
