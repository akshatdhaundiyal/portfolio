"use client";

import React, { useState } from "react";
import Bookshelf, { Sketch } from "@/components/about/downtime/Bookshelf";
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
          {/* A rug, then the couch facing the TV, with a pillow */}
          <Sketch vw={170} vh={10} shapes={[{ rect: [2, 2, 166, 6] }]} stroke="#d94e34" seed={21} className="absolute -bottom-1 left-4 h-2.5 w-[170px]" />
          <Sketch
            vw={130}
            vh={64}
            shapes={[{ path: "M 30,48 H 118 V 62 H 30 Z" }, { path: "M 10,12 H 30 V 62 H 10 Z" }, { path: "M 108,32 H 124 V 62 H 108 Z" }, { line: [74, 48, 74, 62] }]}
            fill="#6366f188"
            seed={31}
            boil
            className="absolute bottom-0 left-[54px] h-16 w-[130px] text-neutral-700 dark:text-[#ece5d8]"
          />
          <Sketch vw={26} vh={26} shapes={[{ path: "M 4,22 L 8,4 H 22 L 20,22 Z" }]} stroke="#eab308" fill="#eab30888" seed={41} className="absolute bottom-3 left-[96px] h-6 w-6" />
        </div>

        {/* The TV on its console */}
        <div className="order-1 lg:order-3">
          <div className="rounded-xl border-[5px] border-neutral-800 bg-neutral-900 p-1.5 dark:border-[#ece5d8]/80">
            <TvScreen onInteract={() => setUsing("tv")} />
          </div>
          <div className="mx-auto h-3 w-14 border-x-2 border-neutral-800 dark:border-[#ece5d8]/80" />
          <div className="relative mx-auto hidden h-10 w-[88%] text-neutral-800 dark:text-[#ece5d8]/80 lg:block">
            <Sketch vw={100} vh={40} shapes={[{ rect: [1, 1, 98, 38] }, { line: [30, 1, 30, 39] }, { line: [60, 1, 60, 39] }]} seed={51} stretch boil className="absolute inset-0 h-full w-full" />
          </div>
        </div>

        {/* The floor */}
        <Sketch vw={100} vh={6} shapes={[{ line: [0, 3, 100, 3] }]} seed={61} stretch className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1.5 w-full text-neutral-700/70 dark:text-[#ece5d8]/70 lg:block" />

        {/* Where he stands (desktop): on the couch (watching), and at the shelf (reading) */}
        <div data-stand="act" className="absolute bottom-3 left-[calc(34%+128px)] hidden h-0 w-0 lg:block" />
        <div data-stand="act2" className="absolute bottom-3 left-[calc(34%+22px)] hidden h-0 w-0 lg:block" />
      </div>
    </div>
  );
}
