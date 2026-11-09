import React from "react";
import SceneFrame from "@/components/about/SceneFrame";
import { ISLANDS } from "@/components/about/walker/sceneConfig";
import type { Artist, Genre, Motif } from "@/lib/data/music";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;

// A sine trace for the electronic variant; one wavelength is 85 units so it can scroll seamlessly (scScroll)
const WAVE = Array.from({ length: 90 }, (_, i) => `${i ? "L" : "M"} ${i * 3},${(72 - 12 * Math.sin((2 * Math.PI * i * 3) / 85)).toFixed(1)}`).join(" ");

// Banner symbols, drawn around (0,0) and about 34 units across: one per Motif in lib/data/music.ts
const SPIRAL = Array.from({ length: 60 }, (_, i) => {
  const t = i * 0.35;
  const r = 1.5 + t * 1.4;
  return `${i ? "L" : "M"} ${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`;
}).join(" ");
const BURST = Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5;
  return `M ${(Math.cos(a) * 9).toFixed(1)},${(Math.sin(a) * 9).toFixed(1)} L ${(Math.cos(a) * 18).toFixed(1)},${(Math.sin(a) * 18).toFixed(1)}`;
}).join(" ");

const MOTIFS: Record<Motif, (accent: string) => React.ReactNode> = {
  crown: (accent) => (
    <g className="mt-bob">
      <path d="M -16,10 L -16,-6 L -8,2 L 0,-12 L 8,2 L 16,-6 L 16,10 Z" fill={`${accent}55`} />
      <path d="M -16,15 H 16" />
    </g>
  ),
  burst: (accent) => (
    <g className="mt-spin">
      <path d={BURST} strokeWidth="3" />
      <circle r="6" fill={`${accent}55`} />
    </g>
  ),
  eye: (accent) => (
    <>
      <path d="M -18,0 C -8,-13 8,-13 18,0 C 8,13 -8,13 -18,0 Z" />
      <g className="mt-spin">
        <path d={SPIRAL} transform="scale(0.4)" stroke={accent} />
      </g>
    </>
  ),
  ring: () => (
    <g className="mt-spin">
      <circle r="16" />
      <circle r="9" strokeDasharray="4 3" />
    </g>
  ),
  bolt: (accent) => <path className="sc-flash" d="M 5,-17 L -7,3 H 1 L -5,17 L 9,-5 H 1 Z" fill={accent} />,
  spiral: () => (
    <g className="mt-spin">
      <path d={SPIRAL} transform="scale(0.55)" />
    </g>
  ),
  mouse: (accent) => (
    <g className="mt-bob">
      <circle r="10" fill={`${accent}44`} />
      <circle cx="-11" cy="-10" r="7" />
      <circle cx="11" cy="-10" r="7" />
    </g>
  ),
};

/** The artist's banner, hung over the stage: their logo image if there is one, else a chalk symbol and the name */
function Banner({ artist }: { artist: Omit<Artist, "track"> }) {
  return (
    <g>
      <path d="M 190,12 H 296" strokeWidth="3" />
      <g className="banner-sway">
        <g className="banner-drop">
          <path d="M 198,14 H 288 V 88 L 243,76 L 198,88 Z" fill={`${artist.accent}33`} stroke={artist.accent} />
          {artist.logo ? (
            <image href={artist.logo} x="208" y="22" width="70" height="50" preserveAspectRatio="xMidYMid meet" className="[filter:brightness(0)] dark:[filter:brightness(0)_invert(1)]" />
          ) : (
            <>
              <g transform="translate(243,40)" stroke={artist.accent}>
                {artist.motif && MOTIFS[artist.motif](artist.accent)}
              </g>
              <text x="243" y="72" textAnchor="middle" fontSize="12" className="font-chalk" fill="currentColor" stroke="none">
                {artist.artist}
              </text>
            </>
          )}
        </g>
      </g>
    </g>
  );
}

/**
 * The music row's scene: a turntable on a table, speakers that pulse, equaliser bars and floating notes.
 * The two genres swap a few props with a crossfade: a guitar and lightning for rock, a synth and a waveform for
 * electronic. The selected artist hangs a banner over the stage and picks the centre-stage prop; the stickman
 * follows their pose (see the music island in sceneConfig).
 */
export default function MusicScene({ genre, artist }: { genre: Genre; artist: Omit<Artist, "track"> }) {
  return (
    <SceneFrame stations={ISLANDS[0].stations}>
      <path d="M 0,238 H 440" />
      <Banner key={artist.artist} artist={artist} />

      {/* Table with the turntable: spinning grooves, platter, tonearm */}
      <path d="M 30,206 H 190 M 40,206 V 238 M 180,206 V 238" />
      <path d="M 44,206 V 192 H 176 V 206" />
      <ellipse cx="100" cy="190" rx="40" ry="8" />
      <ellipse className="sc-vinyl" cx="100" cy="190" rx="26" ry="5.2" strokeDasharray="5 4" />
      <circle cx="100" cy="190" r="2.4" fill="currentColor" />
      <path d="M 158,174 L 122,188" />
      <circle cx="158" cy="174" r="3.4" fill="currentColor" />

      {/* Equaliser bars, bouncing to the beat */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          className="sc-eq"
          d={`M ${112 + i * 14},112 V 84`}
          stroke={["#d94e34", "#10b981", "#06b6d4"][i % 3]}
          strokeWidth="5"
          style={css({ "--i": i })}
        />
      ))}

      {/* Speakers: the cones pulse */}
      {[310, 366].map((x) => (
        <g key={x}>
          <path d={`M ${x},120 H ${x + 46} V 238 H ${x} Z`} />
          <circle cx={x + 23} cy="146" r="7" />
          <circle className="sc-cone" cx={x + 23} cy="198" r="15" />
          <circle className="sc-cone" cx={x + 23} cy="198" r="6" fill="currentColor" />
        </g>
      ))}

      {/* Notes drifting up from the speakers */}
      {[
        ["♪", 318],
        ["♫", 350],
        ["♩", 390],
      ].map(([note, x], i) => (
        <text key={note} className="sc-note font-chalk" x={x} y="110" fontSize="20" fill="#10b981" stroke="none" style={css({ "--i": i })}>
          {note}
        </text>
      ))}

      {/* The artist's centre-stage prop: a guitar, a mic stand or a synth */}
      <g className="sc-genre" data-on={artist.prop === "guitar" || undefined}>
        <ellipse cx="236" cy="214" rx="13" ry="17" />
        <circle cx="236" cy="214" r="4" />
        <path d="M 238,197 L 250,142 M 247,142 L 254,139" />
      </g>
      <g className="sc-genre" data-on={artist.prop === "mic" || undefined}>
        <path d="M 240,238 V 184 M 230,238 H 250" />
        <ellipse cx="240" cy="178" rx="5" ry="7" />
      </g>
      <g className="sc-genre" data-on={artist.prop === "synth" || undefined}>
        <path d="M 214,214 H 266 V 228 H 214 Z M 222,214 V 228 M 230,214 V 228 M 238,214 V 228 M 246,214 V 228 M 254,214 V 228 M 222,228 V 238 M 258,228 V 238" />
      </g>

      {/* Rock: lightning over the speakers */}
      <g className="sc-genre" data-on={genre === "rock" || undefined}>
        <path className="sc-flash" d="M 335,62 L 323,84 H 333 L 321,108" stroke="#f59e0b" strokeWidth="3" />
        <path className="sc-flash" d="M 397,56 L 387,74 H 395 L 385,96" stroke="#f59e0b" strokeWidth="3" style={css({ "--i": 1 })} />
      </g>

      {/* Electronic: a scrolling waveform and strobing stars */}
      <g className="sc-genre" data-on={genre === "electronic" || undefined}>
        <clipPath id="music-wave-clip">
          <rect x="300" y="40" width="130" height="64" />
        </clipPath>
        <g clipPath="url(#music-wave-clip)">
          <g transform="translate(300,0)">
            <g className="sc-scroll">
              <path d={WAVE} stroke="#06b6d4" strokeWidth="2.6" />
            </g>
          </g>
        </g>
        {[
          [212, 120],
          [268, 98],
          [420, 130],
        ].map(([x, y], i) => (
          <path key={i} className="sc-pins" d={`M ${x},${y - 6} V ${y + 6} M ${x - 6},${y} H ${x + 6}`} stroke="#f59e0b" style={css({ animationDelay: `${i * 0.3}s` })} />
        ))}
      </g>
    </SceneFrame>
  );
}
