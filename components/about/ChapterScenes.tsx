"use client";

import React from "react";
import SceneFrame from "@/components/about/SceneFrame";
import { SCENES } from "@/components/about/walker/sceneConfig";

// Looping chalk vignettes shown opposite each chapter card (desktop only). Viewbox is 440x280; the stand
// markers the walker uses come from walker/sceneConfig.ts (rendered by SceneFrame).

// Typed inline CSS custom properties, e.g. style={css({ "--i": 2 })}
const css = (v: Record<string, string | number>) => v as React.CSSProperties;

// Scope trace: sine growing into a square wave by adding odd harmonics (one wavelength = P px)
const P = 85;
const wave = (n: number) => {
  let d = "";
  for (let x = 0; x <= 170 + P; x += 3) {
    let s = 0;
    for (let k = 1; k < 2 * n; k += 2) s += Math.sin((2 * Math.PI * k * x) / P) / k;
    d += `${x ? "L" : "M"} ${x},${(120 - 30 * s).toFixed(1)} `;
  }
  return d;
};
const WAVES = [1, 2, 3, 6].map(wave);

// Solid page-background fill so scenery passing behind the truck is hidden
const TRUCK_FILL = "fill-[#f6f4ee] dark:fill-[#121316]";
const HILLS ="M 0,160 L 55,140 L 105,180 L 165,120 L 225,185 L 285,150 L 345,190 L 440,160";
const PINES =
  "M 24,238 L 32,210 L 40,238 Z M 150,238 L 160,206 L 170,238 Z M 262,238 L 270,212 L 278,238 Z M 372,238 L 382,204 L 392,238 Z";

function Sign({ label }: { label: string }) {
  return (
    <>
      <path d="M 70,238 V 168 M 100,168 H 52 L 40,178 L 52,188 H 100 Z" />
      <text x="72" y="182" textAnchor="middle" fontSize="9" fill="currentColor" stroke="none" className="font-chalk">
        {label}
      </text>
    </>
  );
}

// The truck drives left; scenery streams past it. `sc-travel` layers are slowed to a stop by the walker logic
// (data-mode on the scene wrapper: driving -> stopping -> parked), when the Delhi sign glides in.
function NomadScene() {
  return (
    <>
      <clipPath id="nomad-clip">
        <rect width="440" height="280" />
      </clipPath>
      <g clipPath="url(#nomad-clip)">
        {[18, 7].map((t, i) => (
          <g key={t} className="sc-travel sc-tile" style={{ "--t": `${t}s` } as React.CSSProperties}>
            {[-440, 0].map((x) => (
              <path key={x} d={i ? PINES : HILLS} transform={`translate(${x},0)`} strokeOpacity={i ? 0.5 : 0.35} />
            ))}
          </g>
        ))}
        <path d="M 0,238 H 440" />
        <path className="sc-travel sc-road" d="M -28,258 H 468" strokeDasharray="16 12" strokeOpacity={0.45} />

        {/* Clouds and birds keep drifting on their own */}
        <g className="sc-drift" style={{ "--t": "26s", "--x": "520px" } as React.CSSProperties}>
          <path d="M -70,52 C -70,42 -60,38 -52,42 C -48,32 -32,32 -28,42 C -18,42 -16,52 -24,52 Z" strokeOpacity={0.5} />
        </g>
        <g className="sc-drift" style={{ "--t": "17s", "--x": "520px", animationDelay: "-9s" } as React.CSSProperties}>
          <path d="M -30,86 q 6,-7 12,0 q 6,-7 12,0 M -4,100 q 5,-6 10,0 q 5,-6 10,0" strokeOpacity={0.7} />
        </g>

        {/* Roadside signs pass the truck one by one; Delhi is the one it stops at */}
        {["Haryana", "W. Bengal", "Maharashtra"].map((s, i) => (
          <g key={s} className="sc-travel sc-post" style={{ "--i": i } as React.CSSProperties}>
            <g transform="translate(-80,0)">
              <Sign label={s} />
            </g>
          </g>
        ))}
        <g className="sc-delhi">
          <Sign label="Delhi" />
        </g>

        {/* Army truck, bouncing along */}
        <g className="sc-bob">
          <path className={TRUCK_FILL} d="M 190,158 V 224 H 350 V 158 Z M 190,158 C 205,126 335,126 350,158" />
          <path className={TRUCK_FILL} d="M 190,224 H 135 V 200 L 155,172 H 190 M 183,178 H 160 L 146,198 H 183 Z" />
          <circle cx="137" cy="206" r="3" fill="currentColor" />
          {[165, 320].map((x) => (
            <g key={x}>
              <circle className={TRUCK_FILL} cx={x} cy="224" r="14" />
              <g className="sc-travel sc-wheel" style={{ transformOrigin: `${x}px 224px` }}>
                <path d={`M ${x},212 V 236 M ${x - 12},224 H ${x + 12}`} strokeWidth={1.4} />
              </g>
            </g>
          ))}
        </g>
        {[0, 0.8, 1.6].map((d) => (
          <circle key={d} cx="354" cy="200" r="4" className="sc-puff" style={{ "--d": `${d}s` } as React.CSSProperties} />
        ))}
      </g>
    </>
  );
}

function ScopeScene() {
  return (
    <>
      {/* Ground, coastal waves, swaying palm */}
      <path d="M 0,238 H 440" />
      <g className="sc-sea" strokeOpacity={0.45}>
        <path d="M -60,256 q 15,-8 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0" />
      </g>
      <path d="M 30,238 C 34,200 30,180 36,150" />
      <g className="sc-sway" style={{ transformOrigin: "36px 150px" }}>
        <path d="M 36,150 C 20,140 10,150 6,162 M 36,150 C 30,134 40,126 52,128 M 36,150 C 52,142 64,148 70,160" />
      </g>

      {/* Oscilloscope: body, screen, grid, clipped scrolling traces, knobs, legs */}
      <path d="M 64,52 H 266 V 214 H 64 Z M 76,64 H 254 V 176 H 76 Z M 76,120 H 254 M 165,64 V 176" strokeOpacity={0.9} />
      <path d="M 76,92 H 254 M 76,148 H 254 M 120,64 V 176 M 210,64 V 176" strokeOpacity={0.2} strokeWidth={1} />
      <path d="M 80,214 L 76,238 M 250,214 L 254,238" />
      <clipPath id="scope-clip">
        <rect x="76" y="66" width="178" height="108" />
      </clipPath>
      <g clipPath="url(#scope-clip)">
        <g transform="translate(80,0)">
          {WAVES.map((d, i) => (
            <g key={i} className="sc-wave" style={css({ "--i": i })}>
              <g className="sc-scroll">
                <path d={d} stroke="#06b6d4" strokeWidth={2.6} />
              </g>
            </g>
          ))}
        </g>
      </g>
      {[100, 150, 200].map((x) => (
        <g key={x}>
          <circle cx={x} cy="196" r="9" />
          <path d={`M ${x},196 L ${x},189`} className={x === 200 ? "sc-knob" : ""} style={{ transformOrigin: `${x}px 196px` }} />
        </g>
      ))}

      {/* Blinking microcontroller */}
      <path d="M 296,64 H 336 V 104 H 296 Z M 306,74 H 326 V 94 H 306 Z" />
      <g className="sc-pins">
        <path d="M 304,64 V 56 M 316,64 V 56 M 328,64 V 56 M 304,104 V 112 M 316,104 V 112 M 328,104 V 112 M 296,72 H 288 M 296,84 H 288 M 296,96 H 288 M 336,72 H 344 M 336,84 H 344 M 336,96 H 344" />
      </g>

      {/* Campus gate the walker comes through */}
      <path d="M 352,238 V 172 C 352,142 404,142 404,172 V 238" />
      <text x="378" y="168" textAnchor="middle" fontSize="13" fill="currentColor" stroke="none" className="font-chalk">
        MIT
      </text>
    </>
  );
}

const BARS = [20, 30, 26, 44, 54];

// Proportions follow the walker: hips sit about 16 units above the ground, so seats are ~12 high and desks ~32.
function DeskScene() {
  return (
    <>
      <path d="M 0,238 H 440" />

      {/* Chair, desk, keyboard and a steaming mug */}
      <path d="M 106,226 H 148 M 106,226 V 188 M 110,226 V 238 M 144,226 V 238" />
      <path d="M 140,206 H 390 M 150,206 V 238 M 380,206 V 238 M 160,206 V 202 H 205 V 206" />
      <path d="M 356,206 V 188 H 374 V 206 M 374,192 C 382,192 382,202 374,202" />
      {[0, 1].map((d) => (
        <circle key={d} cx="365" cy="180" r="3" className="sc-puff" style={css({ "--d": `${d}s` })} />
      ))}

      {/* Monitor with a chart that builds itself */}
      <path d="M 205,84 H 345 V 180 H 205 Z M 275,180 V 206 M 250,206 H 300" />
      <path d="M 218,164 H 332 M 218,164 V 104" strokeOpacity={0.6} />
      {BARS.map((h, i) => (
        <rect
          key={i}
          x={228 + 22 * i}
          y={164 - h}
          width="12"
          height={h}
          rx="2"
          className="sc-bar"
          style={css({ "--i": i })}
          stroke="#10b981"
          strokeWidth="1.8"
          fill="#10b981"
          fillOpacity={0.25}
        />
      ))}
      <path
        className="sc-trend"
        d="M 234,138 L 256,128 L 278,134 L 300,120 L 322,110 M 314,108 L 322,110 L 319,117"
        pathLength={1}
        stroke="#f59e0b"
        strokeWidth="2.4"
      />
    </>
  );
}

// EXL: he walks in from the right, works at the laptop, then presents the pipeline to a small audience (loops)
function ExlScene() {
  return (
    <>
      <path d="M 0,238 H 440" />

      {/* Presentation screen on a tripod: data -> model -> output, with a trend below */}
      <path d="M 55,56 H 215 V 150 H 55 Z M 135,150 V 170 M 135,170 L 118,238 M 135,170 L 152,238" />
      <path d="M 68,86 H 98 V 108 H 68 Z M 172,86 H 202 V 108 H 172 Z M 98,97 H 120 M 150,97 H 172 M 114,92 L 120,97 L 114,102 M 166,92 L 172,97 L 166,102" />
      <circle className="sc-pulse" cx="135" cy="97" r="12" stroke="#6366f1" strokeWidth="2.4" />
      {[0, 1].map((i) => (
        <g key={i}>
          <circle className="sc-flow" cx="100" cy="97" r="2.4" fill="#6366f1" stroke="none" style={css({ "--i": i })} />
          <circle className="sc-flow" cx="152" cy="97" r="2.4" fill="#6366f1" stroke="none" style={css({ "--i": i })} />
        </g>
      ))}
      <path className="sc-trend" d="M 70,136 L 95,126 L 120,131 L 150,116 L 195,104" pathLength={1} stroke="#f59e0b" strokeWidth="2.4" />

      {/* Audience, nodding along */}
      {[70, 100, 175, 203].map((x, i) => (
        <g key={x} className="sc-nod" style={css({ "--i": i })}>
          <circle cx={x} cy="216" r="5" />
          <path d={`M ${x - 10},238 C ${x - 10},224 ${x + 10},224 ${x + 10},238`} />
        </g>
      ))}

      {/* Work desk: laptop with code being typed, chair on the right */}
      <path d="M 348,226 H 383 M 383,226 V 190 M 352,226 V 238 M 379,226 V 238" />
      <path d="M 255,206 H 345 M 262,206 V 238 M 338,206 V 238" />
      <path d="M 280,174 H 322 V 204 H 280 Z M 272,206 H 330" />
      {[182, 190, 198].map((y, i) => (
        <path key={y} className="sc-code" d={`M 286,${y} H ${312 - i * 4}`} pathLength={1} stroke="#6366f1" strokeWidth="2" style={css({ "--i": i })} />
      ))}
    </>
  );
}

// Masters' Union: classroom desks, a front-of-room presentation, and a discussion circle (he visits all three)
function MastersScene() {
  return (
    <>
      <path d="M 0,238 H 440" />

      {/* Classroom: two chair-and-desk pairs; a classmate sits in the second */}
      {[0, 70].map((o) => (
        <g key={o}>
          <path d={`M ${14 + o},226 H ${42 + o} M ${14 + o},226 V 190 M ${18 + o},226 V 238 M ${38 + o},226 V 238`} />
          <path d={`M ${44 + o},206 H ${80 + o} M ${48 + o},206 V 238 M ${76 + o},206 V 238`} />
        </g>
      ))}
      <g className="sc-nod" style={css({ "--i": 1 })}>
        <circle cx="98" cy="203" r="5" />
        <path d="M 98,208 V 222 M 98,212 L 112,206" />
      </g>

      {/* Front of the room: lectern, and a screen comparing revenue with cost */}
      <path d="M 180,238 V 206 H 198 V 238" />
      <path d="M 230,64 H 330 V 150 H 230 Z M 280,150 L 268,238 M 280,150 L 292,238" />
      <path d="M 242,142 H 322 M 242,142 V 78" strokeOpacity={0.6} />
      <path className="sc-trend" d="M 246,132 L 318,96" pathLength={1} stroke="#f59e0b" strokeWidth="2.4" />
      <path d="M 246,104 L 318,116" stroke="#6366f1" strokeWidth="2.4" />
      <circle className="sc-pulse" cx="285" cy="110" r="5" stroke="#d94e34" strokeWidth="2.2" />

      {/* Discussion circle: two classmates trading speech bubbles around where he stands */}
      {[352, 410].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="200" r="5" />
          <path d={`M ${x},205 V 224 M ${x - 6},212 H ${x + 6} M ${x},224 L ${x - 5},238 M ${x},224 L ${x + 5},238`} />
          <g className="sc-bubble" style={css({ "--i": i, transformOrigin: `${x}px 190px` })}>
            <path d={`M ${x - 13},166 H ${x + 13} V 182 H ${x - 4} L ${x - 8},190 L ${x - 8},182 H ${x - 13} Z`} />
            <path d={`M ${x - 7},172 H ${x + 7} M ${x - 7},177 H ${x + 3}`} strokeWidth="1.6" />
          </g>
        </g>
      ))}
    </>
  );
}

const SCENE_ART = [NomadScene, ScopeScene, DeskScene, ExlScene, MastersScene];

export default function ChapterScene({ idx }: { idx: number }) {
  const Art = SCENE_ART[idx];
  const { cab, stations } = SCENES[idx];
  return (
    <SceneFrame cab={cab} stations={stations}>
      <Art />
    </SceneFrame>
  );
}
