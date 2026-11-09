import React from "react";
import { accentOf, type Motif, type Show } from "@/lib/data/interests";

// Poster artwork for the downtime TV: small animated chalk doodles on a 100x140 card. Each show picks a motif
// (and an accent colour); one without a motif gets a generated poster from its title. A motif animates while
// its poster is `active` (focused on the TV), via the po-* classes in about-motion.css.

const CHALK = "#f4ede2";
const star = (x: number, y: number) => `M ${x},${y - 5} l 1.6,3.4 l 3.4,0.5 l -2.5,2.4 l 0.6,3.5 l -3.1,-1.7 l -3.1,1.7 l 0.6,-3.5 l -2.5,-2.4 l 3.4,-0.5 Z`;

type MotifProps = { accent: string };

const MOTIFS: Record<Motif, (p: MotifProps) => React.ReactElement> = {
  // House M.D.: a heartbeat that draws itself
  pulse: ({ accent }) => (
    <>
      <path className="po-draw" pathLength={1} d="M 8,76 H 30 L 38,46 L 50,108 L 60,64 L 66,80 H 92" stroke={accent} strokeWidth="3.2" />
      <path d="M 50,34 C 42,24 30,30 36,40 L 50,52 L 64,40 C 70,30 58,24 50,34 Z" strokeWidth="2" />
      <circle className="po-blink" cx="50" cy="124" r="3.4" fill={accent} stroke="none" />
    </>
  ),
  // Bleach: a blade and a slash that flashes
  sword: ({ accent }) => (
    <>
      <path d="M 24,104 L 76,30" strokeWidth="4" />
      <path d="M 14,96 L 34,112 M 24,104 L 16,120" />
      <path className="po-flash" d="M 16,56 C 34,28 66,26 86,48" stroke={accent} strokeWidth="3.6" />
    </>
  ),
  // Dragon Ball Z: the orb, its star and a flaring aura
  orb: ({ accent }) => (
    <>
      <circle cx="50" cy="70" r="24" fill={accent} fillOpacity={0.25} />
      <path d={star(50, 70)} fill={CHALK} stroke="none" />
      <g className="po-aura" stroke={accent}>
        <path d="M 24,104 C 16,86 30,82 26,64 C 40,74 34,90 42,100" />
        <path d="M 76,104 C 84,86 70,82 74,64 C 60,74 66,90 58,100" />
      </g>
    </>
  ),
  // Cowboy Bebop: a ship crossing a starfield
  ship: ({ accent }) => (
    <>
      <g className="po-fly">
        <path d="M 22,72 L 46,62 L 78,66 L 86,72 L 78,78 L 46,82 Z M 46,62 L 54,52 H 66 L 72,64" />
        <path d="M 6,68 H 18 M 2,76 H 14" stroke={accent} />
      </g>
      {[[20, 30], [80, 24], [68, 112], [28, 108]].map(([x, y], i) => (
        <circle key={i} className="po-blink" cx={x} cy={y} r="2" fill={CHALK} stroke="none" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </>
  ),
  // Fullmetal Alchemist: a transmutation circle, turning
  circle: ({ accent }) => (
    <g className="po-spin">
      <circle cx="50" cy="70" r="34" />
      <circle cx="50" cy="70" r="26" strokeOpacity={0.6} />
      <path d="M 50,40 L 76,85 H 24 Z M 50,100 L 24,55 H 76 Z" stroke={accent} />
    </g>
  ),
  // Hunter x Hunter: playing cards and a nen ring
  cards: ({ accent }) => (
    <>
      <g transform="rotate(-12 40 80)">
        <rect x="24" y="44" width="34" height="48" rx="4" />
        <path d="M 32,58 L 41,52 L 50,58" />
      </g>
      <g className="po-flip">
        <rect x="46" y="52" width="34" height="48" rx="4" fill={accent} fillOpacity={0.3} />
        <path d="M 63,66 L 69,76 L 63,86 L 57,76 Z" />
      </g>
      <circle className="po-ring" cx="62" cy="76" r="30" stroke={accent} />
    </>
  ),
  // Games: a gamepad whose buttons blink
  controller: ({ accent }) => (
    <>
      <path d="M 20,62 H 80 C 90,62 94,96 84,98 C 76,100 72,88 66,88 H 34 C 28,88 24,100 16,98 C 6,96 10,62 20,62 Z" />
      <path d="M 32,70 V 84 M 25,77 H 39" />
      <circle className="po-blink" cx="68" cy="72" r="3.4" fill={accent} stroke="none" />
      <circle className="po-blink" cx="77" cy="80" r="3.4" fill={accent} stroke="none" style={{ animationDelay: "0.4s" }} />
    </>
  ),
  // YouTube: a play button with a pulsing ring
  play: ({ accent }) => (
    <>
      <rect x="14" y="48" width="72" height="50" rx="14" fill={accent} fillOpacity={0.25} />
      <path d="M 44,62 L 62,73 L 44,84 Z" fill={CHALK} stroke="none" />
      <circle className="po-ring" cx="50" cy="73" r="38" stroke={accent} />
    </>
  ),
  // Movies: a clapperboard that claps
  film: ({ accent }) => (
    <>
      <rect x="18" y="66" width="64" height="44" rx="3" />
      <path d="M 28,84 H 72 M 28,96 H 56" strokeOpacity={0.7} />
      <g className="po-clap" stroke={accent}>
        <path d="M 18,66 L 24,48 H 82 V 66 Z M 32,66 L 38,48 M 48,66 L 54,48 M 64,66 L 70,48" />
      </g>
    </>
  ),
  // Space: a ringed planet with a moon orbiting it
  planet: ({ accent }) => (
    <>
      <circle cx="50" cy="70" r="20" fill={accent} fillOpacity={0.3} />
      <ellipse cx="50" cy="70" rx="38" ry="9" transform="rotate(-18 50 70)" stroke={accent} />
      <g className="po-orbit">
        <circle cx="50" cy="28" r="4" fill={CHALK} stroke="none" />
      </g>
      <circle className="po-blink" cx="20" cy="28" r="2" fill={CHALK} stroke="none" />
      <circle className="po-blink" cx="82" cy="112" r="2" fill={CHALK} stroke="none" style={{ animationDelay: "0.3s" }} />
    </>
  ),
};

/** A stable pattern from the title, for shows without a motif: nested arcs and an initial. */
function Generated({ title, accent }: { title: string; accent: string }) {
  const h = [...title].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <>
      <circle cx="50" cy="70" r={20 + (h % 14)} stroke={accent} strokeOpacity={0.7} />
      <circle cx="50" cy="70" r={32 + ((h >> 3) % 12)} strokeOpacity={0.4} />
      <path d={star(20 + (h % 30), 24 + ((h >> 4) % 20))} fill={CHALK} stroke="none" />
      <path d={star(60 + ((h >> 2) % 25), 100 + ((h >> 5) % 18))} fill={CHALK} stroke="none" />
      <text x="50" y="84" textAnchor="middle" fontSize="40" fill={CHALK} stroke="none" className="font-chalk">
        {title[0]?.toUpperCase()}
      </text>
    </>
  );
}

/** A show's poster. `active` (the focused tile, or the hero) switches its animation on. */
export default function Poster({ show, active = false, className = "" }: { show: Show; active?: boolean; className?: string }) {
  const accent = accentOf(show);
  const Art = show.motif ? MOTIFS[show.motif] : null;

  return (
    <svg
      viewBox="0 0 100 140"
      aria-hidden="true"
      data-active={active || undefined}
      className={`poster ${className}`}
      fill="none"
      stroke={CHALK}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="96" height="136" rx="10" fill={accent} fillOpacity={0.14} stroke={accent} strokeOpacity={0.55} />
      {Art ? <Art accent={accent} /> : <Generated title={show.title} accent={accent} />}
    </svg>
  );
}
