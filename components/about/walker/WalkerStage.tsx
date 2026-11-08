"use client";

import React, { useRef } from "react";
import { WalkerMascot } from "@/components/about/Mascot";
import { useWalker } from "./useWalker";

/**
 * Page-level wrapper: lays the page out with the classes you give it and floats the stick figure over
 * all of it, so he can move between the hero, the journey and the sections after it (see useWalker).
 */
export default function WalkerStage({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  useWalker({ stage: stageRef, walker: walkerRef });

  return (
    <div ref={stageRef} className={`relative ${className}`}>
      {children}
      {/* !mt-0: the stage's space-y utilities would otherwise push him down */}
      <div ref={walkerRef} data-facing="right" aria-hidden="true" className="walker pointer-events-none absolute left-0 top-0 z-20 !mt-0">
        <div className="walker-inner">
          <div className="walker-hop">
            <WalkerMascot className="h-10 w-7 lg:h-14 lg:w-9" />
          </div>
        </div>
      </div>
    </div>
  );
}
