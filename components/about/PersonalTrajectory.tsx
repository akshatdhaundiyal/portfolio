"use client";

import React from "react";
import Doodle, { type DoodleName } from "@/components/about/Doodle";
import ChapterScene from "@/components/about/ChapterScenes";
import { SCENES } from "@/components/about/walker/sceneConfig";

// Winding chalk trail (viewBox 100x1000, stretched to the card column height)
const TRAIL = "M 50,0 C 95,60 95,140 50,200 S 5,340 50,400 S 95,540 50,600 S 5,740 50,800 S 95,940 50,1000";

interface Chapter {
  number: string;
  badge: string;
  title: string;
  location: string;
  period: string;
  blurb: string;
  doodleNote?: string;
  rotation: string;
  accentColor: string;
  tapeColor: string;
  icon: DoodleName;
}

const CHAPTERS: Chapter[] = [
  {
    number: "01",
    badge: "The Nomad Kid",
    title: "School Days & Childhood Tinkering",
    location: "Haryana → West Bengal → Maharashtra → Delhi (APS Shankar Vihar)",
    period: "Up to 2015",
    blurb: "Grew up as an army kid hopping states every few years before finishing high school at APS Shankar Vihar. Constantly taking apart electronics, breaking gadgets, and curious about how everything worked.",
    doodleNote: "4 states before college!",
    rotation: "-rotate-1 sm:-rotate-2",
    accentColor: "#f59e0b",
    tapeColor: "bg-amber-200/50 dark:bg-amber-300/20",
    icon: "backpack",
  },
  {
    number: "02",
    badge: "College Years",
    title: "MIT Manipal",
    location: "Manipal, Karnataka",
    period: "2015 — 2019",
    blurb: "Completed my B.Tech in Electronics and Communication. Late nights working with circuits, microcontrollers, embedded hardware, and coastal Karnataka hostel memories.",
    doodleNote: "B.Tech in ECE",
    rotation: "rotate-1 sm:rotate-1.5",
    accentColor: "#06b6d4",
    tapeColor: "bg-cyan-200/50 dark:bg-cyan-300/20",
    icon: "chip",
  },
  {
    number: "03",
    badge: "Analytics at Work",
    title: "Networth Corp",
    location: "Bengaluru, Karnataka",
    period: "2019 — 2020",
    blurb: "Data Scientist at Networth Corp, an analytics services company in Bengaluru. Built models that forecast stock for lots of everyday products, and a dashboard for the team in China.",
    doodleNote: "Forecasts & dashboards",
    rotation: "-rotate-1 sm:-rotate-1",
    accentColor: "#10b981",
    tapeColor: "bg-emerald-200/50 dark:bg-emerald-300/20",
    icon: "chart",
  },
  {
    number: "04",
    badge: "The Enterprise Machine",
    title: "EXL Service",
    location: "Gurugram / Hybrid",
    period: "2021 — 2026",
    blurb: "Data Scientist, Lead Assistant Manager. Co-built models that pick which insurance audits to do, helped underwriters spot bad roofs, and learned how very big companies really move.",
    doodleNote: "Big models at big scale",
    rotation: "rotate-1 sm:rotate-2",
    accentColor: "#6366f1",
    tapeColor: "bg-indigo-200/50 dark:bg-indigo-300/20",
    icon: "briefcase",
  },
  {
    number: "05",
    badge: "Current Stop!",
    title: "Masters' Union",
    location: "Gurugram, Haryana",
    period: "2026 — Present",
    blurb: "Studying Technology & Business Management on a merit scholarship. Won Startup Weekend, and co-founded Bachpana, a retro brand selling everything from soft toys to RC cars.",
    doodleNote: "Where I am right now!",
    rotation: "-rotate-1 sm:-rotate-1.5",
    accentColor: "#d94e34",
    tapeColor: "bg-rose-200/50 dark:bg-rose-300/20",
    icon: "cap",
  },
];

export default function PersonalTrajectory() {
  return (
    <div data-journey className="relative space-y-6">
      {/* Chalk trail: down the left edge on small screens, centre gap on desktop. The walker (WalkerStage) follows it. */}
      <div
        data-trail
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 z-0 w-8 lg:left-1/2 lg:w-24 lg:-translate-x-1/2"
      >
        <svg viewBox="0 0 100 1000" preserveAspectRatio="none" className="h-full w-full overflow-visible text-[#d94e34]" fill="none">
          <path d={TRAIL} stroke="currentColor" strokeOpacity={0.4} strokeWidth={3} strokeDasharray="3 7" strokeLinecap="round" />
          <path
            data-trail-path
            d={TRAIL}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={5}
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
          />
        </svg>
        {/* Chalk stub left at the tip while the walker is away in a scene */}
        <div data-stub className="absolute h-0 w-0 opacity-0">
          <div className="-translate-x-1/2 -translate-y-1/2 -rotate-[25deg]">
            <div className="chalk-stub h-[3px] w-3 rounded-full bg-[#ece5d8]" />
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-6 pl-12 pt-3 lg:grid-cols-2 lg:pl-0 lg:gap-x-24 lg:gap-y-10">
        {CHAPTERS.map((ch, idx) => {
          const isCurrent = idx === CHAPTERS.length - 1;
          return (
            <React.Fragment key={ch.number}>
            {idx < SCENES.length && (
              <div
                data-scene={idx}
                style={{ "--r": idx + 1 } as React.CSSProperties}
                className={`hidden lg:block lg:[grid-row:var(--r)] ${idx % 2 ? "lg:col-start-1" : "lg:col-start-2"}`}
              >
                <ChapterScene idx={idx} />
              </div>
            )}
            <div
              style={{ "--r": idx + 1 } as React.CSSProperties}
              className={`relative group bg-[#fcfbf9] dark:bg-[#1a1d28] p-5 sm:p-6 rounded-2xl border-2 border-black/15 dark:border-white/15 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 lg:[grid-row:var(--r)] ${
                idx % 2 ? "lg:col-start-2" : "lg:col-start-1"
              } ${ch.rotation} ${isCurrent ? "ring-2 ring-[#d94e34]/30" : ""}`}
            >
              {/* Playful Masking Tape Strip */}
              <div
                aria-hidden="true"
                className={`absolute -top-3 left-8 w-20 h-5 ${ch.tapeColor} border-t border-b border-black/10 dark:border-white/10 -rotate-2 pointer-events-none backdrop-blur-xs select-none shadow-xs`}
              />

              {/* Top Tag & Period */}
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-black/10 dark:border-white/10">
                <span className="font-chalk text-base font-bold text-neutral-800 dark:text-[#ece5d8] flex items-center gap-1.5">
                  <Doodle name={ch.icon} className="w-7 h-7" />
                  <span>{ch.badge}</span>
                </span>
                <span className="font-handwritten text-sm text-neutral-500 dark:text-neutral-400 font-bold">
                  {ch.period}
                </span>
              </div>

              {/* Main Content */}
              <div className="pt-3 space-y-2">
                <h3 className="font-chalk text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white leading-tight">
                  {ch.title}
                </h3>

                <p className="font-handwritten text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                  <Doodle name="pin" className="w-4 h-4" /> {ch.location}
                </p>

                <p className="font-sans text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed pt-1">
                  {ch.blurb}
                </p>
              </div>

              {/* Playful Handwritten Asides in the Corner */}
              {ch.doodleNote && (
                <div className="pt-3 flex justify-end">
                  <span className="inline-block font-handwritten text-xs sm:text-sm font-bold text-[#d94e34] dark:text-[#ff7860] rotate-[-2deg]">
                    ~ {ch.doodleNote}
                  </span>
                </div>
              )}
            </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
