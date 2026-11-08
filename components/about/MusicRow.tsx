"use client";

import React, { useEffect, useState } from "react";
import HandDrawnOvalSvg from "@/components/nav/HandDrawnOvalSvg";
import Doodle from "@/components/about/Doodle";
import MusicScene, { type Genre } from "@/components/about/MusicScene";
import { ExternalLink } from "lucide-react";

interface NowPlaying {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  songUrl?: string;
  fallback: boolean;
}

const ROTATIONS: Record<Genre, { label: string; headline: string; items: { artist: string; track: string; note: string }[] }> = {
  rock: {
    label: "Heavy Rock & Riffs",
    headline: "Royal Blood & Linkin Park on repeat",
    items: [
      { artist: "Royal Blood", track: "Figure It Out / Typhoons", note: "pure bass fuzz & heavy riffs" },
      { artist: "Linkin Park", track: "Papercut / Given Up", note: "teenage angst that never gets old" },
      { artist: "Tool", track: "Schism / Lateralus / 46 & 2", note: "polyrhythms that break your brain" },
      { artist: "Audioslave", track: "Cochise / Like a Stone", note: "Chris Cornell's unmatched vocal power" },
    ],
  },
  electronic: {
    label: "Midtempo & Dubstep",
    headline: "Rezz & Skrillex bass odyssey",
    items: [
      { artist: "Skrillex", track: "Bangarang / Rumble / Quest For Fire", note: "dubstep pioneer & modern sonic wizard" },
      { artist: "Rezz", track: "Someone Else / Orbit / Spiral", note: "hypnotic, dark midtempo wobble" },
      { artist: "deadmau5", track: "Strobe / Ghosts 'n' Stuff", note: "timeless progressive synths" },
    ],
  },
};

const POLL_MS = 60_000;

/**
 * The music row, as two grid cells for the page's two-column grid: the setlist card on the left and the
 * music scene on the right (desktop). The scene follows the genre tab. The live Spotify track (if the API is
 * configured) sits on top of the curated rotation, which is what shows otherwise.
 */
export default function MusicRow() {
  const [genre, setGenre] = useState<Genre>("rock");
  const [now, setNow] = useState<NowPlaying>({ isPlaying: false, fallback: true });

  // Poll the now-playing endpoint, but only while the tab is visible
  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      const res = await fetch("/api/spotify/now-playing").catch(() => null);
      if (res?.ok && alive) setNow(await res.json());
    };
    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const rotation = ROTATIONS[genre];
  const live = now.isPlaying && now.title;

  return (
    <>
      <div className="relative space-y-5 rounded-3xl border-2 border-black/15 bg-[#fcfbf9] p-5 shadow-xl dark:border-white/15 dark:bg-[#1a1d28] sm:p-7 lg:-rotate-1 lg:[grid-row:1] lg:col-start-1">
        {/* Tape swatch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-10 h-5 w-24 select-none border-y border-black/10 bg-emerald-200/50 shadow-xs dark:border-white/10 dark:bg-emerald-300/20 lg:rotate-1"
        />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-black/15 pb-3 dark:border-white/15">
          <div>
            <h3 className="flex items-center gap-2 font-chalk text-2xl font-bold text-neutral-900 dark:text-[#ece5d8] sm:text-3xl">
              <span>What&apos;s in my headphones?</span>
              <Doodle name="headphones" className="h-7 w-7" />
            </h3>
            <span className="block pt-0.5 font-handwritten text-sm font-bold text-[#d94e34] dark:text-[#ff7860]">
              (warning: high volume rock &amp; heavy bass)
            </span>
          </div>
          {/* Small equaliser, so phones (which have no scene) still get some movement */}
          <div aria-hidden="true" className="flex h-8 items-end gap-1 lg:hidden">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="sc-eq-bar w-1 rounded-full bg-[#d94e34]" style={{ "--i": i } as React.CSSProperties} />
            ))}
          </div>
        </div>

        {/* Now playing: live from Spotify when available, otherwise the curated line */}
        <div className="font-handwritten text-sm">
          {live ? (
            <a href={now.songUrl} target="_blank" rel="noopener noreferrer" className="group block">
              <span className="block text-xs font-bold text-emerald-600 dark:text-emerald-400">✦ spinning live on Spotify</span>
              <span className="block font-chalk text-xl font-bold leading-tight text-neutral-900 group-hover:underline dark:text-white">
                {now.title}
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">by {now.artist}</span>
            </a>
          ) : (
            <>
              <span className="block text-xs font-bold text-[#d94e34] dark:text-[#ff7860]">✦ curated high-gain heavy rotation</span>
              <span className="block font-chalk text-xl font-bold leading-tight text-neutral-900 dark:text-white">{rotation.headline}</span>
            </>
          )}
        </div>

        {/* Genre tabs: ovals drawn round the chosen one; the scene changes with them */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {(Object.keys(ROTATIONS) as Genre[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenre(g)}
              aria-pressed={genre === g}
              className={`relative px-2 py-1.5 font-chalk text-base transition-transform active:scale-95 sm:px-4 sm:text-lg ${
                genre === g
                  ? g === "rock"
                    ? "font-bold text-[#d94e34] dark:text-[#ff7860]"
                    : "font-bold text-cyan-600 dark:text-cyan-400"
                  : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              <span>{ROTATIONS[g].label}</span>
              {genre === g && <HandDrawnOvalSvg variant="word" />}
            </button>
          ))}
        </div>

        {/* Setlist: written line by line each time the genre changes */}
        <ul key={genre} className="space-y-2.5">
          {rotation.items.map((item, i) => (
            <li
              key={item.artist}
              style={{ "--d": `${i * 0.12}s` } as React.CSSProperties}
              className="hero-rise border-b border-dashed border-black/10 pb-2.5 last:border-0 dark:border-white/10"
            >
              <span className="block font-chalk text-lg font-bold text-neutral-900 dark:text-white">{item.artist}</span>
              <span className="block font-sans text-xs font-medium text-neutral-700 dark:text-neutral-300">{item.track}</span>
              <span className="block pt-0.5 font-handwritten text-xs text-neutral-500 dark:text-neutral-400">~ {item.note}</span>
            </li>
          ))}
        </ul>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-black/10 pt-3 font-chalk text-sm text-neutral-600 dark:border-white/10 dark:text-neutral-400">
          <span className="font-handwritten text-base text-neutral-500">Listen to my full playlists:</span>
          <div className="flex items-center gap-4">
            <a
              href="https://open.spotify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              <span>Spotify</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <span>•</span>
            <a
              href="https://music.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline dark:text-rose-400"
            >
              <span>YouTube Music</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* The scene (desktop): an island the walker jumps into */}
      <div data-island className="hidden self-center lg:block lg:[grid-row:1] lg:col-start-2">
        <MusicScene genre={genre} />
      </div>
    </>
  );
}
