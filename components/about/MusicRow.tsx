"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import HandDrawnOvalSvg from "@/components/nav/HandDrawnOvalSvg";
import Doodle from "@/components/about/Doodle";
import MusicScene from "@/components/about/MusicScene";
import { ISLANDS } from "@/components/about/walker/sceneConfig";
import { Sketch } from "@/components/about/downtime/Bookshelf";
import { ExternalLink } from "lucide-react";
import { PLAYLISTS, songsOf, type Genre } from "@/lib/data/music";

interface NowPlaying {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  songUrl?: string;
  fallback: boolean;
}

const POLL_MS = 60_000;
const IDLE_MS = 6000; // the idle demo moves to the next song on this often
const PAUSE_AFTER_TOUCH_MS = 15000;
const BARS = 16;
const GENRES = Object.keys(PLAYLISTS) as Genre[];
// Transport buttons: 20x20 icons
const TRANSPORT = {
  prev: "M 5,4 V 16 M 16,4 L 8,10 L 16,16 Z",
  play: "M 6,4 L 16,10 L 6,16 Z",
  pause: "M 7,4 V 16 M 13,4 V 16",
  next: "M 15,4 V 16 M 4,4 L 12,10 L 4,16 Z",
  stop: "M 5,5 H 15 V 15 H 5 Z",
};

/** The LCD's elapsed time: counts while playing, restarts with its `key` */
function Elapsed({ playing }: { playing: boolean }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [playing]);
  return <span className="font-mono text-2xl font-bold tabular-nums">{`${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`}</span>;
}

/**
 * The music row, as two grid cells for the page's two-column grid: a chalk-drawn Winamp-style player on the
 * left and the music scene on the right (desktop). The playlist holds the artists and songs from
 * lib/data/music.ts; nothing plays, the play button just starts and freezes the display. The scene follows the
 * genre tab and the selected artist hangs a banner and sets the stickman's pose. Left alone it plays through
 * the playlist, like the TV in the downtime room. The live Spotify track (if the API is configured) sits on top of the curated rotation.
 */
export default function MusicRow() {
  const [genre, setGenre] = useState<Genre>("rock");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [stops, setStops] = useState(0); // restarts the timer on stop
  const [now, setNow] = useState<NowPlaying>({ isPlaying: false, fallback: true });
  const lastTouch = useRef(0);
  const playerRef = useRef<HTMLDivElement>(null);
  const onScreen = useInView(playerRef, { margin: "0px" });
  const reduceMotion = useReducedMotion();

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

  const songs = songsOf(genre);
  const song = songs[index];
  const live = now.isPlaying && now.title;
  const select = (i: number) => {
    lastTouch.current = Date.now();
    setIndex((i + songs.length) % songs.length);
    setStops((n) => n + 1);
    setPlaying(true);
  };

  // Idle demo: play on to the next song while on screen, unpaused and untouched
  useEffect(() => {
    if (!onScreen || !playing || reduceMotion) return;
    const timer = setInterval(() => {
      if (Date.now() - lastTouch.current < PAUSE_AFTER_TOUCH_MS) return;
      setIndex((i) => (i + 1) % songs.length);
      setStops((n) => n + 1);
    }, IDLE_MS);
    return () => clearInterval(timer);
  }, [onScreen, playing, reduceMotion, songs.length]);
  const marquee = `${song.artist} – ${song.title}   ***   `;

  return (
    <>
      <div ref={playerRef} className="relative space-y-3 p-5 text-neutral-800 dark:text-[#ece5d8] sm:p-6 lg:[grid-row:1] lg:col-start-1" data-paused={!playing || undefined}>
        <Sketch vw={100} vh={100} shapes={[{ rect: [1, 1, 98, 98] }]} seed={71} stretch boil className="pointer-events-none absolute inset-0 h-full w-full text-neutral-700/80 dark:text-[#ece5d8]/70" />

        {/* Title bar */}
        <div className="relative flex items-center justify-between gap-3 rounded-md bg-neutral-800 px-3 py-1.5 text-[#f4ede2] dark:bg-black/50">
          <h3 className="flex items-center gap-2 font-chalk text-lg font-bold sm:text-xl">
            <span>What&apos;s in my headphones?</span>
            <Doodle name="headphones" className="h-5 w-5" />
          </h3>
          <span aria-hidden="true" className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2.5 w-2.5 border border-[#f4ede2]/70" />
            ))}
          </span>
        </div>
        <span className="relative block font-handwritten text-sm font-bold text-[#d94e34] dark:text-[#ff7860]">(warning: high volume rock &amp; heavy bass)</span>

        {/* Live from Spotify when available */}
        {live && (
          <a href={now.songUrl} target="_blank" rel="noopener noreferrer" className="group relative block font-handwritten text-sm">
            <span className="block text-xs font-bold text-emerald-600 dark:text-emerald-400">✦ spinning live on Spotify</span>
            <span className="block font-chalk text-lg font-bold leading-tight group-hover:underline">{now.title}</span>
            <span className="text-neutral-500 dark:text-neutral-400">by {now.artist}</span>
          </a>
        )}

        {/* LCD: time, scrolling song, spectrum */}
        <div className="relative space-y-2 rounded-md bg-[#0b0c12] p-3 text-emerald-400">
          <div className="flex items-center gap-3">
            <Elapsed key={stops} playing={playing} />
            <div className="min-w-0 flex-1 overflow-hidden whitespace-nowrap font-mono text-sm" aria-live="off">
              <div className="lcd-marquee inline-flex">
                <span>{marquee}</span>
                <span aria-hidden="true">{marquee}</span>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="flex h-10 items-end gap-[3px]">
            {Array.from({ length: BARS }, (_, i) => (
              <span key={i} className="sc-eq-bar flex-1 rounded-t-sm" style={{ "--i": i, background: i < BARS * 0.6 ? "#34d399" : i < BARS * 0.85 ? "#facc15" : "#ef4444" } as React.CSSProperties} />
            ))}
          </div>
        </div>
        <span className="relative block font-handwritten text-sm text-neutral-500 dark:text-neutral-400">~ {song.note}</span>

        {/* Transport */}
        <div className="relative flex items-center gap-2">
          {(
            [
              ["prev", () => select(index - 1)],
              [playing ? "pause" : "play", () => setPlaying((p) => !p)],
              ["next", () => select(index + 1)],
              ["stop", () => {
                setPlaying(false);
                setStops((n) => n + 1);
              }],
            ] as const
          ).map(([icon, onClick]) => (
            <button key={icon} type="button" onClick={onClick} aria-label={icon} className="rounded border-2 border-current px-2 py-1 transition-transform hover:text-[#d94e34] active:scale-90 dark:hover:text-[#ff7860]">
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={TRANSPORT[icon]} />
              </svg>
            </button>
          ))}
        </div>

        {/* Playlist: numbered, one row per song */}
        <ol key={genre} className="relative max-h-56 overflow-y-auto rounded-md border-2 border-dashed border-current/30 bg-black/5 p-1 dark:bg-white/5">
          {songs.map((s, i) => (
            <li key={`${s.artist}-${s.title}`} style={{ "--d": `${i * 0.05}s` } as React.CSSProperties} className="hero-rise">
              <button
                type="button"
                onClick={() => select(i)}
                aria-current={i === index || undefined}
                className={`flex w-full items-baseline gap-2 rounded px-2 py-1 text-left font-mono text-xs ${i === index ? "bg-emerald-500/20 font-bold text-emerald-700 dark:text-emerald-300" : "hover:bg-black/5 dark:hover:bg-white/10"}`}
              >
                <span className="w-5 shrink-0 tabular-nums">{i + 1}.</span>
                <span className="truncate">
                  {s.artist} – {s.title}
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* Playlist tabs: ovals drawn round the chosen one; the scene changes with them */}
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2">
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                lastTouch.current = Date.now();
                setGenre(g);
                setIndex(0);
                setStops((n) => n + 1);
              }}
              aria-pressed={genre === g}
              className={`relative px-2 py-1.5 font-chalk text-base transition-transform active:scale-95 sm:px-4 sm:text-lg ${
                genre === g ? (g === "rock" ? "font-bold text-[#d94e34] dark:text-[#ff7860]" : "font-bold text-cyan-600 dark:text-cyan-400") : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              <span>{PLAYLISTS[g].label}</span>
              {genre === g && <HandDrawnOvalSvg variant="word" />}
            </button>
          ))}
        </div>

        {/* Links */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-current/20 pt-3 font-chalk text-sm text-neutral-600 dark:text-neutral-400">
          <span className="font-handwritten text-base text-neutral-500">Listen to my full playlists:</span>
          <div className="flex items-center gap-4">
            <a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline dark:text-emerald-400">
              <span>Spotify</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <span>•</span>
            <a href="https://music.youtube.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline dark:text-rose-400">
              <span>YouTube Music</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* The scene (desktop): an island the walker jumps into */}
      <div data-island data-station={ISLANDS[0].stations.findIndex((s) => s.pose === song.pose)} className="hidden self-center lg:block lg:[grid-row:1] lg:col-start-2">
        <MusicScene genre={genre} artist={song} />
      </div>
    </>
  );
}
