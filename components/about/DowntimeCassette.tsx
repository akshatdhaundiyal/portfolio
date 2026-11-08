"use client";

import React, { useState } from "react";
import HandDrawnOvalSvg from "@/components/nav/HandDrawnOvalSvg";
import Doodle from "@/components/about/Doodle";
import { ExternalLink } from "lucide-react";

const ANIME_LIST = [
  { title: "Bleach", tag: "Bankai!", desc: "Soul Society arc, iconic drip, and legendary soundtracks." },
  { title: "Dragon Ball Z", tag: "Over 9000!", desc: "Pure childhood grit, Saiyan screams, and unmatched nostalgia." },
  { title: "Cowboy Bebop", tag: "Space Noir", desc: "Yoko Kanno's jazz score and cool bounty hunter philosophy." },
  { title: "Fullmetal Alchemist: Brotherhood", tag: "Equivalent Exchange", desc: "Probably the most flawless magic system & story in all of anime." },
  { title: "Hunter x Hunter", tag: "Nen Mindgames", desc: "Complex strategic battles and the psychological depth of Chimera Ant." },
];

const BOOKS_LIST = [
  {
    title: "The Three-Body Problem",
    author: "Cixin Liu",
    status: "CURRENTLY READING",
    rating: "★★★★★",
    blurb: "Interstellar dread, cosmic sociology, and what happens when humanity sends a message into the dark forest of space.",
  },
  {
    title: "Deception Point",
    author: "Dan Brown",
    status: "ALL-TIME THRILLER",
    rating: "★★★★★",
    blurb: "NASA meteorite discovery in the Arctic Circle entangled with brutal White House political warfare.",
  },
  {
    title: "Tribulations of Myriad Realms",
    author: "Eagle Eats The Chick",
    status: "GUILTY PLEASURE",
    rating: "★★★★★",
    blurb: "Binge-worthy translated Chinese web novel: scheming scholars, multi-realm battlefields, and endless progression.",
  },
];

export default function DowntimeCassette() {
  const [activeTab, setActiveTab] = useState<"screen" | "print">("screen");

  return (
    <div className="relative bg-[#fcfbf9] dark:bg-[#1a1d28] p-6 sm:p-8 rounded-3xl border-2 border-black/15 dark:border-white/15 shadow-xl space-y-6">
      {/* Tape swatch */}
      <div
        aria-hidden="true"
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-5 bg-purple-200/50 dark:bg-purple-300/20 border-t border-b border-black/10 dark:border-white/10 -rotate-1 pointer-events-none select-none shadow-xs"
      />

      {/* Header bar with Tab Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-dashed border-black/15 dark:border-white/15">
        <div>
          <h3 className="font-chalk text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-[#ece5d8] flex items-center gap-2">
            <span>Pop Culture &amp; Reading Diet</span>
            <Doodle name="book" className="w-7 h-7" />
          </h3>
          <span className="font-handwritten text-sm text-purple-600 dark:text-purple-400 font-bold block pt-0.5">
            (what occupies my brain when I&apos;m not studying or coding)
          </span>
        </div>

        {/* Playful Hand-Drawn Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("screen")}
            className={`relative px-4 py-1.5 font-chalk text-lg transition-transform active:scale-95 ${
              activeTab === "screen"
                ? "text-purple-600 dark:text-purple-400 font-bold"
                : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">On Screen <Doodle name="tv" className="w-5 h-5" /></span>
            {activeTab === "screen" && <HandDrawnOvalSvg variant="word" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("print")}
            className={`relative px-4 py-1.5 font-chalk text-lg transition-transform active:scale-95 ${
              activeTab === "print"
                ? "text-[#d94e34] dark:text-[#ff7860] font-bold"
                : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">In Print <Doodle name="book" className="w-5 h-5" /></span>
            {activeTab === "print" && <HandDrawnOvalSvg variant="word" />}
          </button>
        </div>
      </div>

      {/* On Screen Tab: House M.D. + Anime */}
      {activeTab === "screen" && (
        <div className="space-y-6">
          {/* House M.D. Feature Card */}
          <div className="relative p-5 sm:p-6 rounded-2xl border-2 border-purple-500/30 bg-purple-500/5 space-y-3 -rotate-1">
            <div className="flex items-center justify-between">
              <span className="font-chalk text-lg sm:text-xl font-bold text-purple-700 dark:text-purple-300 flex items-center gap-2">
                <span>House M.D.</span>
                <span className="text-xs font-handwritten px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-300">
                  All-time favorite show
                </span>
              </span>
              <span className="font-handwritten text-xs font-bold text-neutral-500 dark:text-neutral-400">
                (It&apos;s never lupus!)
              </span>
            </div>

            <p className="font-handwritten text-2xl sm:text-3xl text-[#d94e34] dark:text-[#ff7860] font-bold leading-tight">
              &ldquo;Everybody lies. The only variable is about what.&rdquo;
            </p>

            <p className="font-sans text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
              Obsessed with Gregory House&apos;s differential diagnosis process. The relentless stripping away of polite assumptions to uncover root causes is basically the ultimate engineering masterclass.
            </p>
          </div>

          {/* Anime Grid */}
          <div className="space-y-3">
            <span className="font-chalk text-lg font-bold text-neutral-800 dark:text-[#ece5d8] block">
              Anime Hall of Fame
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ANIME_LIST.map((anime) => (
                <div
                  key={anime.title}
                  className="p-4 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] transition space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-chalk text-lg font-bold text-neutral-900 dark:text-white">
                      {anime.title}
                    </span>
                  </div>
                  <span className="inline-block font-handwritten text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md">
                    {anime.tag}
                  </span>
                  <p className="font-sans text-xs text-neutral-600 dark:text-neutral-400 leading-snug pt-1">
                    {anime.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* In Print Tab: Books */}
      {activeTab === "print" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {BOOKS_LIST.map((book) => (
              <div
                key={book.title}
                className="p-5 rounded-2xl border-2 border-dashed border-black/15 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.02] flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-handwritten text-xs font-bold text-[#d94e34] dark:text-[#ff7860]">
                      {book.status}
                    </span>
                    <span className="font-chalk text-xs text-amber-500">
                      {book.rating}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-chalk text-xl font-bold text-neutral-900 dark:text-white leading-tight">
                      {book.title}
                    </h4>
                    <span className="font-handwritten text-sm text-neutral-500 dark:text-neutral-400">
                      by {book.author}
                    </span>
                  </div>

                  <p className="font-sans text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed pt-1">
                    {book.blurb}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Goodreads Profile Link */}
          <div className="flex items-center justify-between pt-3 font-chalk text-sm border-t border-dashed border-black/10 dark:border-white/10">
            <span className="font-handwritten text-base text-neutral-500">
              Want to see everything on my reading list?
            </span>
            <a
              href="https://www.goodreads.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-purple-600 dark:text-purple-400 hover:underline font-bold text-base"
            >
              <span>Goodreads Shelf ↗</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
