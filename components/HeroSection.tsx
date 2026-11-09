"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import ChalkAnnotation from "@/components/chalk/ChalkAnnotation";
import { WalkerMascot } from "@/components/about/Mascot";

// The word after "messy" rotates through the kinds of data behind the featured projects
const WORDS = ["data", "claims", "photos", "sensor logs", "rooftop imagery"];
const WORD_MS = 4800;
const ERASE_MS = 450;
const WRITE_MS = 1000;

/**
 * The hero: a chalkboard with the headline, where the stickman writes the word after "messy" by hand, wipes it
 * and writes the next. Underneath, a small drawing of messy data turning into a decision, and one plain line of
 * credibility for anyone who just wants the facts.
 */
export default function HeroSection() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState<"erase" | "write" | null>("write");

  useEffect(() => {
    if (reduceMotion) return;
    const timers: ReturnType<typeof setTimeout>[] = [setTimeout(() => setBusy(null), WRITE_MS)];
    const loop = setInterval(() => {
      setBusy("erase");
      timers.push(
        setTimeout(() => {
          setIndex((i) => (i + 1) % WORDS.length);
          setBusy("write");
        }, ERASE_MS),
        setTimeout(() => setBusy(null), ERASE_MS + WRITE_MS)
      );
    }, WORD_MS);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [reduceMotion]);

  return (
    <section className="relative mx-auto max-w-4xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <div className="mx-auto max-w-3xl">
        {/* The board */}
        <div className="rounded-2xl border-[6px] border-[#8d6e53] bg-[#1a2220] px-6 py-8 text-[#f4ede2] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)] sm:px-12 sm:py-12">
          <h1 className="font-chalk text-4xl font-bold leading-[1.15] sm:text-6xl">
            <span className="sr-only">Hi, I&apos;m Akshat. I turn messy data into decisions people believe.</span>
            <span aria-hidden="true">
              <span className="block">
                Hi, I&apos;m{" "}
                <ChalkAnnotation type="underline" color="#d94e34" trigger="inView" strokeWidth={3.2} duration={0.65} padding={6}>
                  <span>Akshat</span>
                </ChalkAnnotation>
                <span className="text-[#d94e34]">.</span>
              </span>
              <span className="mt-3 block text-3xl sm:text-5xl">
                {/* The written word, with the stickman standing at the end of the line */}
                <span className="relative block min-h-[2.4em] pr-12 sm:min-h-0 sm:pr-16">
                  I turn messy{" "}
                  <span className="relative inline-block whitespace-nowrap">
                    <span key={index} className={`font-handwritten text-[#f59e0b] ${busy === "erase" ? "chalk-wipe" : busy === "write" ? "chalk-write" : ""}`}>
                      {WORDS[index]}
                    </span>
                    <span className="walker absolute bottom-[-0.2em] left-full ml-2 block sm:ml-3" data-pose={!reduceMotion && busy ? "write" : "stand"} data-facing="left">
                      <WalkerMascot className="h-10 w-7 sm:h-14 sm:w-10" />
                    </span>
                  </span>
                </span>
                <span className="block">into decisions people believe.</span>
              </span>
            </span>
          </h1>

          {/* Messy data in, a decision out: drawn over and over */}
          <svg viewBox="0 0 230 72" aria-hidden="true" className="ml-auto mt-6 h-16 w-52 sm:h-[72px] sm:w-60" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path className="sk" pathLength={1} stroke="#94a3b8" style={{ "--d": "0s" } as React.CSSProperties} d="M 6,40 C 20,8 42,62 30,30 S 10,10 36,22 S 62,62 50,34 S 72,14 68,44 C 62,60 14,58 10,28" />
            <path className="sk" pathLength={1} stroke="#f4ede2" style={{ "--d": "1.4s" } as React.CSSProperties} d="M 84,38 H 126 M 117,30 L 127,38 L 117,46" />
            <path className="sk" pathLength={1} stroke="#f4ede2" style={{ "--d": "2.2s" } as React.CSSProperties} d="M 142,64 H 216 M 142,64 V 14" />
            <path className="sk" pathLength={1} stroke="#10b981" strokeWidth="3" style={{ "--d": "2.8s" } as React.CSSProperties} d="M 146,54 L 164,46 L 182,50 L 200,24 L 214,18" />
            <path className="sk" pathLength={1} stroke="#d94e34" style={{ "--d": "3.8s" } as React.CSSProperties} d="M 191,24 C 191,15 209,15 209,24 C 209,33 191,33 191,24" />
            <path className="sk" pathLength={1} stroke="#10b981" strokeWidth="3" style={{ "--d": "4.4s" } as React.CSSProperties} d="M 210,6 L 215,12 L 224,0" />
          </svg>
        </div>
        {/* Chalk tray */}
        <div aria-hidden="true" className="mx-6 h-2.5 rounded-b bg-[#8d6e53]" />
      </div>

      {/* The plain version, for anyone who just wants the facts */}
      <div className="mx-auto mt-10 max-w-2xl space-y-5 text-center">
        <p className="font-sans text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 sm:text-base">
          Lead data scientist and MBA candidate. I ship machine learning that underwriters actually trust:{" "}
          <strong className="font-mono font-bold text-emerald-600 dark:text-emerald-400">+$12M</strong> in recovered exposure and sub-100ms inference on Google Vertex AI.
        </p>
        <div className="flex select-none flex-col items-center gap-1.5 font-mono text-xs text-neutral-500 dark:text-neutral-400">
          <span className="font-handwritten text-base text-[#d94e34]">explore flagship architectures below</span>
          <span className="animate-bounce text-[#d94e34]">↓</span>
        </div>
      </div>
    </section>
  );
}
