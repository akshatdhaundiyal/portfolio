import React from "react";
import SceneFrame from "@/components/about/SceneFrame";
import { ISLANDS } from "@/components/about/walker/sceneConfig";
import type { Genre } from "@/lib/data/music";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;

// A sine trace for the electronic variant; one wavelength is 85 units so it can scroll seamlessly (scScroll)
const WAVE = Array.from({ length: 90 }, (_, i) => `${i ? "L" : "M"} ${i * 3},${(72 - 12 * Math.sin((2 * Math.PI * i * 3) / 85)).toFixed(1)}`).join(" ");

/**
 * The music row's scene: a turntable on a table, speakers that pulse, equaliser bars and floating notes.
 * The two genres swap a few props with a crossfade: a guitar and lightning for rock, a synth and a waveform for
 * electronic. He scratches at the table's right end (first station), then headbangs in front of the speakers.
 */
export default function MusicScene({ genre }: { genre: Genre }) {
  return (
    <SceneFrame stations={ISLANDS[0].stations}>
      <path d="M 0,238 H 440" />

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

      {/* Rock: a guitar leaning in the middle, lightning over the speakers */}
      <g className="sc-genre" data-on={genre === "rock" || undefined}>
        <ellipse cx="236" cy="214" rx="13" ry="17" />
        <circle cx="236" cy="214" r="4" />
        <path d="M 238,197 L 250,142 M 247,142 L 254,139" />
        <path className="sc-flash" d="M 335,62 L 323,84 H 333 L 321,108" stroke="#f59e0b" strokeWidth="3" />
        <path className="sc-flash" d="M 397,56 L 387,74 H 395 L 385,96" stroke="#f59e0b" strokeWidth="3" style={css({ "--i": 1 })} />
      </g>

      {/* Electronic: a synth, a scrolling waveform and strobing stars */}
      <g className="sc-genre" data-on={genre === "electronic" || undefined}>
        <path d="M 214,214 H 266 V 228 H 214 Z M 222,214 V 228 M 230,214 V 228 M 238,214 V 228 M 246,214 V 228 M 254,214 V 228 M 222,228 V 238 M 258,228 V 238" />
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
