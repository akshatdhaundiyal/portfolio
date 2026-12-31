import React from "react";
import HandDrawnOvalSvg from "@/components/nav/HandDrawnOvalSvg";
import Doodle from "@/components/about/Doodle";
import RunScene, { RouteSketch } from "@/components/about/RunScene";
import type { PinnedStravaActivity } from "@/lib/settings";
import type { RunRoute } from "@/lib/data/run";

const pace = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const STATS = (a: PinnedStravaActivity, r: RunRoute) => [
  { label: "DISTANCE", value: a.distance },
  { label: "AVG PACE", value: a.pace },
  { label: "MOVING TIME", value: a.duration },
  { label: "CLIMBED", value: `+${r.elevationGain} m` },
];

/**
 * The Strava row, as two grid cells for the page's two-column grid: the route scene on the left (desktop,
 * where he runs the route) and the stats card on the right. Rows alternate like the journey, so the card sits
 * on the right here. Phones get the card alone, with a small static sketch of the route.
 */
export default function StravaRow({ activity, route }: { activity: PinnedStravaActivity; route: RunRoute }) {
  const fastest = Math.min(...route.splits);
  const slowest = Math.max(...route.splits);
  const long = route.splits.length > 10;

  return (
    <>
      {/* The scene (desktop): an island the walker jumps into, then runs the route */}
      <div data-island className="hidden self-center lg:block lg:[grid-row:2] lg:col-start-1">
        <RunScene route={route} />
      </div>

      <div className="relative space-y-5 rounded-3xl border-2 border-black/15 bg-[#fcfbf9] p-5 shadow-xl dark:border-white/15 dark:bg-[#1a1d28] sm:p-7 lg:rotate-1 lg:[grid-row:2] lg:col-start-2">
        {/* Tape swatch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 right-10 h-5 w-24 select-none border-y border-black/10 bg-orange-200/50 shadow-xs dark:border-white/10 dark:bg-orange-300/20 lg:-rotate-2"
        />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-black/15 pb-3 dark:border-white/15">
          <div>
            <h3 className="flex items-center gap-2 font-chalk text-2xl font-bold text-neutral-900 dark:text-[#ece5d8] sm:text-3xl">
              <span>Out of the chair &amp; moving</span>
              <Doodle name="runner" className="h-7 w-7 text-orange-500" />
            </h3>
            <span className="block pt-0.5 font-handwritten text-sm font-bold text-orange-600 dark:text-orange-400">
              (running so I can eat more without guilt)
            </span>
          </div>
          {activity.stravaUrl && (
            <a
              href={activity.stravaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative px-3.5 py-1 font-chalk text-sm font-bold text-orange-600 transition-transform hover:scale-105 dark:text-orange-400"
            >
              <span>See it on Strava</span>
              <HandDrawnOvalSvg variant="word" />
            </a>
          )}
        </div>

        {/* Which run this is, and (phones only) a small sketch of its route */}
        <div className="font-handwritten text-sm text-neutral-500 dark:text-neutral-400">
          <span className="font-bold text-neutral-700 dark:text-neutral-300">{activity.title}</span> · {activity.date}
        </div>
        <RouteSketch route={route} className="mx-auto h-24 w-full max-w-xs text-neutral-700 dark:text-[#ece5d8] lg:hidden" />

        {/* Stats, written straight onto the card */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {STATS(activity, route).map((s) => (
            <div key={s.label} className="border-b border-dashed border-black/10 pb-2 dark:border-white/10">
              <span className="block font-handwritten text-xs font-bold text-neutral-500 dark:text-neutral-400">{s.label}</span>
              <span className="block font-chalk text-2xl font-bold text-neutral-900 dark:text-white sm:text-3xl">{s.value}</span>
            </div>
          ))}
        </div>

        {/* Pace per kilometre: the fastest km is the tallest bar. A long run only names its fastest, and every fifth km */}
        <div>
          <span className="block font-handwritten text-xs font-bold text-neutral-500 dark:text-neutral-400">PACE PER KM</span>
          <div className={`mt-1 flex items-end ${long ? "gap-[3px]" : "gap-2"}`}>
            {route.splits.map((seconds, i) => {
              const tall = 30 + (70 * (slowest - seconds)) / (slowest - fastest || 1);
              const best = seconds === fastest;
              return (
                <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                  <span className="h-4 whitespace-nowrap font-chalk text-xs font-bold text-neutral-800 dark:text-[#ece5d8]">{(!long || best) && pace(seconds)}</span>
                  <div className={`w-full rounded-t-md ${best ? "bg-emerald-500" : "bg-orange-500/70"}`} style={{ height: `${tall * 0.6}px` }} />
                  <span className="h-4 whitespace-nowrap font-handwritten text-[10px] text-neutral-500">{long ? (i + 1) % 5 === 0 && i + 1 : `km ${i + 1}`}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footnote: a rolling wheel and a rally */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-black/10 pt-3 font-handwritten text-sm text-neutral-600 dark:border-white/10 dark:text-neutral-400 sm:text-base">
          <span className="flex items-center gap-1.5">
            <span className="anim-bike inline-block">
              <Doodle name="bike" className="h-6 w-6" />
            </span>
            <span>Weekend road &amp; trail cycling</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="anim-shuttle inline-block">
              <Doodle name="shuttle" className="h-6 w-6" />
            </span>
            <span>Badminton court smashes</span>
          </span>
        </div>
      </div>
    </>
  );
}
