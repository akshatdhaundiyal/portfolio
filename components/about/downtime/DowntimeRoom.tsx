"use client";

import React, { useState } from "react";
import Bookshelf from "@/components/about/downtime/Bookshelf";
import TvScreen from "@/components/about/downtime/TvScreen";

/**
 * The downtime room: a tall bookshelf on the left, a couch in the middle and a TV on the right. On desktop he
 * lives here: he sits on the couch watching when you use the TV, and walks to the shelf to read when you open a
 * book (the island's data-station tells the walker which). On phones the TV and the shelf simply stack.
 */
export default function DowntimeRoom() {
  const [using, setUsing] = useState<"tv" | "shelf">("tv");

  return (
    <div data-island data-station={using === "tv" ? 0 : 1} className="space-y-4">
      <p className="font-handwritten text-base text-neutral-600 dark:text-neutral-400">
        <span className="font-chalk text-xl font-bold text-neutral-900 dark:text-[#ece5d8]">Pop Culture &amp; Reading Diet</span>{" "}
        (what occupies my brain when I&apos;m not studying or coding)
      </p>

      {/* Phones: TV first, then the shelf. Desktop: shelf | couch | TV standing on one floor */}
      <div className="relative flex flex-col gap-6 lg:grid lg:min-h-[480px] lg:grid-cols-[34%_20%_46%] lg:items-end lg:gap-0 lg:pb-3">
        <div className="order-2 lg:order-1">
          <Bookshelf onInteract={() => setUsing("shelf")} />
        </div>

        {/* Middle (desktop): a wall clock above the couch */}
        <div className="relative order-3 hidden h-full lg:order-2 lg:block">
          <svg viewBox="0 0 40 40" aria-hidden="true" className="absolute left-1/2 top-4 h-11 w-11 -translate-x-1/2 text-neutral-700 dark:text-[#ece5d8]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="20" cy="20" r="17" />
            <path className="clock-hr" d="M 20,20 V 11" />
            <path className="clock-min" d="M 20,20 V 6" />
          </svg>
          {/* Couch, facing the TV */}
          <svg viewBox="0 0 130 64" aria-hidden="true" className="absolute bottom-0 left-[54px] h-16 w-[130px] text-neutral-700 dark:text-[#ece5d8]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
            <path d="M 30,50 H 118 V 62 H 30 Z M 10,12 H 30 V 62 H 10 Z M 108,34 H 124 V 62 H 108 Z" className="fill-[#f6f4ee] dark:fill-[#121316]" />
          </svg>
        </div>

        {/* The TV on its console */}
        <div className="order-1 lg:order-3">
          <div className="rounded-xl border-[5px] border-neutral-800 bg-neutral-900 p-1.5 dark:border-[#ece5d8]/80">
            <TvScreen onInteract={() => setUsing("tv")} />
          </div>
          <div className="mx-auto h-3 w-14 border-x-2 border-neutral-800 dark:border-[#ece5d8]/80" />
          <div className="mx-auto hidden h-10 w-[88%] rounded-sm border-2 border-neutral-800 dark:border-[#ece5d8]/80 lg:block" />
        </div>

        {/* The floor */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden border-b-2 border-neutral-700/60 dark:border-[#ece5d8]/60 lg:block" />

        {/* Where he stands (desktop): on the couch (watching), and at the shelf (reading) */}
        <div data-stand="act" className="absolute bottom-3 left-[calc(34%+128px)] hidden h-0 w-0 lg:block" />
        <div data-stand="act2" className="absolute bottom-3 left-[calc(34%+22px)] hidden h-0 w-0 lg:block" />
      </div>
    </div>
  );
}
