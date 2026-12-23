"use client";

import React from "react";

export type Place = "beach" | "cake" | "hill";

const BACKDROPS: Record<Place, React.ReactNode> = {
  beach: (
    <>
      <path d="M2 54q8-6 16 0t16 0t16 0t16 0t16 0t16 0" stroke="#7fd4ff" />
      <circle cx="84" cy="42" r="6" stroke="#ffd166" />
    </>
  ),
  cake: <path d="M66 58V40h24v18zM72 40v-8M84 40v-8" stroke="#ff9db1" />,
  hill: <path d="M2 58l26-30 18 20 16-14 36 24" stroke="#9fe1a0" />,
};

/** One drawn "photo": a stick figure somewhere. When `named`, chalk circles Mom's face. */
export default function PhotoScene({ place, mom, named }: { place: Place; mom: boolean; named: boolean }) {
  return (
    <svg viewBox="0 0 100 64" fill="none" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className="block w-full">
      {BACKDROPS[place]}
      <g stroke="#f4ede2">
        <circle cx="36" cy="26" r="9" />
        <path d="M36 35v17M36 40l-10 7M36 40l10 7" />
        {/* Mom wears a bun; everyone else has spiky hair */}
        <path d={mom ? "M28 22q-3-12 9-12t8 12M37 10a4 4 0 1 1 1-1" : "M29 19l4-5 3 4 3-5 4 6"} />
      </g>
      {mom && named && (
        <g>
          <ellipse
            cx="36" cy="22" rx="17" ry="18" stroke="#ffd166" pathLength={1}
            className="mascot-draw" style={{ "--d": "0.4s" } as React.CSSProperties}
          />
          <text x="56" y="24" fill="#ffd166" fontSize="15" className="font-chalk">Mom</text>
        </g>
      )}
    </svg>
  );
}
