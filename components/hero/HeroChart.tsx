"use client";

import React, { useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

type Point = [number, number];

// An invented scatter for the drawing, in the 240x120 viewBox. PICKED is the ball he circled and ticked.
export const HOME: Point[] = [[28, 97], [60, 66], [91, 75], [125, 42], [156, 51], [187, 20], [222, 18]];
export const PICKED = 2;
const FAR = 30; // this far off the line through the other balls counts as an outlier
const KNOCKED: Point = [208, 106]; // where "knock one away" sends the last ball

/** Least-squares line through the balls. */
export function fitLine(points: Point[]) {
  const mx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
  const my = points.reduce((sum, p) => sum + p[1], 0) / points.length;
  const slope = points.reduce((sum, p) => sum + (p[0] - mx) * (p[1] - my), 0) / points.reduce((sum, p) => sum + (p[0] - mx) ** 2, 0);
  return (x: number) => my + slope * (x - mx);
}

const isOutlier = (points: Point[], i: number) => Math.abs(fitLine(points.filter((_, j) => j !== i))(points[i][0]) - points[i][1]) > FAR;

interface HeroChartProps {
  /** True while the stickman is dealing with an outlier: no other ball can be picked up until he is back. */
  locked: boolean;
  /** A gust is blowing: the balls wobble. */
  windy: boolean;
  /** A dragged ball has just become an outlier, or stopped being one. */
  onAlarm: (alarmed: boolean) => void;
  /** An outlier was let go. `kick` sends it home. */
  onOutlier: (ball: SVGCircleElement, kick: () => void) => void;
}

/** The chart on the hero board. Drag a ball and the line re-fits; leave one far off and it gets kicked back. */
export default function HeroChart({ locked, windy, onAlarm, onOutlier }: HeroChartProps) {
  const reduceMotion = useReducedMotion();
  const [points, setPoints] = useState(HOME);
  const svg = useRef<SVGSVGElement>(null);
  const balls = useRef<(SVGCircleElement | null)[]>([]);
  const dragging = useRef<number | null>(null);
  const latest = useRef(HOME); // a quick drag can end before React has re-rendered with the last move

  const place = (i: number, to: Point) => {
    latest.current = latest.current.map((p, j) => (j === i ? to : p));
    setPoints(latest.current);
  };

  const glide = (i: number, from: Point, to: Point, onComplete?: () => void) =>
    animate(0, 1, { duration: reduceMotion ? 0 : 0.3, ease: "easeOut", onUpdate: (k) => place(i, [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]), onComplete });

  const release = (i: number, at: Point) => onOutlier(balls.current[i]!, () => glide(i, at, HOME[i]));

  const move = (e: React.PointerEvent, i: number) => {
    if (dragging.current !== i) return;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    place(i, [Math.max(14, Math.min(234, at.x)), Math.max(10, Math.min(110, at.y))]);
    onAlarm(isOutlier(latest.current, i));
  };

  const drop = (i: number) => {
    if (dragging.current !== i) return;
    dragging.current = null;
    if (isOutlier(latest.current, i)) release(i, latest.current[i]);
  };

  const knock = () => {
    if (locked || dragging.current !== null) return;
    const last = HOME.length - 1;
    dragging.current = last; // nothing else can be grabbed while it rolls
    glide(last, latest.current[last], KNOCKED, () => {
      dragging.current = null;
      release(last, KNOCKED);
    });
  };

  const line = fitLine(points);
  const [px, py] = points[PICKED];

  return (
    <div className="ml-auto mt-4 w-60 sm:mx-auto sm:w-72 xl:mx-0 xl:mt-0 xl:shrink-0">
      <svg ref={svg} data-intro-chart viewBox="0 0 240 120" aria-hidden="true" className="w-full select-none" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <clipPath id="hero-chart-area"><rect x="9" y="4" width="230" height="111" /></clipPath>
        <path d="M 8,6 V 116 H 236" stroke="#f4ede2" />
        <path d={`M 18,${line(18)} L 230,${line(230)}`} stroke="#10b981" strokeWidth="2.8" clipPath="url(#hero-chart-area)" />
        <g transform={`translate(${px} ${py})`}>
          <path d="M 2,-8 C -7,-10 -10,3 -4,7 C 3,11 11,3 7,-5 C 5,-8 1,-9 -3,-7" stroke="#d94e34" strokeWidth="1.8" />
          <path d="M 11,-4 L 14,0 L 21,-12" stroke="#10b981" />
        </g>
        {points.map(([x, y], i) => (
          <g key={i} className={windy ? "ball-windy" : undefined} style={{ animationDelay: `${i * 0.06}s` }}>
            <circle ref={(el) => { balls.current[i] = el; }} cx={x} cy={y} r="4.6" fill="#f59e0b" />
            {/* A bigger, invisible target for fingers */}
            <circle
              cx={x}
              cy={y}
              r="14"
              fill="transparent"
              className="cursor-grab touch-none active:cursor-grabbing"
              onMouseDown={(e) => e.preventDefault()} // or the browser may take it for a text selection and cancel the drag
              onPointerDown={(e) => {
                if (locked || dragging.current !== null) return;
                dragging.current = i;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => move(e, i)}
              onPointerUp={() => drop(i)}
              onPointerCancel={() => drop(i)}
            />
          </g>
        ))}
      </svg>
      <p className="mt-1 text-right font-handwritten text-sm text-[#f4ede2]/70">
        drag a ball, or{" "}
        <button type="button" onClick={knock} className="cursor-pointer underline decoration-dashed underline-offset-4 hover:text-[#f59e0b]">
          knock one away
        </button>
      </p>
    </div>
  );
}
