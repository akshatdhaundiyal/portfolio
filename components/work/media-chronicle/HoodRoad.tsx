"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { WalkerMascot } from "@/components/about/Mascot";

/** A small chalk road: pick "Under the hood", the stickman hops in the car and drives to the technical write-up. */
export default function HoodRoad({ href, back }: { href: string; back?: string }) {
  const [phase, setPhase] = useState<"parked" | "boarding" | "driving">("parked");
  const router = useRouter();
  const still = useReducedMotion();
  const driving = phase === "driving";

  const start = (e: React.MouseEvent) => {
    // New-tab clicks and reduced motion just follow the link
    if (still || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (phase === "parked") setPhase("boarding");
  };

  return (
    <Link href={href} onClick={start} className="group mt-3 block">
      <div aria-hidden="true" className={`relative h-14 overflow-hidden border-b-2 border-dashed border-current/40 ${back ? "-scale-x-100" : ""}`}>
        {/* Full-width layers, so x percentages mean "of the road" */}
        <motion.div
          className={`absolute inset-x-0 bottom-0 ${driving ? "invisible" : ""}`}
          initial={false}
          animate={{ x: phase === "parked" ? "8%" : "28%" }}
          transition={{ duration: 0.9, ease: "linear" }}
          onAnimationComplete={() => phase === "boarding" && setPhase("driving")}
        >
          <span className={`walker block w-8 ${phase === "boarding" ? "walking" : ""}`}>
            <WalkerMascot className="h-12 w-8" />
          </span>
        </motion.div>
        <motion.div
          className="absolute inset-x-0 bottom-0"
          initial={false}
          animate={{ x: driving ? "101%" : "30%" }}
          transition={{ duration: 1.4, ease: "easeIn" }}
          onAnimationComplete={() => driving && router.push(href)}
        >
          <svg viewBox="0 0 96 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-24">
            <path d="M6 36V26l16-3 12-13h26l13 13 17 4v9H82M62 36H34M14 36H6M48 11v12H25" />
            {driving && <circle cx="58" cy="19" r="4.5" />}
            {[24, 72].map((cx) => (
              <motion.circle
                key={cx}
                cx={cx} cy="38" r="8" strokeDasharray="10 2.6"
                animate={{ rotate: driving ? 720 : 0 }}
                transition={{ duration: 1.4, ease: "easeIn" }}
              />
            ))}
          </svg>
        </motion.div>
      </div>
      <p className="mt-1 text-center font-chalk text-lg text-amber-700 group-hover:underline dark:text-amber-200">{back ? `← ${back}` : "Under the hood →"}</p>
    </Link>
  );
}
