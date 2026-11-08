"use client";

import React, { useState } from "react";
import HandDrawnOvalSvg from "@/components/nav/HandDrawnOvalSvg";
import Doodle, { type DoodleName } from "@/components/about/Doodle";
import type { AboutPolaroidItem } from "@/lib/settings";

interface PolaroidRollProps {
  polaroids?: AboutPolaroidItem[];
  instagramUrl?: string;
}

const DEFAULT_POLAROIDS: (AboutPolaroidItem & { cornerDoodle: DoodleName; hoverBadge: string })[] = [
  {
    id: "p1",
    imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80",
    caption: "Early morning trail kilometers & road resets.",
    locationOrDate: "Cycling & Roads // 6:00 AM",
    rotation: -2,
    linkUrl: "https://instagram.com",
    cornerDoodle: "sun",
    hoverBadge: "✦ trail sunrise!",
  },
  {
    id: "p2",
    imageUrl: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=600&q=80",
    caption: "Court time: quick reflexes, smashes & zero screens.",
    locationOrDate: "Weekend Badminton Sessions",
    rotation: 1.5,
    linkUrl: "https://instagram.com",
    cornerDoodle: "shuttle",
    hoverBadge: "✦ smash therapy!",
  },
  {
    id: "p3",
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
    caption: "Distortion pedals, heavy riffs & late night focus.",
    locationOrDate: "Royal Blood / Linkin Park / Tool",
    rotation: -1.5,
    linkUrl: "https://instagram.com",
    cornerDoodle: "bolt",
    hoverBadge: "✦ turn to 11",
  },
  {
    id: "p4",
    imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
    caption: "Cohort debates, case breakdowns & building ventures.",
    locationOrDate: "Masters' Union // Gurugram",
    rotation: 2,
    linkUrl: "https://instagram.com",
    cornerDoodle: "coffee",
    hoverBadge: "✦ the cohort! ☻",
  },
];

export default function PolaroidRoll({ polaroids, instagramUrl = "https://instagram.com" }: PolaroidRollProps) {
  const items = polaroids && polaroids.length > 0
    ? polaroids.map((p, idx) => ({
        ...p,
        cornerDoodle: DEFAULT_POLAROIDS[idx]?.cornerDoodle || "bolt",
        hoverBadge: DEFAULT_POLAROIDS[idx]?.hoverBadge || "✦ snapshot!",
      }))
    : DEFAULT_POLAROIDS;

  return (
    <section className="space-y-6 pt-4">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-chalk text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-[#ece5d8] flex items-center gap-2">
            <span>Visual Field Notes &amp; Polaroids</span>
            <Doodle name="camera" className="w-7 h-7" />
          </h3>
          <span className="font-handwritten text-sm text-pink-600 dark:text-pink-400 font-bold block pt-0.5">
            (real life snapshots outside the terminal)
          </span>
        </div>

        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative px-4 py-1.5 font-chalk text-base text-pink-600 dark:text-pink-400 font-bold hover:scale-105 transition-transform"
        >
          <span>Instagram Feed ↗</span>
          <HandDrawnOvalSvg variant="word" />
        </a>
      </div>

      {/* Polaroid Grid with Interactive Doodle Hover Animations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-3">
        {items.map((item, idx) => {
          const rotation = item.rotation !== undefined ? item.rotation : (idx % 2 === 0 ? -2 : 2);
          return (
            <div
              key={item.id || idx}
              style={{ transform: `rotate(${rotation}deg)` }}
              className="group relative bg-[#fcfbf9] dark:bg-[#1a1d28] p-3 pb-5 rounded-2xl border-2 border-black/15 dark:border-white/15 shadow-xl hover:shadow-2xl hover:rotate-0 hover:scale-[1.05] transition-all duration-300"
            >
              {/* Masking tape swatch */}
              <div
                aria-hidden="true"
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-amber-200/50 dark:bg-amber-300/20 border-t border-b border-black/10 dark:border-white/10 -rotate-1 pointer-events-none select-none shadow-xs group-hover:rotate-1 transition-transform"
              />

              {/* Hand-Drawn Corner Doodle Badge */}
              <div className="absolute top-2 right-2 text-white z-10 pointer-events-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] group-hover:scale-125 transition-transform">
                <Doodle name={item.cornerDoodle} className="w-7 h-7" />
              </div>

              {/* Photo Area */}
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-neutral-200 dark:bg-neutral-800 relative border border-black/5 dark:border-white/5">
                <img
                  src={item.imageUrl}
                  alt={item.caption}
                  className="w-full h-full object-cover grayscale-[15%] contrast-[105%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  loading="lazy"
                />

                {/* Popdown Reaction Doodle on Hover */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-white/95 dark:bg-[#1a1d28]/95 border-2 border-black/20 dark:border-white/20 font-handwritten text-base font-bold text-[#d94e34] dark:text-[#ff7860] shadow-lg animate-doodle-bounce">
                    {item.hoverBadge}
                  </span>
                </div>
              </div>

              {/* Handwritten Caption */}
              <div className="pt-3 px-1 space-y-1">
                <p className="font-handwritten text-lg sm:text-xl text-neutral-800 dark:text-neutral-200 font-bold leading-snug">
                  {item.caption}
                </p>
                {item.locationOrDate && (
                  <span className="font-chalk text-xs text-neutral-500 dark:text-neutral-400 block pt-0.5">
                    ~ {item.locationOrDate}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
