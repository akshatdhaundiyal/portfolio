"use client";

import React, { useEffect, useRef, useState } from "react";
import Mascot, { type Mood } from "@/components/about/Mascot";
import { nowButton } from "./now/NowCard";

// What each poke gets you. The last one holds up the email and stays
const POKES: { mood: Mood; line: string }[] = [
  { mood: "surprised", line: "Oi!" },
  { mood: "wink", line: "Careful, that's fresh chalk." },
  { mood: "grin", line: "Fine. Here, write to me instead." },
];
const REACTION_MS = 1100;

/** The drawing that ends the home page: it watches the cursor, reacts to being poked, and hands over an email address. */
export default function ClosingPortrait({ email }: { email: string }) {
  const portrait = useRef<HTMLButtonElement>(null);
  const [look, setLook] = useState<[number, number]>([0, 0]);
  const [pokes, setPokes] = useState(0);
  const [mood, setMood] = useState<Mood>("smile");
  const [line, setLine] = useState("Say hi. Or poke me.");
  const holdingSign = mood === "grin";

  useEffect(() => {
    const watch = (e: PointerEvent) => {
      const box = portrait.current!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const x = e.clientX - (box.left + box.width / 2);
      const y = e.clientY - (box.top + box.height / 2);
      const far = Math.max(1, Math.hypot(x, y));
      const turn = Math.min(1, far / 120) * 2.5;
      const next: [number, number] = [Math.round((x / far) * turn * 10) / 10, Math.round((y / far) * turn * 10) / 10];
      setLook((now) => (now[0] === next[0] && now[1] === next[1] ? now : next));
    };
    addEventListener("pointermove", watch);
    return () => removeEventListener("pointermove", watch);
  }, []);

  useEffect(() => {
    if (mood === "smile" || mood === "grin") return;
    const timer = setTimeout(() => setMood("smile"), REACTION_MS);
    return () => clearTimeout(timer);
  }, [mood]);

  const poke = () => {
    const next = POKES[pokes % POKES.length];
    setPokes(pokes + 1);
    setMood(next.mood);
    setLine(next.line);
  };

  const copy = async () => {
    setMood("grin");
    try {
      await navigator.clipboard.writeText(email);
      setLine("Copied. Talk soon!");
    } catch {
      setLine("Here it is:"); // the browser said no, but the sign shows it
    }
  };

  return (
    <div>
      <div className="relative mx-auto w-fit">
        <button ref={portrait} type="button" onClick={poke} aria-label="Poke the drawing of Akshat" className="block cursor-pointer rounded-2xl">
          <Mascot className="h-32 w-32 sm:h-40 sm:w-40" mood={mood} look={look} waving={!holdingSign} />
        </button>
        {holdingSign && (
          <a
            href={`mailto:${email}`}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap rounded border-2 border-[#8d6e53] bg-[#fffaf0] px-4 py-1 font-chalk text-xl text-[#1a2220] shadow-md hover:underline sm:text-2xl"
          >
            {email}
          </a>
        )}
      </div>
      <h2 className="mt-4 font-chalk text-3xl font-bold text-neutral-900 dark:text-[#f4ede2] sm:text-5xl">Got a messy data problem?</h2>
      <p aria-live="polite" className="mt-2 font-handwritten text-xl text-[#d94e34]">{line}</p>
      <button type="button" onClick={copy} className={`mt-4 font-chalk text-neutral-900 dark:text-[#f4ede2] ${nowButton}`}>
        Copy my email
      </button>
    </div>
  );
}
