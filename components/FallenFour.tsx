"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { WalkerMascot } from "@/components/about/Mascot";
import "@/components/about/about-motion.css"; // the stickman's poses

/** The 404 drawing: the last 4 is toppling over and the stickman is holding it up. A push stands it straight, for a moment. */
export default function FallenFour() {
  const reduceMotion = useReducedMotion();
  const [upright, setUpright] = useState(false);

  useEffect(() => {
    if (!upright) return;
    const timer = setTimeout(() => setUpright(false), 2200);
    return () => clearTimeout(timer);
  }, [upright]);

  return (
    <div className="rounded-2xl border-[6px] border-[#8d6e53] bg-[#1a2220] px-6 pb-8 pt-10 text-center font-chalk text-[#f4ede2]">
      <div aria-hidden="true" className="mx-auto flex w-fit items-end border-b-2 border-[#f4ede2]/60 pr-14 text-[7rem] font-bold leading-[0.8] sm:pr-20 sm:text-[10rem]">
        <span>4</span>
        <span className="text-[#f59e0b]">0</span>
        <span className="relative">
          <motion.span
            className="block origin-bottom-right"
            initial={{ rotate: 24 }}
            animate={{ rotate: upright ? 0 : reduceMotion ? 24 : [24, 19, 24] }}
            transition={upright ? { type: "spring", stiffness: 260, damping: 12 } : { duration: 1.6, repeat: reduceMotion ? 0 : Infinity, ease: "easeInOut" }}
          >
            4
          </motion.span>
          <span className="walker absolute bottom-0 left-full ml-3 block sm:ml-5" data-pose={upright ? "cheer" : "push"} data-facing="left">
            <WalkerMascot className="h-16 w-10 !text-[#f4ede2] sm:h-24 sm:w-[3.75rem]" />
          </span>
        </span>
      </div>
      <button type="button" onClick={() => setUpright(true)} className="mt-6 cursor-pointer text-lg underline decoration-dashed underline-offset-4 hover:text-[#f59e0b]">
        {upright ? "nice one!" : "help him push"}
      </button>
    </div>
  );
}
