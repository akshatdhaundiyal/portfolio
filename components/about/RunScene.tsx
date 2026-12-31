import React from "react";
import SceneFrame from "@/components/about/SceneFrame";
import type { RunRoute } from "@/lib/data/run";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;

type Box = { x: number; y: number; w: number; h: number };
type P = [number, number];

// Fit the normalised route into a box (keeping its aspect), smooth it, and find where each kilometre falls
function layout(route: RunRoute, box: Box) {
  const w = Math.min(box.w, box.h * route.aspect);
  const h = w / route.aspect;
  const ox = box.x + (box.w - w) / 2;
  const oy = box.y + (box.h - h) / 2;
  const pts: P[] = route.points.map(([x, y]) => [ox + x * w, oy + y * h]);

  // Catmull-Rom through the points, as cubic curves
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }

  // Kilometre markers at the right fraction of the way along the polyline: every one, or every fifth on a long run
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const every = route.distanceKm > 10 ? 5 : 1;
  const kms = Array.from({ length: Math.floor(route.distanceKm / every) }, (_, k) => {
    const km = (k + 1) * every;
    let target = (km / route.distanceKm) * total;
    let i = 0;
    while (i < lens.length - 1 && target > lens[i]) target -= lens[i++];
    const f = lens[i] ? target / lens[i] : 0;
    return { km, x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f };
  });

  return { pts, d, kms, start: pts[0], finish: pts[pts.length - 1] };
}

/** Elevation as a line and a faint fill under it, across a box (low at the bottom). */
function profile(elevation: number[], box: Box) {
  const lo = Math.min(...elevation);
  const hi = Math.max(...elevation);
  const xy = elevation.map((e, i) => [box.x + (box.w * i) / (elevation.length - 1), box.y + box.h - ((e - lo) / (hi - lo || 1)) * box.h] as P);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return { line, area: `${line} L ${box.x + box.w},${box.y + box.h} L ${box.x},${box.y + box.h} Z`, lo, hi };
}

/**
 * The Strava row's scene: the route drawn on a chalk map, kilometre markers, start and finish, and the
 * elevation profile. The route path is marked data-route: the walker follows it from start to finish.
 */
export default function RunScene({ route }: { route: RunRoute }) {
  const map = layout(route, { x: 24, y: 10, w: 392, h: 168 });
  const prof = profile(route.elevation, { x: 24, y: 206, w: 392, h: 36 });

  return (
    <SceneFrame stations={[]}>
      {/* Faint full route underneath, then the route itself drawn in once the scene is on screen */}
      <path d={map.d} strokeOpacity={0.18} strokeWidth={6} />
      <path data-route className="sc-route" d={map.d} pathLength={1} stroke="#f97316" strokeWidth={3.4} />

      {/* Kilometre markers */}
      {map.kms.map((k, i) => (
        <g key={k.km} className="sc-km" style={css({ "--i": i + 1 })}>
          <circle cx={k.x} cy={k.y} r="9" fill="#1a1d28" stroke="#f97316" strokeWidth="2" className="fill-[#fcfbf9] dark:fill-[#1a1d28]" />
          <text x={k.x} y={k.y + 3.6} textAnchor="middle" fontSize="10" fill="currentColor" stroke="none" className="font-chalk">
            {k.km}
          </text>
        </g>
      ))}

      {/* Start: a pulsing dot. Finish: a little flag */}
      <circle className="sc-pulse" cx={map.start[0]} cy={map.start[1]} r="6" stroke="#10b981" strokeWidth="2.4" />
      <circle cx={map.start[0]} cy={map.start[1]} r="2.6" fill="#10b981" stroke="none" />
      <text x={map.start[0] - 10} y={map.start[1] - 9} textAnchor="end" fontSize="11" fill="currentColor" stroke="none" className="font-handwritten">
        start
      </text>
      <g transform={`translate(${map.finish[0]},${map.finish[1]})`}>
        <path d="M 0,0 V -20" />
        <path className="sc-flag" d="M 0,-20 L 14,-16 L 0,-11 Z" fill="#d94e34" stroke="none" />
      </g>
      <text x={map.finish[0] + 4} y={map.finish[1] + 17} fontSize="11" fill="currentColor" stroke="none" className="font-handwritten">
        finish
      </text>

      {/* Elevation profile */}
      <path className="sc-profile" d={prof.line} pathLength={1} stroke="#10b981" strokeWidth="2.4" />
      <path d={prof.area} fill="#10b981" fillOpacity={0.12} stroke="none" />
      <path d={`M 24,${206 + 36} H 416`} strokeOpacity={0.4} strokeWidth="1.4" />
      <text x="24" y="200" fontSize="11" fill="currentColor" stroke="none" className="font-handwritten">
        elevation · +{route.elevationGain} m
      </text>
      <text x="416" y="200" textAnchor="end" fontSize="10" fill="currentColor" fillOpacity={0.7} stroke="none" className="font-handwritten">
        {Math.round(prof.lo)}–{Math.round(prof.hi)} m
      </text>
    </SceneFrame>
  );
}

/** A small static version of the route for phones, where the scene is hidden. */
export function RouteSketch({ route, className = "" }: { route: RunRoute; className?: string }) {
  const map = layout(route, { x: 6, y: 6, w: 188, h: 88 });
  return (
    <svg viewBox="0 0 200 100" aria-hidden="true" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={map.d} stroke="currentColor" strokeOpacity={0.2} strokeWidth={5} />
      <path d={map.d} stroke="#f97316" strokeWidth={2.6} />
      <circle cx={map.start[0]} cy={map.start[1]} r="3.4" fill="#10b981" />
      <path d={`M ${map.finish[0]},${map.finish[1]} v -12 l 9,3 l -9,3`} stroke="#d94e34" strokeWidth="1.8" />
    </svg>
  );
}
