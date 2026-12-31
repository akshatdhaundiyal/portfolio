"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import ChalkAnnotation from "@/components/chalk/ChalkAnnotation";
import ChalkDust, { type DustHandle } from "@/components/hero/dust/ChalkDust";
import FightIntro from "@/components/hero/FightIntro";
import HeroChart from "@/components/hero/HeroChart";
import { WalkerMascot } from "@/components/about/Mascot";

// The word after "messy" rotates through the kinds of data behind the featured projects
const WORDS = ["data", "claims", "photos", "sensor logs", "rooftop imagery"];
const LETTER_MS = 130; // writing pace; rubbing out takes under half as long
const ADMIRE_MS = 2600;

/**
 * The hero: it opens on a fight (FightIntro) that ends on a chalkboard with the headline, where the stickman writes the word after "messy" by hand, looks at it,
 * rubs it out walking back and writes the next. Underneath, a chart to play with: he flies in to kick outliers
 * home. Chalk dust comes off all of it and settles on the tray, until the wind takes it. Then one plain line of credibility for anyone who just wants the facts.
 */
export default function HeroSection() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"wait" | "write" | "admire" | "rub">("wait"); // waits for the intro to end
  // Set while the chart has his attention; the writing waits for him
  const [rescue, setRescue] = useState<"alarm" | "jump" | "kick" | null>(null);
  const [wind, setWind] = useState<-1 | 0 | 1>(0); // a gust over the board: 1 blows right, -1 left
  const walker = useRef<HTMLSpanElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const dust = useRef<DustHandle>(null);
  const { contextSafe } = useGSAP();

  const word = WORDS[index];
  const ms = phase === "rub" ? Math.max(350, word.length * LETTER_MS * 0.45) : Math.max(600, word.length * LETTER_MS);

  useEffect(() => {
    if (phase !== "admire" || rescue || wind) return;
    const timer = setTimeout(() => setPhase("rub"), ADMIRE_MS);
    return () => clearTimeout(timer);
  }, [phase, rescue, wind]);

  // The word's own animation drives the loop, so with reduced motion (no animation) it simply stays put
  const onWordDone = () => {
    if (phase === "rub") setIndex((i) => (i + 1) % WORDS.length);
    setPhase(phase === "rub" ? "write" : "admire");
  };

  const flyAndKick = contextSafe((ball: SVGCircleElement, kick: () => void) => {
    if (reduceMotion) {
      setRescue(null);
      return kick();
    }
    const from = walker.current!.getBoundingClientRect();
    const to = ball.getBoundingClientRect();
    const unit = from.height / 64; // the stickman is drawn 64 units tall, and his kicking foot lands at (40, 38)
    const x = to.left + to.width / 2 - 40 * unit - from.left;
    const y = to.top + to.height / 2 - 38 * unit - from.top;
    setRescue("alarm");
    gsap
      .timeline({ onComplete: () => setRescue(null) })
      .call(() => {
        setRescue("jump");
        dust.current!.land();
      }, [], 0.25)
      .to(walker.current, { x, duration: 0.45, ease: "none" }, 0.25)
      .to(walker.current, { y, duration: 0.45, ease: "back.in(2)" }, 0.25)
      .call(() => setRescue("kick"), [], 0.55)
      .call(() => {
        dust.current!.burst(ball, 90, 46, -46);
        kick();
      }, [], 0.7)
      .call(() => setRescue("jump"), [], 0.9)
      .call(() => dust.current!.burst(ball, 22), [], 1.02) // the ball is home again
      .to(walker.current, { x: 0, duration: 0.5, ease: "none" }, 0.9)
      .to(walker.current, { y: 0, duration: 0.5, ease: "back.out(2)" }, 0.9)
      .call(() => dust.current!.land(), [], 1.4);
  });

  const chalk = !rescue && (phase === "write" || phase === "rub") ? phase : null;
  const calm = phase === "admire" && !rescue;

  return (
    <section className="relative mx-auto max-w-4xl xl:max-w-[76rem] px-4 pb-8 pt-2 sm:px-6 sm:pt-4 lg:px-8">
      {/* touch-pan-y: a sideways swipe over the tray is for blowing the dust away */}
      <div className="relative mx-auto max-w-3xl touch-pan-y xl:max-w-none">
        {/* The board. On wide screens the chart sits beside the headline, with room for the longest word on one line */}
        <div ref={board} className="rounded-2xl border-[6px] border-[#8d6e53] bg-[#1a2220] px-6 py-8 text-[#f4ede2] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)] sm:px-12 sm:py-12 xl:flex xl:items-center xl:gap-8">
          <h1 className="xl:flex-1 font-chalk text-4xl font-bold leading-[1.15] sm:text-6xl">
            <span className="sr-only">Hi, I&apos;m Akshat. I turn messy data into decisions people believe.</span>
            <span aria-hidden="true" data-intro-text>
              <span className="block">
                Hi, I&apos;m{" "}
                <ChalkAnnotation type="underline" color="#d94e34" trigger="inView" strokeWidth={3.2} duration={0.65} padding={6}>
                  <span>Akshat</span>
                </ChalkAnnotation>
                <span className="text-[#d94e34]">.</span>
              </span>
              <span className="mt-3 block text-3xl sm:text-5xl">
                {/* The written word, with the stickman writing it */}
                <span className="relative block min-h-[2.4em] pr-12 sm:min-h-0 sm:pr-16">
                  I turn messy{" "}
                  <span data-intro-skip className="relative inline-block whitespace-nowrap" style={{ "--ms": `${ms}ms`, "--run": rescue ? "paused" : "running" } as React.CSSProperties}>
                    <span onAnimationEnd={onWordDone} className={`inline-block font-handwritten text-[#f59e0b] ${phase === "admire" ? "" : `chalk-${phase}`}`}>
                      {word}
                    </span>
                    {/* As wide as the word, and slides with the chalk so his hand stays on the last letter */}
                    <span className={`pointer-events-none absolute inset-0 ${phase === "admire" ? "" : `chalk-hand-${phase}`}`}>
                      <span
                        ref={walker}
                        data-intro-walker
                        className={`walker absolute bottom-[-0.2em] left-full -ml-1 block ${chalk ? "walking" : ""}`}
                        data-pose={rescue === "alarm" ? "jump" : rescue ?? (chalk ? "write" : wind && calm ? "brace" : "stand")}
                        data-facing={rescue || (wind < 0 && calm) ? "right" : "left"}
                      >
                        <WalkerMascot className="h-10 w-7 !text-[#f4ede2] sm:h-14 sm:w-10" />
                        {rescue === "alarm" && <span className="absolute -top-3 left-full text-2xl text-[#d94e34]">!</span>}
                      </span>
                    </span>
                  </span>
                </span>
                <span className="block">into decisions people believe.</span>
              </span>
            </span>
          </h1>

          <HeroChart locked={rescue !== null} windy={wind !== 0} onAlarm={(alarmed) => setRescue(alarmed ? "alarm" : null)} onOutlier={flyAndKick} />
        </div>
        {/* Chalk tray */}
        <div aria-hidden="true" className="mx-6 h-2.5 rounded-b bg-[#8d6e53]" />
        <ChalkDust ref={dust} board={board} walker={walker} chalk={chalk} calm={calm} onGust={setWind} />
      </div>

      {/* The plain version, for anyone who just wants the facts */}
      <div className="mx-auto mt-10 max-w-2xl space-y-5 text-center">
        <p className="font-sans text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 sm:text-base">
          Data scientist, moving into AI product management. I turn ML into things people trust:{" "}
          <strong className="font-mono font-bold text-emerald-600 dark:text-emerald-400">$12M</strong> in extra premium projected from insurance audits, and two products in the works.
        </p>
        <div className="flex select-none flex-col items-center gap-1.5 font-mono text-xs text-neutral-500 dark:text-neutral-400">
          <span className="font-handwritten text-base text-[#d94e34]">scroll for the good stuff</span>
          <ArrowDown aria-hidden="true" className="h-4 w-4 animate-bounce text-[#d94e34]" />
        </div>
      </div>
      {/* After the board, which it measures as soon as it mounts */}
      <FightIntro board={board} onDone={() => setPhase("write")} />
    </section>
  );
}
