"use client";

import React, { createContext, useContext, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import ChalkSchematicFrame from "../ChalkSchematicFrame";

/**
 * Chalk flow primitives. A diagram is a <FlowStage> holding nodes, edges and labels at
 * explicit x/y. Each piece draws itself at `step * STEP` seconds, so the story order is
 * set by one number per piece. Under prefers-reduced-motion everything renders drawn.
 */
const STEP = 0.35;

/** True once the diagram has scrolled into view: pieces wait for it, so readers see the drawing happen. */
const FlowPlay = createContext(true);

function useDraw(step: number, duration: number) {
  const reduce = useReducedMotion();
  const play = useContext(FlowPlay);
  return {
    initial: reduce ? false : { pathLength: 0 },
    animate: { pathLength: play || reduce ? 1 : 0 },
    transition: { duration, delay: step * STEP },
  };
}

function useFade(step: number, offset: number) {
  const reduce = useReducedMotion();
  const play = useContext(FlowPlay);
  return {
    initial: reduce ? false : { opacity: 0 },
    animate: { opacity: play || reduce ? 1 : 0 },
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
  /** For big diagrams: no height cap, and a minimum width so phones scroll sideways instead of shrinking the text. */
  tall?: boolean;
  children: React.ReactNode;
}

export function FlowStage({ title, badge, badgeColor, viewBox, footer, tall, children }: FlowStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  return (
    <ChalkSchematicFrame title={title} badge={badge} badgeColor={badgeColor}>
      {(redrawKey) => (
        <>
          <div ref={ref} className={tall ? "overflow-x-auto" : undefined}>
            <FlowPlay.Provider value={inView}>
            <svg
              key={redrawKey}
              viewBox={viewBox}
              className={tall ? "w-full h-auto min-w-[640px]" : "w-full h-auto max-h-[300px]"}
              filter="url(#chalk-grit)"
            >
              {children}
            </svg>
            </FlowPlay.Provider>
          </div>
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
  /** Small caption sitting on the edge's midpoint. */
  label?: string;
  /** For steep edges the caption sits to the right; set this to put it on the left. */
  labelLeft?: boolean;
  color?: string;
  step?: number;
}

export function FlowEdge({ from, to, via, label, labelLeft, color = "#fef08a", step = 0 }: FlowEdgeProps) {
  const draw = useDraw(step, 0.4);
  const fade = useFade(step, 0.3);
  const [x1, y1] = from;
  const [x2, y2] = to;
  const [bx, by] = via ?? from;
  const angle = Math.atan2(y2 - by, x2 - bx);
  const head = (spread: number) => `${x2 - 7 * Math.cos(angle + spread)},${y2 - 7 * Math.sin(angle + spread)}`;
  const steep = Math.abs(y2 - y1) > Math.abs(x2 - x1) * 0.5;
  const mx = via ? (x1 + 2 * bx + x2) / 4 : (x1 + x2) / 2;
  const my = via ? (y1 + 2 * by + y2) / 4 : (y1 + y2) / 2;
  return (
    <g>
      <motion.path
        d={`M ${x1},${y1} ${via ? `Q ${bx},${by}` : "L"} ${x2},${y2} M ${head(0.5)} L ${x2},${y2} L ${head(-0.5)}`}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...draw}
      />
      {label && (
        <motion.text
          x={steep ? mx + (labelLeft ? -8 : 8) : mx}
          y={steep ? my + 3 : my - 8}
          fill={color}
          fontSize={10}
          fontFamily="sans-serif"
          textAnchor={steep ? (labelLeft ? "end" : "start") : "middle"}
          {...fade}
        >
          {label}
        </motion.text>
      )}
    </g>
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
  const play = useContext(FlowPlay);
  return (
    <motion.line
      x1={x}
      x2={x + w}
      y1={y}
      y2={y}
      stroke={color}
      strokeWidth={2}
      animate={reduce || !play ? undefined : { y1: [y, y + h, y], y2: [y, y + h, y] }}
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
  const play = useContext(FlowPlay);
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
      animate={reduce ? { opacity: 1 } : play ? { opacity: 1, scale: [1, 1.05, 1] } : { opacity: 0 }}
      transition={{
        opacity: { duration: 0.3, delay: step * STEP },
        scale: { repeat: Infinity, duration: 2 },
      }}
    />
  );
}

interface FlowGroupProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  color?: string;
  step?: number;
}

/** A dashed boundary with a caption, for "everything in here stays on your PC" style zones. */
export function FlowGroup({ x, y, w, h, title, color = "#94a3b8", step = 0 }: FlowGroupProps) {
  const fade = useFade(step, 0);
  return (
    <motion.g {...fade}>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={`${color}0a`} stroke={color} strokeWidth={1.5} strokeDasharray="6 5" />
      <text x={x + 14} y={y + 20} fill={color} fontSize={11} fontFamily="sans-serif" fontWeight="bold">
        {title}
      </text>
    </motion.g>
  );
}

type FlowItem =
  | ({ t: "group" } & FlowGroupProps)
  | ({ t: "node" } & FlowNodeProps)
  | ({ t: "edge" } & FlowEdgeProps)
  | ({ t: "text" } & FlowTextProps)
  | ({ t: "label" } & Omit<FlowLabelProps, "children"> & { text: string });

export interface FlowSpec {
  title: string;
  badge: string;
  color: string;
  viewBox: string;
  tall?: boolean;
  items: FlowItem[];
}

/** The same pieces, driven by plain data, so a blog post can carry a diagram in a ```flow fence. */
export function FlowDiagram({ spec }: { spec: FlowSpec }) {
  return (
    <FlowStage title={spec.title} badge={spec.badge} badgeColor={spec.color} viewBox={spec.viewBox} tall={spec.tall}>
      {spec.items.map((it, i) => {
        switch (it.t) {
          case "group":
            return <FlowGroup key={i} {...it} />;
          case "node":
            return <FlowNode key={i} {...it} />;
          case "edge":
            return <FlowEdge key={i} {...it} />;
          case "text":
            return <FlowText key={i} {...it} />;
          case "label":
            return (
              <FlowLabel key={i} {...it}>
                {it.text}
              </FlowLabel>
            );
        }
      })}
    </FlowStage>
  );
}
