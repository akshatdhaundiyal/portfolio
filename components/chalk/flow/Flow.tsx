"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import ChalkSchematicFrame from "../ChalkSchematicFrame";

/**
 * Chalk flow primitives. A diagram is a <FlowStage> holding nodes, edges and labels at
 * explicit x/y. Each piece draws itself at `step * STEP` seconds, so the story order is
 * set by one number per piece. Under prefers-reduced-motion everything renders drawn.
 */
const STEP = 0.35;

function useDraw(step: number, duration: number) {
  const reduce = useReducedMotion();
  return {
    initial: reduce ? false : { pathLength: 0 },
    animate: { pathLength: 1 },
    transition: { duration, delay: step * STEP },
  };
}

function useFade(step: number, offset: number) {
  const reduce = useReducedMotion();
  return {
    initial: reduce ? false : { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.3, delay: step * STEP + offset },
  };
}

interface FlowStageProps {
  title: string;
  badge: string;
  badgeColor: string;
  viewBox: string;
  /** Rendered under the drawing, e.g. a call-to-action bar. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function FlowStage({ title, badge, badgeColor, viewBox, footer, children }: FlowStageProps) {
  return (
    <ChalkSchematicFrame title={title} badge={badge} badgeColor={badgeColor}>
      {(redrawKey) => (
        <>
          <svg
            key={redrawKey}
            viewBox={viewBox}
            className="w-full h-auto max-h-[300px]"
            filter="url(#chalk-grit)"
          >
            {children}
          </svg>
          {footer}
        </>
      )}
    </ChalkSchematicFrame>
  );
}

interface FlowLine {
  text: string;
  color?: string;
  size?: number;
  bold?: boolean;
  sans?: boolean;
}

interface FlowTextProps {
  x: number;
  y: number;
  anchor?: "start" | "middle";
  step?: number;
  lines: FlowLine[];
}

/** Stacked text lines, 20px apart from (x, y), fading in after their shape draws. */
export function FlowText({ lines, x, y, anchor = "start", step = 0 }: FlowTextProps) {
  const fade = useFade(step, 0.4);
  return (
    <motion.g {...fade}>
      {lines.map((l, i) => (
        <text
          key={i}
          x={x}
          y={y + i * 20}
          textAnchor={anchor}
          fill={l.color ?? "#f3f4f6"}
          fontSize={l.size ?? 10}
          fontFamily={l.sans ? "sans-serif" : "monospace"}
          fontWeight={l.bold ? "bold" : undefined}
        >
          {l.text}
        </text>
      ))}
    </motion.g>
  );
}

interface FlowNodeProps {
  x: number;
  y: number;
  w: number;
  h: number;
  /** "circle" is drawn inside the w x h box, using w as the diameter. */
  shape?: "box" | "circle";
  /** 6-digit hex; the fill is the same colour at low alpha. */
  accent?: string;
  step?: number;
  lines: FlowLine[];
}

export function FlowNode({ x, y, w, h, shape = "box", accent = "#cbd5e1", step = 0, lines }: FlowNodeProps) {
  const draw = useDraw(step, 0.6);
  const round = shape === "circle";
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g>
      {round ? (
        <motion.circle cx={cx} cy={cy} r={w / 2} fill={`${accent}14`} stroke={accent} strokeWidth={2} {...draw} />
      ) : (
        <motion.rect x={x} y={y} width={w} height={h} rx={8} fill={`${accent}14`} stroke={accent} strokeWidth={2} {...draw} />
      )}
      <FlowText lines={lines} x={round ? cx : x + 12} y={round ? cy - 5 : y + 25} anchor={round ? "middle" : "start"} step={step} />
    </g>
  );
}

interface FlowEdgeProps {
  from: [number, number];
  to: [number, number];
  /** Control point; bends the edge into a quadratic curve. */
  via?: [number, number];
  color?: string;
  step?: number;
}

export function FlowEdge({ from, to, via, color = "#fef08a", step = 0 }: FlowEdgeProps) {
  const draw = useDraw(step, 0.4);
  const [x1, y1] = from;
  const [x2, y2] = to;
  const [bx, by] = via ?? from;
  const angle = Math.atan2(y2 - by, x2 - bx);
  const head = (spread: number) => `${x2 - 7 * Math.cos(angle + spread)},${y2 - 7 * Math.sin(angle + spread)}`;
  return (
    <motion.path
      d={`M ${x1},${y1} ${via ? `Q ${bx},${by}` : "L"} ${x2},${y2} M ${head(0.5)} L ${x2},${y2} L ${head(-0.5)}`}
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...draw}
    />
  );
}

interface FlowLabelProps {
  x: number;
  y: number;
  color?: string;
  size?: number;
  anchor?: "start" | "middle";
  step?: number;
  children: React.ReactNode;
}

export function FlowLabel({ x, y, color = "#fef08a", size = 14, anchor = "middle", step = 0, children }: FlowLabelProps) {
  const fade = useFade(step, 0);
  return (
    <motion.text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontFamily="cursive"
      fontStyle="italic"
      textAnchor={anchor}
      {...fade}
    >
      {children}
    </motion.text>
  );
}

interface FlowScanProps {
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
}

/** A line sweeping down and back over a node. Held still under reduced motion. */
export function FlowScan({ x, y, w, h, color = "#06b6d4" }: FlowScanProps) {
  const reduce = useReducedMotion();
  return (
    <motion.line
      x1={x}
      x2={x + w}
      y1={y}
      y2={y}
      stroke={color}
      strokeWidth={2}
      animate={reduce ? undefined : { y1: [y, y + h, y], y2: [y, y + h, y] }}
      transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
    />
  );
}

interface FlowHighlightProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color?: string;
  step?: number;
  /** Centred text inside the ring, first line at cy + 5. */
  lines: FlowLine[];
}

/** A hand-drawn ring around a number, with its text inside. */
export function FlowHighlight({ cx, cy, rx, ry, color = "#86efac", step = 0, lines }: FlowHighlightProps) {
  const draw = useDraw(step, 0.7);
  return (
    <g>
      <motion.ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={2.4} {...draw} />
      <FlowText lines={lines} x={cx} y={cy + 5} anchor="middle" step={step} />
    </g>
  );
}

interface FlowPulseProps {
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  step?: number;
}

/** A dashed box that breathes, like a detection box locked on a subject. Still under reduced motion. */
export function FlowPulse({ x, y, w, h, color = "#38bdf8", step = 0 }: FlowPulseProps) {
  const reduce = useReducedMotion();
  return (
    <motion.rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={4}
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      strokeDasharray="2 2"
      initial={reduce ? false : { opacity: 0 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: [1, 1.05, 1] }}
      transition={{
        opacity: { duration: 0.3, delay: step * STEP },
        scale: { repeat: Infinity, duration: 2 },
      }}
    />
  );
}
