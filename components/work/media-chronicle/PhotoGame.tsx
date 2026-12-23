"use client";

import React, { useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { WifiOff } from "lucide-react";
import { WalkerMascot } from "@/components/about/Mascot";
import PhotoScene, { type Place } from "./PhotoScene";

// Where each photo lies in the messy pile: left %, top %, tilt
const PHOTOS: { mom: boolean; place: Place; x: number; y: number; tilt: number }[] = [
  { mom: true, place: "beach", x: 3, y: 5, tilt: -9 },
  { mom: false, place: "cake", x: 27, y: 1, tilt: 7 },
  { mom: true, place: "hill", x: 52, y: 8, tilt: -4 },
  { mom: false, place: "beach", x: 75, y: 3, tilt: 10 },
  { mom: false, place: "hill", x: 8, y: 36, tilt: 6 },
  { mom: true, place: "beach", x: 34, y: 32, tilt: -12 },
  { mom: false, place: "cake", x: 60, y: 39, tilt: 9 },
  { mom: true, place: "cake", x: 74, y: 34, tilt: -7 },
  { mom: true, place: "beach", x: 18, y: 63, tilt: 5 },
  { mom: false, place: "hill", x: 45, y: 65, tilt: -8 },
  { mom: false, place: "beach", x: 68, y: 62, tilt: 4 },
];

const HEADLINES = [
  "Thousands of photos. One mess. Where's Mom at the beach?",
  "Name her once. Every Mom photo lights up.",
  "Then add “beach”. There they are.",
  "Internet cut. Still works, because it's all on your PC.",
];

const STEPS = ["1. Name a face", "2. Add “at the beach”", "3. Cut the internet"];

/** Where a photo goes at each step: stays in the pile, fades back, lines up, or drops off the board. */
function pose(photo: (typeof PHOTOS)[number], step: number) {
  const { mom, place, x, y, tilt } = photo;
  if (step === 0) return { x: `${x}%`, y: `${y}%`, rotate: tilt, scale: 1, opacity: 1 };
  if (step === 1) return { x: `${x}%`, y: `${y}%`, rotate: mom ? 0 : tilt, scale: mom ? 1.05 : 0.85, opacity: mom ? 1 : 0.18 };
  if (!mom || place !== "beach") return { x: `${x}%`, y: "110%", rotate: tilt * 3, scale: 0.6, opacity: 0 };
  // The three matches line up across the middle
  const slot = PHOTOS.filter((p) => p.mom && p.place === "beach").indexOf(photo);
  return { x: `${8 + slot * 31}%`, y: "30%", rotate: [-3, 2, -1][slot], scale: 1.25, opacity: 1 };
}

export default function PhotoGame() {
  const [step, setStep] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const [lifted, setLifted] = useState<number | null>(null); // the last dragged photo stays on top

  return (
    <MotionConfig reducedMotion="user">
      {/* On wider screens the width follows the window height, so the whole game fits on load */}
      <div className="rounded-2xl border-4 border-[#8d6e52] bg-[#1d2421] p-3 text-[#f4ede2] sm:mx-auto sm:max-w-[max(420px,calc(200dvh-728px))]">
        <p aria-live="polite" className="min-h-[3.5rem] sm:min-h-[2rem] text-center font-chalk text-xl sm:text-2xl">{HEADLINES[step]}</p>

        <div ref={board} className="relative h-[300px] overflow-hidden sm:h-auto sm:aspect-[2/1]">
          {PHOTOS.map((photo, i) => {
            const { x, y, opacity, rotate, scale } = pose(photo, step);
            const transition = { type: "spring", stiffness: 90, damping: 13 } as const;
            return (
            // The layer is board-sized so x/y percentages mean "of the board"; tilt and size stay on the card
            <motion.div key={i} className="pointer-events-none absolute inset-0" style={{ zIndex: lifted === i ? 1 : 0 }} initial={false} animate={{ x, y, opacity }} transition={transition}>
              {/* Remounting after the pile resets any drag offset */}
              <motion.div
                key={step === 0 ? "pile" : "sorted"}
                initial={false}
                animate={{ rotate, scale }}
                transition={transition}
                drag={step === 0}
                dragConstraints={board}
                dragMomentum={false}
                onDragStart={() => setLifted(i)}
                whileDrag={{ scale: 1.1 }}
                className={`pointer-events-auto w-[22%] rounded-sm border-2 border-[#f4ede2] bg-[#28322e] p-1 ${step === 0 ? "cursor-grab active:cursor-grabbing" : ""}`}
              >
                <PhotoScene place={photo.place} mom={photo.mom} named={step > 0} />
              </motion.div>
            </motion.div>
            );
          })}
          {step === 3 && <WifiOff aria-hidden="true" className="absolute right-3 top-2 h-12 w-12 text-[#ff9db1]" />}
        </div>

        <div className="mt-1 flex flex-wrap items-end justify-center gap-2">
          <WalkerMascot className="h-12 w-8 !text-[#f4ede2]" />
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i + 1)}
              className={`cursor-pointer rounded-full border-2 border-dashed px-4 py-1 font-chalk text-base transition-colors hover:bg-white/10 ${
                step === i ? "border-[#ffd166] text-[#ffd166]" : "border-white/40"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-center font-handwritten text-base text-white/60">
          A demo with drawn photos. Drag the pile around.{" "}
          <button type="button" onClick={() => setStep(0)} className="cursor-pointer font-chalk text-base text-[#f4ede2] underline">
            Mess it up again
          </button>
        </p>
      </div>
    </MotionConfig>
  );
}
